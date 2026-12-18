/**
 * GitHub Pages build.
 *
 * 1. Sets the API routes aside (Pages is static only).
 * 2. Builds with STATIC_PAGES=1 (no Node adapter) and PAGES_BASE for the
 *    repository subpath.
 * 3. Rewrites root-absolute links in the HTML to the subpath, since Astro does
 *    not rewrite hand-written anchors.
 */
import { rename, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const base = (process.env.PAGES_BASE || '').replace(/\/$/, '');
const apiDir = path.join('src', 'pages', 'api');
const aside = '.pages-api';

let moved = false;
if (existsSync(apiDir)) {
  await rename(apiDir, aside);
  moved = true;
}

try {
  const run = spawnSync('npx', ['astro', 'build'], {
    stdio: 'inherit',
    env: { ...process.env, STATIC_PAGES: '1' },
    shell: true,
  });
  if (run.status !== 0) process.exit(run.status ?? 1);
} finally {
  if (moved) await rename(aside, apiDir);
}

if (base) {
  const prefix = base.replace(/^\//, '');
  const attr = new RegExp(`(href|src|action|content)="/(?!${prefix})`, 'g');
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(p);
      else if (entry.name.endsWith('.html')) {
        const html = await readFile(p, 'utf8');
        await writeFile(p, html.replace(attr, `$1="${base}/`));
      }
    }
  };
  await walk('dist');
  console.log(`[pages] rewrote root-absolute links to ${base}/`);
}
