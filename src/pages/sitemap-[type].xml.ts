import type { APIRoute } from 'astro';
import { maps, xml } from '../lib/sitemaps';
export const getStaticPaths = () => [...maps.keys()].map((type) => ({ params: { type } }));
export const GET: APIRoute = ({ site, params }) => xml(maps.get(params.type!)!, site!);
