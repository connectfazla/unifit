import { pages, indexable } from './seo';
export const maps = new Map<string, string[]>();
for (const page of pages.values()) {
  if (!indexable(page)) continue;
  const urls = maps.get(page.type) ?? [];
  urls.push(page.href);
  maps.set(page.type, urls);
}
export function xml(paths: string[], site: URL, index = false) {
  const root = index ? 'sitemapindex' : 'urlset';
  const entry = index ? 'sitemap' : 'url';
  const content = [...paths]
    .sort()
    .map((path) => {
      const url = new URL(path, site).href.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
      return '<' + entry + '><loc>' + url + '</loc></' + entry + '>';
    })
    .join('\n');
  if (paths.length > 50000 || Buffer.byteLength(content) > 49_999_000)
    throw Error('Split sitemap before publishing');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<' +
      root +
      ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      content +
      '\n</' +
      root +
      '>',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
