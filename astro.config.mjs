import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { remarkBaseImages } from './src/utils/remark-base-images.mjs';

const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  site: process.env.ASTRO_SITE || 'https://lose-sea.github.io',
  base,
  output: 'static',
  integrations: [react(), sitemap()],
  markdown: {
    remarkPlugins: [remarkBaseImages(base)],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
