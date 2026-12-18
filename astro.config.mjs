import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Normal build: static pages + the on-demand /api/contact endpoint (Node).
// Pages build (STATIC_PAGES=1): pure static output, no adapter, deployed to
// GitHub Pages under PAGES_BASE.
const isPages = process.env.STATIC_PAGES === '1';

export default defineConfig({
  site: process.env.SITE_URL || 'https://basalt.example',
  base: process.env.PAGES_BASE || undefined,
  adapter: isPages ? undefined : node({ mode: 'standalone' }),
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
});
