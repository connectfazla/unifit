import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import opentype from 'opentype.js';
import { imagePath, indexable, pages } from '../../lib/seo';

// Paths keep the card independent of fonts installed on the deployment host.
const resolve = createRequire(import.meta.url).resolve;
const fonts = ['latin', 'latin-ext'].map((set) => {
  const bytes = readFileSync(
    resolve('@fontsource/instrument-serif/files/instrument-serif-' + set + '-400-normal.woff'),
  );
  return opentype.parse(Uint8Array.from(bytes).buffer);
});
const mark = readFileSync('public/mark.svg', 'utf8').replace(
  '<svg ',
  '<svg x="76" y="64" width="64" height="64" ',
);
function line(text: string, size: number, y?: number) {
  let x = 76;
  const paths = [];
  for (const ch of text) {
    const font = fonts.find((f) => f.charToGlyphIndex(ch)) ?? fonts[0];
    const glyph = font.charToGlyph(ch);
    if (y != null) paths.push(glyph.getPath(x, y, size).toSVG(1));
    x += ((glyph.advanceWidth ?? 0) * size) / font.unitsPerEm;
  }
  return { width: x - 76, svg: paths.join('') };
}
export const getStaticPaths = () =>
  [...pages.values()].filter(indexable).map((p) => ({
    params: { key: imagePath(p).slice(4, -4) },
    props: { title: p.title, category: p.school?.country ?? 'Study abroad' },
  }));
export const GET: APIRoute = async ({ props }) => {
  const { title, category } = props as { title: string; category: string };
  let size = 90;
  let lines: string[];
  do {
    lines = [''];
    for (const word of title.split(' ')) {
      const next = (lines.at(-1) + ' ' + word).trim();
      if (line(next, size).width > 1048 && lines.at(-1)) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    if (lines.length <= 3 && lines.every((t) => line(t, size).width <= 1048)) break;
    size -= 4;
  } while (size >= 32);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">' +
    '<rect width="1200" height="630" fill="#e8f5ef"/>' +
    mark +
    '<g fill="#102f2b"><g transform="translate(82 0)">' +
    line('Unifit', 64, 120).svg +
    '</g>' +
    lines
      .map((t, i) => line(t, size, 351 + (i - (lines.length - 1) / 2) * size * 1.04).svg)
      .join('') +
    '</g><path stroke="#7c918b" d="M76 501H1124"/><g fill="#006856">' +
    line(category, 43, 564).svg +
    '</g></svg>';
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 3 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
