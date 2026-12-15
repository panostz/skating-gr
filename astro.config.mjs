// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// PREVIEW=1 builds flat .html files with relative links (for the Claude preview only).
const preview = process.env.PREVIEW === '1';

export default defineConfig({
  site: 'https://www.skating.gr',
  trailingSlash: preview ? 'ignore' : 'always',
  build: { format: preview ? 'file' : 'directory', inlineStylesheets: 'always' },
  integrations: [sitemap({ i18n: undefined, changefreq: 'weekly' })],
});
