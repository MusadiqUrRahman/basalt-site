/**
 * Liquid canvas - a small WebGL2 metaball renderer with a 3D wordmark layer.
 *
 * Drops are simulated on the CPU with spring physics and fused in the fragment
 * shader with a smooth union. The wordmark is drawn from a signed-distance
 * texture generated at runtime from the brand font, extruded along a plane and
 * shaded with the same analytic studio environment. Light sections are painted
 * behind the canvas, and the page above it uses blend difference.
 */

export type Target = { x: number; y: number; z: number; r: number };

export type LogoState = {
  on: number; // 0..1 opacity
  x: number;
  y: number;
  z: number;
  rx: number; // tilt back
  rz: number; // in-plane rotation
  scale: number; // desired world width
  height: number; // extrusion in world units
  grid: number; // construction grid opacity
  letters: number[]; // per-letter assembly progress
};

export type Frame = {
  targets: Target[];
  env: number;
  k: number;
  wobble: number;
  logo: LogoState | null;
};

export type Driver = (dt: number, time: number) => Frame;

const MAX = 10;
const CAM = 5;

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uRes;
uniform float uTime;
uniform vec4 uP[${MAX}];
uniform vec4 uE[${MAX}];
uniform int uN;
uniform float uK;
uniform float uEnv;
uniform float uWob;
uniform float uShadow;

uniform float uLogo;
uniform vec3 uLogoC;
uniform mat3 uLogoR;
uniform float uLogoS;
uniform float uLogoH;
uniform float uGrid;
uniform sampler2D uSdf;
uniform vec4 uSdfRect;
uniform float uLetterP[6];
uniform float uLetterC[6];

out vec4 outColor;

const float CAM = ${CAM.toFixed(1)};
const vec3 LIGHT = normalize(vec3(-0.45, 0.75, 0.5));

/* ---------- drops ---------- */

float sdEll(vec2 q, vec2 r) {
  float k0 = length(q / r);
  float k1 = length(q / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-5);
}

float field(vec2 uv, out float R, out float Z, out float dm) {
  float d = 1e3;
  R = 0.0;
  Z = 0.0;
  dm = 1e3;
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uN) break;
    vec4 P = uP[i];
    vec4 E = uE[i];
    vec2 q = uv - P.xy;
    float a = dot(q, E.xy);
    float b = dot(q, vec2(-E.y, E.x));
    float ra = P.z * E.z;
    float rb = P.z * E.w;
    float di = sdEll(vec2(a, b), vec2(ra, rb));
    dm = min(dm, di);
    float h = clamp(0.5 + 0.5 * (di - d) / max(uK, 1e-4), 0.0, 1.0);
    d = mix(di, d, h) - uK * h * (1.0 - h);
    R = mix(P.z, R, h);
    Z = mix(P.w, Z, h);
  }
  float w = sin(uv.x * 3.1 + uTime * 1.1) * sin(uv.y * 2.7 - uTime * 0.9) * sin(Z * 3.0 + uTime * 0.7);
  return d + w * 0.006 * uWob;
}

/* ---------- wordmark ---------- */

vec3 toLogo(vec3 p) { return transpose(uLogoR) * (p - uLogoC) / uLogoS; }
vec2 logoQ(vec3 l) { return vec2(l.x + uSdfRect.z * 0.5, uSdfRect.w * 0.5 - l.y); }

float logoShape(vec2 q) {
  vec2 uv = q / uSdfRect.zw;
  vec2 c = clamp(uv, 0.0, 1.0);
  return texture(uSdf, c).r + length((uv - c) * uSdfRect.zw);
}

// progress of the letter whose centre is closest to q.x
float letterP(vec2 q) {
  float best = 1e9;
  float p = 1.0;
  for (int i = 0; i < 6; i++) {
    float dd = abs(q.x - uLetterC[i]);
    if (dd < best) {
      best = dd;
      p = uLetterP[i];
    }
  }
  return p;
}

/* ---------- shading ---------- */

vec3 studio(vec3 r) {
  float up = clamp(r.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 dark = mix(vec3(0.02, 0.02, 0.024), vec3(0.12, 0.12, 0.13), up);
  dark += vec3(0.20, 0.18, 0.14) * smoothstep(0.1, 0.95, dot(normalize(r), normalize(vec3(-0.5, 0.8, 0.4))));
  dark += vec3(0.05, 0.08, 0.11) * smoothstep(0.0, 0.85, dot(normalize(r), normalize(vec3(0.85, 0.1, 0.5))));
  dark += vec3(0.04, 0.035, 0.03) * smoothstep(0.1, 0.9, dot(normalize(r), normalize(vec3(0.1, -0.9, 0.3))));
  vec3 light = mix(vec3(0.55, 0.54, 0.52), vec3(0.97, 0.96, 0.93), up);
  light += vec3(0.34, 0.33, 0.31) * smoothstep(0.15, 0.95, dot(normalize(r), normalize(vec3(-0.5, 0.8, 0.4))));
  return mix(dark, light, uEnv);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 shade(vec3 rd, vec3 n, float ao) {
  vec3 e = studio(reflect(rd, n));
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  float thick = 220.0 + 260.0 * n.y + 120.0 * sin(n.x * 4.0 + uTime * 0.15);
  vec3 phase = 6.28318 * (2.0 * 1.38 * thick * ndv) / vec3(650.0, 515.0, 445.0);
  vec3 film = 0.5 + 0.5 * cos(phase);
  float show = smoothstep(0.02, 0.55, F);
  vec3 tint = mix(vec3(1.0), film * 1.9, show * 0.85);
  vec3 col = e * F * tint * mix(0.4, 1.0, ao);
  col += film * (0.02 + 0.03 * (1.0 - uEnv)) * (1.0 - ndv) * ao;
  // sharp gloss highlight
  float spec = pow(max(dot(reflect(rd, n), LIGHT), 0.0), 48.0);
  col += vec3(spec) * (0.22 + 0.4 * uEnv);
  col *= mix(2.1, 1.0, uEnv);
  return pow(aces(col * 1.15), vec3(1.0 / 2.2));
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  float px = 2.0 / uRes.y;
  vec3 ro = vec3(0.0, 0.0, CAM);
  vec3 rd = normalize(vec3(uv * 0.2, -1.0));

  /* ----- layer D: drops ----- */
  float R = 0.0, Z = 0.0, dm = 1e3;
  float d = field(uv, R, Z, dm);
  vec3 colD = vec3(0.0);
  float aD = 0.0;
  float tD = 1e9;

  if (d < px * 1.5) {
    float dx = field(uv + vec2(px, 0.0), R, Z, dm) - d;
    float dy = field(uv + vec2(0.0, px), R, Z, dm) - d;
    vec2 g = normalize(vec2(dx, dy) + 1e-6);
    float Rl = max(R, -d);
    float edge = clamp(-d, 0.0, Rl);
    float H = sqrt(max(2.0 * Rl * edge - edge * edge, 0.0));
    vec3 n = normalize(vec3((Rl - edge) * g, H + 1e-4));
    float ao = 1.0 - 0.65 * clamp((dm - d) / (uK * 0.7 + 1e-4), 0.0, 1.0);
    colD = shade(rd, n, ao);
    aD = clamp(0.5 - d / px, 0.0, 1.0);
    tD = (Z + H - CAM) / rd.z;
  }

  /* ----- layer L: extruded wordmark on its grid ----- */
  vec3 colL = vec3(0.0);
  float aL = 0.0;
  float tL = 1e9;

  vec3 N = uLogoR * vec3(0.0, 0.0, 1.0);
  float dn = dot(rd, N);

  if (uLogo > 0.001 && abs(dn) > 1e-4) {
    float tBase = dot(uLogoC - ro, N) / dn;
    float tTop = dot(uLogoC + N * (uLogoH * uLogoS) - ro, N) / dn;
    if (tTop > 0.0) {
      vec3 pTop = ro + rd * tTop;
      vec2 qTop = logoQ(toLogo(pTop));
      float lp = letterP(qTop);
      float dTop = logoShape(qTop) + (1.0 - lp) * 80.0;
      vec3 pBase = ro + rd * tBase;
      vec2 qBase = logoQ(toLogo(pBase));
      float dBase = logoShape(qBase);
      float rr = min(uLogoH * 0.3, 6.0);

      if (dTop < 0.0) {
        float st = max(1.0, fwidth(qTop.x));
        vec2 g2 = vec2(logoShape(qTop + vec2(st, 0.0)) - dTop, logoShape(qTop + vec2(0.0, st)) - dTop);
        g2 = length(g2) > 1e-6 ? normalize(g2) : vec2(0.0);
        vec3 nl = normalize(vec3(g2 * smoothstep(rr, 0.0, -dTop), 1.0));
        vec3 nW = uLogoR * vec3(nl.x, -nl.y, nl.z);
        colL = shade(rd, nW, 1.0) * 0.62;
        aL = clamp(lp * 1.4, 0.0, 1.0);
        tL = tTop;
      }

      if (aL < 0.999) {
        // construction grid of circles under the letters
        vec2 cell = fract(qBase / 90.0) - 0.5;
        float dotd = length(cell) * 90.0 - 18.0;
        float grid = (1.0 - smoothstep(-1.5, 1.5, dotd)) * uGrid;
        vec2 inR = step(vec2(-320.0), qBase) * step(qBase, uSdfRect.zw + 320.0);
        grid *= inR.x * inR.y * 0.35;

        // soft cast shadow of the letters on the grid
        vec3 Ll = transpose(uLogoR) * LIGHT;
        vec2 off = -Ll.xy / max(Ll.z, 0.2) * uLogoH * 0.3;
        float sd = logoShape(qBase + vec2(off.x, -off.y));
        float shadow = (1.0 - smoothstep(-30.0, 80.0, sd)) * 0.14 * uLogo * uEnv;
        float g = max(grid, shadow);
        if (g > 0.001) {
          vec3 gc = mix(vec3(0.7), vec3(0.0), uEnv) * (1.0 - shadow * 0.6);
          colL = mix(colL, gc, g * (1.0 - aL));
          aL = max(aL, g);
          tL = min(tL, tBase);
        }
      }
    }
  }

  /* ----- composite ----- */
  vec3 col;
  float alpha;
  if (tD <= tL) {
    alpha = aD + aL * (1.0 - aD);
    col = alpha > 1e-4 ? (colD * aD + colL * aL * (1.0 - aD)) / alpha : vec3(0.0);
  } else {
    alpha = aL + aD * (1.0 - aL);
    col = alpha > 1e-4 ? (colL * aL + colD * aD * (1.0 - aL)) / alpha : vec3(0.0);
  }

  /* ----- page shadow under the drops on light sections ----- */
  float sh = 0.0;
  if (uShadow > 0.001) {
    for (int i = 0; i < ${MAX}; i++) {
      if (i >= uN) break;
      vec4 P = uP[i];
      vec2 c = P.xy + vec2(0.04, -0.09) * P.z * 2.2;
      vec2 v = uv - c;
      float dd = length(v) - P.z * 0.85;
      sh = max(sh, (1.0 - smoothstep(-P.z * 0.5, P.z * 1.8, dd)) * uShadow);
    }
  }

  outColor = vec4(col, alpha + (1.0 - alpha) * sh);
}
`;

type Body = {
  p: Float64Array;
  v: Float64Array;
  r: number;
  rv: number;
};

/* ---------- CPU signed distance field from text ---------- */

function edt1d(f: Float64Array): Float64Array {
  const n = f.length;
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
  return d;
}

function edt2d(mask: Uint8Array, w: number, h: number, inside: boolean): Float64Array {
  const INF = 1e9;
  const grid = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) grid[i] = (mask[i] > 0) === inside ? 0 : INF;
  const col = new Float64Array(h);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) col[y] = grid[y * w + x];
    const d = edt1d(col);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  const row = new Float64Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) row[x] = grid[y * w + x];
    const d = edt1d(row);
    for (let x = 0; x < w; x++) grid[y * w + x] = d[x];
  }
  for (let i = 0; i < w * h; i++) grid[i] = Math.sqrt(grid[i]);
  return grid;
}

function textSdf(text: string, font: string) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const fontSize = 220;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const pad = Math.ceil(fontSize * 0.35);
  const w = Math.ceil(metrics.width) + pad * 2;
  const h = Math.ceil(fontSize * 1.3) + pad * 2;
  canvas.width = w;
  canvas.height = h;
  ctx.font = font;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pad, h / 2);
  const img = ctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = img[i * 4 + 3] > 127 ? 1 : 0;
  const distToInside = edt2d(mask, w, h, true);
  const distToOutside = edt2d(mask, w, h, false);
  const sdf = new Float32Array(w * h);
  // negative inside the letters, positive outside
  for (let i = 0; i < w * h; i++) sdf[i] = distToInside[i] - distToOutside[i];
  return { data: sdf, width: w, height: h };
}

const rot3 = (rx: number, rz: number) => {
  const cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Rx * Rz, column-major
  return new Float32Array([cz, cx * sz, sx * sz, -sz, cx * cz, sx * cz, 0, -sx, cx]);
};

export class Liquid {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private bodies: Body[] = [];
  private raf = 0;
  private last = 0;
  private time = 0;
  private placed = false;
  private quality = 1;
  private qMin: number;
  private qMax = 1;
  private frameAcc = 0;
  private frameCount = 0;
  private good = 0;
  private reduced: boolean;
  private pU = new Float32Array(MAX * 4);
  private eU = new Float32Array(MAX * 4);
  private envNow = 1;
  private kNow = 0.12;
  private logoNow = 0;
  private sdfTex: WebGLTexture | null = null;
  private sdfReady = false;
  private sdfRect = new Float32Array([0, 0, 1, 1]);
  private sdfSize = { w: 1, h: 1 };
  private letterCenters = new Float32Array([-1e4, -1e4, -1e4, -1e4, -1e4, -1e4]);
  private letterP = new Float32Array(6).fill(1);
  private logoRot = new Float32Array(9);
  driver: Driver | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
    this.qMin = coarse ? 0.6 : 0.5;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    for (let i = 0; i < MAX; i++) {
      this.bodies.push({ p: new Float64Array(3), v: new Float64Array(3), r: 0.05, rv: 0 });
    }

    this.compile();
    this.resize();
    addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(this.raf);
      else this.start();
    });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      cancelAnimationFrame(this.raf);
    });
    // regenerate the wordmark once the brand font is actually available
    document.fonts?.ready.then(() => {
      this.sdfReady = false;
    });
  }

  private compile() {
    const gl = this.gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error('shader: ' + gl.getShaderInfoLog(s));
      }
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('link: ' + gl.getProgramInfoLog(prog));
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const names = [
      'uRes', 'uTime', 'uP', 'uE', 'uN', 'uK', 'uEnv', 'uWob', 'uShadow',
      'uLogo', 'uLogoC', 'uLogoR', 'uLogoS', 'uLogoH', 'uGrid', 'uSdf', 'uSdfRect',
      'uLetterP', 'uLetterC',
    ];
    for (const name of names) this.loc[name] = gl.getUniformLocation(prog, name);
    gl.uniform1i(this.loc.uSdf, 0);
    gl.clearColor(0, 0, 0, 0);
  }

  private prepareLogo() {
    if (this.sdfReady) return;
    const gl = this.gl;
    const sdf = textSdf('BASALT', '700 220px "Geist Variable", "Geist", sans-serif');
    if (!sdf) return;
    if (!this.sdfTex) this.sdfTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sdfTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, sdf.width, sdf.height, 0, gl.RED, gl.FLOAT, sdf.data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.sdfRect = new Float32Array([0, 0, sdf.width, sdf.height]);
    this.sdfSize = { w: sdf.width, h: sdf.height };

    // centre of each letter in SDF pixels, for the staggered assembly
    const text = 'BASALT';
    const measure = document.createElement('canvas').getContext('2d');
    if (measure) {
      measure.font = '700 220px "Geist Variable", "Geist", sans-serif';
      const padX = Math.ceil(220 * 0.35);
      for (let i = 0; i < 6; i++) {
        const prefix = measure.measureText(text.slice(0, i)).width;
        const glyph = measure.measureText(text[i]).width;
        this.letterCenters[i] = padX + prefix + glyph / 2;
      }
    }

    this.sdfReady = true;
  }

  resize() {
    if (!this.gl) return;
    const dpr = Math.min(devicePixelRatio || 1, 2) * this.quality;
    const w = Math.max(2, Math.floor(innerWidth * dpr));
    const h = Math.max(2, Math.floor(innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }

  start() {
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min((now - this.last) / 1000, 0.05);
      this.last = now;
      this.adapt(dt);
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
  }

  private adapt(dt: number) {
    this.frameAcc += dt;
    this.frameCount++;
    if (this.frameCount < 30) return;
    const ms = (this.frameAcc / this.frameCount) * 1000;
    this.frameAcc = 0;
    this.frameCount = 0;
    if (ms > 22 && this.quality > this.qMin) {
      this.quality = Math.max(this.qMin, this.quality * 0.88);
      this.good = 0;
      this.resize();
    } else if (ms < 17.6) {
      this.good++;
      if (this.good % 3 === 0 && this.quality < this.qMax) {
        this.quality = Math.min(this.qMax, this.quality * 1.04);
        this.resize();
      }
    } else {
      this.good = 0;
    }
  }

  private frame(dt: number) {
    if (!this.driver) return;
    if (!this.reduced) this.time += dt;
    const f = this.driver(dt, this.time);
    const targets = f.targets;
    if (!this.placed) {
      targets.forEach((t, i) => {
        const b = this.bodies[i];
        if (!b) return;
        b.p[0] = t.x;
        b.p[1] = t.y;
        b.p[2] = t.z;
        b.r = Math.max(t.r, 0.01);
      });
      this.placed = true;
    }

    const stiff = 60;
    const damp = 2 * Math.sqrt(stiff) * 0.8;
    const rstiff = 70;
    const rdamp = 2 * Math.sqrt(rstiff) * 0.8;
    let n = 0;

    for (let i = 0; i < MAX; i++) {
      const b = this.bodies[i];
      const t = targets[i] ?? { x: 0, y: -3, z: 0, r: -0.1 };
      // a slow breath makes the drops feel pumped rather than static
      const breathe = !this.reduced && t.r > 0 ? 1 + 0.06 * Math.sin(this.time * 1.2 + i * 1.7) : 1;
      const tr = t.r > 0 ? t.r * breathe : -0.06;

      if (this.reduced) {
        b.p[0] = t.x;
        b.p[1] = t.y;
        b.p[2] = t.z;
        b.r = tr;
        b.v.fill(0);
      } else {
        for (let a = 0; a < 3; a++) {
          const goal = [t.x, t.y, t.z][a];
          const acc = stiff * (goal - b.p[a]) - damp * b.v[a];
          b.v[a] += acc * dt;
          b.p[a] += b.v[a] * dt;
        }
        b.rv += (rstiff * (tr - b.r) - rdamp * b.rv) * dt;
        b.r += b.rv * dt;
      }

      const rad = Math.max(b.r, 0);
      if (rad <= 0.002 || b.p[2] >= 4.4) continue;

      const s = CAM / (CAM - b.p[2]);
      const g = n * 4;
      this.pU[g] = b.p[0] * s;
      this.pU[g + 1] = b.p[1] * s;
      this.pU[g + 2] = rad * s;
      this.pU[g + 3] = b.p[2];

      let vx = b.v[0];
      let vy = b.v[1];
      const vl = Math.hypot(vx, vy);
      if (vl > 1e-4) {
        const amt = Math.min(vl * 0.05 / Math.max(rad, 0.05), 0.6);
        const long = 1 + amt;
        const short = 1 / Math.sqrt(long);
        this.eU[g] = vx / vl;
        this.eU[g + 1] = vy / vl;
        this.eU[g + 2] = long;
        this.eU[g + 3] = short;
      } else {
        this.eU[g] = 0;
        this.eU[g + 1] = 1;
        this.eU[g + 2] = 1;
        this.eU[g + 3] = 1;
      }
      n++;
    }

    const gl = this.gl;
    this.envNow += (f.env - this.envNow) * Math.min(1, dt * 6);
    this.kNow += (f.k - this.kNow) * Math.min(1, dt * 4);

    const logo = f.logo;
    const logoOn = logo ? logo.on : 0;
    this.logoNow += (logoOn - this.logoNow) * Math.min(1, dt * 5);
    if (logo && this.logoNow > 0.001) {
      this.prepareLogo();
      const scale = logo.scale / Math.max(1, this.sdfSize.w);
      this.logoRot = rot3(logo.rx, logo.rz);
      for (let i = 0; i < 6; i++) this.letterP[i] = logo.letters[i] ?? 1;
      gl.uniform1f(this.loc.uLogo!, this.logoNow);
      gl.uniform3f(this.loc.uLogoC!, logo.x, logo.y, logo.z);
      gl.uniformMatrix3fv(this.loc.uLogoR!, false, this.logoRot);
      gl.uniform1f(this.loc.uLogoS!, scale);
      gl.uniform1f(this.loc.uLogoH!, logo.height / scale);
      gl.uniform1f(this.loc.uGrid!, logo.grid);
      gl.uniform4fv(this.loc.uSdfRect!, this.sdfRect);
      gl.uniform1fv(this.loc.uLetterP!, this.letterP);
      gl.uniform1fv(this.loc.uLetterC!, this.letterCenters);
      gl.bindTexture(gl.TEXTURE_2D, this.sdfTex);
    } else {
      gl.uniform1f(this.loc.uLogo!, 0);
    }

    gl.uniform2f(this.loc.uRes!, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.loc.uTime!, this.time);
    gl.uniform4fv(this.loc.uP!, this.pU);
    gl.uniform4fv(this.loc.uE!, this.eU);
    gl.uniform1i(this.loc.uN!, n);
    gl.uniform1f(this.loc.uK!, this.kNow);
    gl.uniform1f(this.loc.uEnv!, this.envNow);
    gl.uniform1f(this.loc.uWob!, f.wobble);
    gl.uniform1f(this.loc.uShadow!, this.envNow * 0.14);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
