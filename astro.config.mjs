import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

const site = new URL(process.env.SITE_URL || 'https://unifit-study.vercel.app');
if (site.protocol !== 'https:' || site.href !== site.origin + '/') {
  throw Error('SITE_URL must be an HTTPS origin');
}

export default defineConfig({
  site: site.origin,
  output: 'static',
  adapter: vercel(),
  // Keep the public build in dist/ for static hosting and the existing tests.
  build: { client: './' },
  devToolbar: { enabled: false },
});
