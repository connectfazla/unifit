import type { APIRoute } from 'astro';
import { maps, xml } from '../lib/sitemaps';
export const GET: APIRoute = ({ site }) =>
  xml(
    [...maps.keys()].map((type) => '/sitemap-' + type + '.xml'),
    site!,
    true,
  );
