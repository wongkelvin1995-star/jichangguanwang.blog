import { defineConfig } from 'astro/config';
import { SITE } from './src/site.config.mjs';

export default defineConfig({
  site: SITE.url || undefined,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' }
});
