import type { APIRoute } from 'astro';
import { privatePaths, unpublished } from '../lib/seo';
export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      'User-agent: *',
      ...(unpublished
        ? ['Disallow: /']
        : [
            ...privatePaths.map((p) => 'Disallow: /' + p),
            'Sitemap: ' + new URL('/sitemap-index.xml', site).href,
          ]),
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
