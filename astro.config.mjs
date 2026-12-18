import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Static marketing site with one on-demand endpoint (/api/contact).
// Deploy target: any Node host; pages stay static.
export default defineConfig({
  site: 'https://basalt.example',
  adapter: node({ mode: 'standalone' }),
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
});
