/**
 * Section driver - decides where the drops should be for whatever part of the
 * page is in view, and blends between neighbouring sections as you scroll.
 */

import type { Driver, Frame, LogoState, Target } from './engine';

type Kind =
  | 'hero'
  | 'page'
  | 'products'
  | 'services'
  | 'merge'
  | 'wordmark'
  | 'work'
  | 'quotes'
  | 'aside'
  | 'cta'
  | 'hidden';

type Section = {
  el: HTMLElement;
  kind: Kind;
  tone: number;
  track: boolean;
  steps: number;
  anchor: HTMLElement;
};

type Ctx = {
  t: number;
  A: number; // aspect (width / height)
  p: number; // progress through the section
  step: number;
  box: { x: number; y: number; w: number; h: number };
  hover: { x: number; y: number; r: number } | null;
  anchored: boolean;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const drop = (x: number, y: number, z: number, r: number): Target => ({ x, y, z, r });
const off = (i: number): Target => ({ x: 0, y: -3 - i * 0.1, z: 0, r: -0.1 });

function pad(list: Target[], x = 0, y = 0): Target[] {
  while (list.length < 9) list.push(off(list.length));
  return list.slice(0, 9);
}

function orbit(cx: number, cy: number, radius: number, count: number, phase: number, size: number, zSpan = 0.6): Target[] {
  const out: Target[] = [];
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * Math.PI * 2;
    const z = Math.sin(a * 1.3) * zSpan;
    out.push(drop(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius * 0.72, z, size * (1 + 0.18 * Math.sin(a * 2))));
  }
  return out;
}

function formation(kind: Kind, c: Ctx): Target[] {
  const { t, p, step, hover } = c;
  const box = c.box;
  const anchored = c.anchored;
  const cx = box.x + (anchored ? 0 : box.w * 0.28);
  const cy = box.y + (anchored ? 0 : -box.h * 0.1);
  const scale = Math.min(1, Math.max(0.42, box.h * 0.42)) * (anchored ? 1 : 0.62);
  const base = Math.max(0.05, scale * 0.3);

  switch (kind) {
    case 'hero': {
      const main = drop(cx + Math.sin(t * 0.4) * 0.05, cy + Math.cos(t * 0.33) * 0.05, 0.2, base * 1.9);
      const ring = orbit(cx, cy, 0.6 * scale * 1.2, 5, t * 0.3, base * 0.72, 0.6);
      return pad([main, ...ring], cx, cy);
    }
    case 'products': {
      const wob = Math.sin(t * 0.5) * 0.06;
      return pad(
        [
          drop(cx - 0.18, cy - 0.32 + wob, 0, base * 1.55),
          drop(cx + 0.2, cy + 0.06 - wob, 0.4, base * 1.15),
          drop(cx - 0.02, cy + 0.42, -0.3, base * 0.72),
          drop(cx + 0.34, cy + 0.48, 0.2, base * 0.32),
        ],
        cx, cy
      );
    }
    case 'services': {
      const out: Target[] = [drop(cx, cy, 0.1, base * (1.5 + 0.1 * Math.sin(t)))];
      const shape = [[1, 0], [0.5, 0.86], [-0.5, 0.86], [-1, 0], [-0.5, -0.86], [0.5, -0.86]];
      const count = 3 + step * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + t * 0.22 + step * 0.7;
        const rr = 0.52 * scale * (1 + 0.12 * Math.sin(t * 0.8 + i));
        const z = Math.sin(a + step) * 0.7;
        const s = shape[(i + step) % shape.length];
        out.push(drop(cx + Math.cos(a) * rr + s[0] * 0.03, cy + Math.sin(a) * rr * 0.8, z, base * (0.66 - i * 0.02)));
      }
      return pad(out, cx, cy);
    }
    case 'merge': {
      const out: Target[] = [];
      for (let i = 0; i < 6; i++) {
        const a = t * 0.3 + i * 1.05;
        const rr = (0.16 + i * 0.075) * (0.8 + 0.2 * Math.sin(t * 0.5));
        out.push(
          drop(cx + Math.cos(a) * rr * c.A * 0.35, cy + Math.sin(a * 1.2) * rr * 0.7, Math.sin(a * 0.8) * 0.8, base * (0.78 - i * 0.07))
        );
      }
      return pad(out, cx, cy);
    }
    case 'wordmark': {
      const out: Target[] = [];
      const settle = smooth(0.1, 0.85, p);
      out.push(drop(cx - box.w * 0.2, cy + 0.02 - 0.1 * (1 - settle), 0.3, base * 0.36));
      out.push(drop(cx + box.w * 0.22, cy + 0.08 - 0.08 * (1 - settle), 0.5, base * 0.26));
      out.push(drop(cx, cy - 0.28, 0.1, base * 0.1));
      return pad(out, cx, cy);
    }
    case 'work': {
      if (hover) {
        return pad([drop(hover.x, hover.y, 0.4, hover.r)], hover.x, hover.y);
      }
      const out: Target[] = [];
      const rows = 4;
      for (let i = 0; i < rows; i++) {
        const y = cy + (0.5 - i / (rows - 1)) * box.h * 0.72;
        const x = cx + Math.sin(t * 0.5 + i) * 0.06;
        out.push(drop(x, y, Math.sin(t * 0.4 + i) * 0.4, base * (0.62 - i * 0.05)));
      }
      return pad(out, cx, cy);
    }
    case 'quotes': {
      const out: Target[] = [];
      for (let i = 0; i < 4; i++) {
        out.push(drop(cx - 0.42 + (i % 2) * 0.12, cy - 0.2 + i * 0.16, Math.sin(t + i) * 0.5, base * (0.7 - i * 0.08)));
      }
      for (let i = 0; i < 3; i++) {
        out.push(drop(cx + 0.38 + (i % 2) * 0.1, cy + 0.1 - i * 0.2, Math.cos(t + i) * 0.5, base * 0.45));
      }
      return pad(out, cx, cy);
    }
    case 'aside': {
      const out: Target[] = [];
      for (let i = 0; i < 3; i++) {
        out.push(drop(cx, cy + 0.42 - i * 0.34 + Math.sin(t * 0.5 + i) * 0.03, 0, base * (0.55 - i * 0.1)));
      }
      return pad(out, cx, cy);
    }
    case 'cta': {
      const main = drop(cx, cy + Math.sin(t * 0.5) * 0.04, 0.2, base * 1.7);
      const ring = orbit(cx, cy, 0.8 * scale, 4, t * 0.4, base * 0.62, 0.8);
      return pad([main, ...ring], cx, cy);
    }
    case 'page': {
      const out: Target[] = [drop(cx, cy + Math.sin(t * 0.4) * 0.06, 0.2, base * 1.3)];
      for (let i = 0; i < 3; i++) {
        const ph = ((t * 0.22 + i / 3) % 1);
        const r = 0.18 * (1 - ph) * smooth(0, 0.1, ph) * (1 - smooth(0.85, 1, ph));
        out.push(drop(cx + Math.sin(ph * 6 + i) * 0.12, cy - 0.1 + ph * 0.9, 0, r > 0.004 ? r : -0.1));
      }
      return pad(out, cx, cy);
    }
    default:
      return pad([], 0, 0);
  }
}

export class SectionDriver implements Driver {
  sections: Section[] = [];
  private mouse = { x: 0, y: 0, active: false, last: 0 };
  private hover: { x: number; y: number; r: number } | null = null;
  private ctaHover = false;
  private scrollVel = 0;
  private lastScroll = 0;
  private coarse = matchMedia('(pointer: coarse)').matches;

  bind(root: Document | HTMLElement) {
    this.sections = Array.from(root.querySelectorAll<HTMLElement>('[data-liquid]')).map((el) => ({
      el,
      kind: (el.dataset.liquid as Kind) || 'hidden',
      tone: el.dataset.tone === 'light' ? 1 : 0,
      track: el.hasAttribute('data-track'),
      steps: Number(el.dataset.steps || 0),
      anchor: el.querySelector<HTMLElement>('[data-liquid-anchor]') || el,
    }));

    addEventListener('pointermove', this.onMove, { passive: true });
    addEventListener('scroll', this.onScroll, { passive: true });

    root.querySelectorAll<HTMLElement>('.work-row').forEach((row) => {
      row.addEventListener('pointerenter', () => {
        const r = row.getBoundingClientRect();
        const half = innerHeight / 2;
        this.hover = {
          x: (r.left + r.width / 2 - innerWidth / 2) / half,
          y: -(r.top + r.height / 2 - half) / half,
          r: Math.min(0.24, Math.max(0.12, (r.height / half) * 0.45)),
        };
      });
      row.addEventListener('pointerleave', () => {
        this.hover = null;
      });
    });

    root.querySelectorAll<HTMLElement>('[data-cta]').forEach((el) => {
      el.addEventListener('pointerenter', () => (this.ctaHover = true));
      el.addEventListener('pointerleave', () => (this.ctaHover = false));
    });
  }

  private onMove = (e: PointerEvent) => {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
    this.mouse.active = true;
    this.mouse.last = performance.now();
  };

  private onScroll = () => {
    const y = scrollY;
    this.scrollVel = y - this.lastScroll;
    this.lastScroll = y;
  };

  private box(rect: DOMRect, vw: number, vh: number) {
    const half = vh / 2;
    return {
      x: (rect.left + rect.width / 2 - vw / 2) / half,
      y: -(rect.top + rect.height / 2 - half) / half,
      w: rect.width / half,
      h: rect.height / half,
    };
  }

  private evaluate(sec: Section, rect: DOMRect, time: number, vw: number, vh: number): Frame {
    const A = vw / vh;
    const p = sec.track
      ? clamp01(-rect.top / Math.max(1, rect.height - vh))
      : clamp01((vh - rect.top) / (rect.height + vh));
    const step = sec.steps ? Math.min(sec.steps - 1, Math.floor(p * sec.steps)) : 0;
    const anchorRect = this.box(sec.anchor.getBoundingClientRect(), vw, vh);
    const ctx: Ctx = {
      t: time,
      A,
      p,
      step,
      box: anchorRect,
      hover: sec.kind === 'work' ? this.hover : null,
      anchored: sec.anchor !== sec.el,
    };
    const targets = formation(sec.kind, ctx);
    // generous smooth-union radius so the drops melt together like liquid
    const k = Math.max(0.06, Math.min(sec.kind === 'hero' || sec.kind === 'cta' ? 0.24 : 0.16, vh * 0.0003));
    let logo: LogoState | null = null;
    if (sec.kind === 'wordmark') {
      const appear = smooth(0.06, 0.34, p);
      const settle = smooth(0.12, 0.9, p);
      const letters = Array.from({ length: 6 }, (_, i) => smooth(0.2 + i * 0.06, 0.44 + i * 0.06, p));
      logo = {
        on: appear,
        x: anchorRect.x,
        y: anchorRect.y - 0.06 - (1 - settle) * 0.18,
        z: 0,
        rx: mix(-Math.PI / 2, -1.12, settle),
        rz: mix(0.5, -0.38, settle),
        scale: Math.min(anchorRect.w * 0.6, 2.8) * (0.72 + 0.28 * settle),
        height: 0.2,
        grid: smooth(0.4, 0.85, p),
        letters,
      };
    }
    return { targets, env: sec.tone, k, wobble: 1, logo };
  }

  drive(_dt: number, time: number): Frame {
    const vw = innerWidth;
    const vh = innerHeight;
    const list = this.sections;
    const mouse = this.mouse;
    const mouseActive = mouse.active && !this.coarse && performance.now() - mouse.last < 2600;
    const wobble = 0.55 + Math.min(1.8, Math.abs(this.scrollVel) / 1400) + (this.ctaHover ? 0.6 : 0);

    if (!list.length) {
      return {
        targets: formation('hidden', { t: time, A: vw / vh, p: 0, step: 0, box: { x: 0, y: 0, w: 2, h: 2 }, hover: null, anchored: false }),
        env: 0,
        k: 0.12,
        wobble,
        logo: null,
      };
    }

    const mid = vh * 0.5;
    const rects = list.map((s) => s.el.getBoundingClientRect());
    let i = rects.findIndex((r) => r.top <= mid && r.bottom > mid);
    if (i < 0) i = mid < rects[0].top ? 0 : list.length - 1;

    const zone = vh * 0.38;
    let a = i;
    let b = i;
    let blend = 0;
    if (i > 0 && mid - rects[i].top < zone) {
      a = i - 1;
      b = i;
      blend = smooth(-zone, zone, mid - rects[i].top);
    } else if (i < list.length - 1 && rects[i].bottom - mid < zone) {
      a = i;
      b = i + 1;
      blend = smooth(-zone, zone, rects[i].bottom - mid);
    }

    const fa = this.evaluate(list[a], rects[a], time, vw, vh);
    const fb = b === a ? fa : this.evaluate(list[b], rects[b], time, vw, vh);
    const targets: Target[] = [];
    for (let j = 0; j < 9; j++) {
      const ta = fa.targets[j];
      const tb = fb.targets[j];
      targets.push({
        x: mix(ta.x, tb.x, blend),
        y: mix(ta.y, tb.y, blend),
        z: mix(ta.z, tb.z, blend),
        r: mix(ta.r, tb.r, blend),
      });
    }

    // cursor follow blob
    const head = targets[0];
    if (mouseActive) {
      targets.push({
        x: (mouse.x - vw / 2) / (vh / 2),
        y: -(mouse.y - vh / 2) / (vh / 2),
        z: 0.3,
        r: 0.045,
      });
    } else {
      targets.push({ x: head.x, y: head.y, z: head.z, r: head.r > 0.08 ? Math.min(0.05, head.r * 0.4) : -0.1 });
    }
    while (targets.length < 10) targets.push({ x: 0, y: -2, z: 0, r: -0.1 });

    // wordmark state, blended between the two active sections
    let logo: LogoState | null = null;
    const la = fa.logo;
    const lb = fb.logo;
    if (la || lb) {
      const a = la ?? { ...lb!, on: 0 };
      const b = lb ?? { ...la!, on: 0 };
      logo = {
        on: mix(a.on, b.on, blend),
        x: mix(a.x, b.x, blend),
        y: mix(a.y, b.y, blend),
        z: mix(a.z, b.z, blend),
        rx: mix(a.rx, b.rx, blend),
        rz: mix(a.rz, b.rz, blend),
        scale: mix(a.scale, b.scale, blend),
        height: mix(a.height, b.height, blend),
        grid: mix(a.grid, b.grid, blend),
        letters: a.letters.map((v, i) => mix(v, b.letters[i] ?? 0, blend)),
      };
    }

    this.scrollVel *= 0.92;
    return { targets, env: mix(list[a].tone, list[b].tone, blend), k: mix(fa.k, fb.k, blend), wobble, logo };
  }
}
