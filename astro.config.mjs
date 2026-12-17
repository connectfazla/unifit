import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'static',
  adapter: vercel(),
  // Keep the public build in dist/ for static hosting and the existing tests.
  build: { client: './' },
  devToolbar: { enabled: false },
});
