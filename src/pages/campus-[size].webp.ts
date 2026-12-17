import type { APIRoute } from 'astro';
import sharp from 'sharp';
export const getStaticPaths = () =>
  ['480', '800', '1200', '1600'].map((size) => ({ params: { size } }));
export const GET: APIRoute = async ({ params }) => {
  const image = await sharp('public/campus.webp')
    .resize(Number(params.size))
    .webp({ quality: 76 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/webp' } });
};
