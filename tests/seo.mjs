import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { parse } from 'parse5';

const read = (path) => readFileSync('dist' + path);
const origin = new URL(process.env.SITE_URL || 'https://unifit-study.vercel.app').origin;
const paths = readdirSync('dist', { recursive: true }).filter((p) => p.endsWith('.html'));
const urls = new Map(),
  titles = new Set(),
  descriptions = new Set(),
  images = new Set(),
  indexed = new Set();
const graph = new Map();
const cache = new Map();
function scriptBytes(path, seen) {
  if (seen.has(path)) return 0;
  seen.add(path);
  if (!cache.has(path)) cache.set(path, read(path));
  const source = cache.get(path);
  let bytes = source.length;
  for (const match of source
    .toString()
    .matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"']+\.js)["']/g))
    bytes += scriptBytes(new URL(match[1], origin + path).pathname, seen);
  return bytes;
}
let graphs = 0,
  maxHTML = 0,
  maxJS = 0,
  finderJS = 0;
for (const file of paths) {
  const path = '/' + file.replace(/index\.html$/, '');
  const data = read('/' + file);
  const size = gzipSync(data).length;
  maxHTML = Math.max(maxHTML, size);
  assert.ok(size <= 100000, path + ' compressed HTML ' + size);
  const head = {},
    ids = new Set(),
    links = [],
    chunks = new Set();
  let script = 0;
  function visit(node) {
    const a = Object.fromEntries((node.attrs ?? []).map((x) => [x.name, x.value]));
    const content = node.childNodes?.[0]?.value;
    if (a.id) {
      assert.ok(!ids.has(a.id), path + ' duplicate ID ' + a.id);
      ids.add(a.id);
    }
    if (node.tagName === 'title' && node.parentNode?.tagName === 'head') head.title = content;
    if (node.tagName === 'meta') head[a.property ?? a.name] = a.content;
    if (node.tagName === 'link' && a.rel === 'canonical') {
      assert.ok(!head.canonical, path + ' duplicate canonical');
      head.canonical = a.href;
    }
    if (node.tagName === 'a' && a.href) links.push(new URL(a.href, origin + path));
    if (node.tagName === 'script') {
      if (a.type === 'application/ld+json') {
        const json = JSON.parse(content);
        assert.equal(json['@context'], 'https://schema.org');
        assert.ok(
          json['@graph'].some((item) => item.url === origin + path),
          path,
        );
        graph.set(path, json['@graph']);
        graphs++;
      } else script += a.src ? scriptBytes(a.src, chunks) : Buffer.byteLength(content ?? '');
    }
    if (!['noscript', 'template'].includes(node.tagName)) node.childNodes?.forEach(visit);
  }
  visit(parse(data.toString()));
  urls.set(path, { ids, links });
  for (const [key, set] of [
    ['title', titles],
    ['description', descriptions],
  ]) {
    assert.ok(
      head[key] && !set.has(head[key]),
      path + ' duplicate or missing ' + key + ' ' + head[key],
    );
    set.add(head[key]);
  }
  if (path === '/search/') finderJS = script;
  else maxJS = Math.max(maxJS, script);
  if (head.robots?.includes('noindex')) {
    assert.ok(!head.canonical, path + ' noindex with canonical');
    continue;
  }
  indexed.add(path);
  assert.equal(head.canonical, origin + path);
  assert.equal(head['og:url'], head.canonical);
  assert.ok(graph.has(path), path);
  if (path !== '/')
    assert.ok(
      graph.get(path).some((x) => x['@type'] === 'BreadcrumbList'),
      path,
    );
  if (path.startsWith('/university/'))
    assert.ok(
      graph.get(path).some((x) => x.mainEntity?.['@type'] === 'CollegeOrUniversity'),
      path,
    );
  const image = new URL(head['og:image']);
  assert.equal(image.origin, origin);
  assert.equal(image.href, head['twitter:image']);
  const png = read(image.pathname);
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  images.add(image.href);
}
assert.equal(indexed.size, images.size);
assert.ok(indexed.size > 0);
for (const page of [
  '/admin/',
  '/account/',
  '/login/',
  '/signup/',
  '/forgot-password/',
  '/reset-password/',
  '/search/',
  '/404.html',
])
  assert.ok(urls.has(page) && !indexed.has(page), page);
for (const [path, { links }] of urls)
  for (const link of links) {
    if (link.origin !== origin) continue;
    const target = urls.get(link.pathname);
    assert.ok(target, path + ' missing ' + link.pathname);
    if (link.hash)
      assert.ok(
        target.ids.has(decodeURIComponent(link.hash.slice(1))),
        path + ' broken ' + link.href,
      );
  }
const depth = new Map([['/', 0]]);
for (const [path, n] of depth) {
  for (const { origin: host, pathname, search } of urls.get(path).links) {
    if (host !== origin || search || pathname === '/search/' || depth.has(pathname)) continue;
    depth.set(pathname, n + 1);
  }
}
for (const path of urls.keys()) {
  if (indexed.has(path) || path.startsWith('/university/'))
    assert.ok(depth.has(path), 'orphan ' + path);
  if (path.startsWith('/university/')) assert.ok(depth.get(path) <= 3, 'too deep ' + path);
}
function locations(path) {
  const xml = read(path).toString();
  const entries = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => new URL(m[1]));
  assert.ok(entries.length && entries.length <= 50000 && Buffer.byteLength(xml) < 50000000, path);
  for (const u of entries) {
    assert.equal(u.origin, origin);
    assert.equal(u.href, origin + u.pathname);
  }
  return entries.map((u) => u.pathname);
}
const maps = locations('/sitemap-index.xml');
const published = maps.flatMap(locations);
assert.equal(published.length, new Set(published).size);
assert.deepEqual(new Set(published), indexed);
const robots = read('/robots.txt').toString();
assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap-index.xml'));
for (const route of [
  'admin',
  'account',
  'api',
  'login',
  'signup',
  'forgot-password',
  'reset-password',
])
  assert.ok(robots.includes('Disallow: /' + route));
const assets = readdirSync('dist/_astro');
const total = (suffix, compressed) =>
  assets
    .filter((p) => p.endsWith(suffix))
    .reduce((n, p) => {
      const data = read('/_astro/' + p);
      return n + (compressed ? gzipSync(data) : data).length;
    }, 0);
const css = total('.css', true),
  fonts = total('.woff2', false),
  search = gzipSync(read('/search.json')).length;
console.log({
  pages: urls.size,
  indexed: indexed.size,
  graphs,
  images: images.size,
  sitemaps: maps.length,
  profiles: [...urls.keys()].filter((p) => p.startsWith('/university/')).length,
  maxHTML,
  maxJS,
  finderJS,
  css,
  fonts,
  search,
});
assert.ok(maxJS <= 30000 && finderJS > 0 && finderJS < 100000);
assert.ok(css <= 25000 && fonts <= 90000 && search <= 100000);
assert.ok(read('/campus-800.webp').length <= 200000 && read('/campus-1600.webp').length <= 350000);
assert.match(read('/index.html').toString(), /<img [^>]*srcset=[^>]*fetchpriority="high"/);
