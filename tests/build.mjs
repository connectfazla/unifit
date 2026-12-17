import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(path, 'utf8');
const json = (path) => JSON.parse(read(path));
const rows = json('dist/search.json');
const search = read('dist/search/index.html');

test('search stays below 100 KB of uncompressed JavaScript', () => {
  const scripts = [...search.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  let bytes = 0;
  for (const [, attrs, inline] of scripts) {
    const src = attrs.match(/src="([^"]+)"/)?.[1];
    bytes += Buffer.byteLength(src ? read('dist' + src) : inline);
  }
  assert.ok(bytes > 0 && bytes < 100_000, `search scripts total ${bytes} bytes`);
});

test('every real requirement has one search result and a sourced degree page', () => {
  const expected = new Map();
  for (const country of json('data/destinations.json')) {
    const cc = country.cc;
    const guide = read(`dist/country/${cc}/index.html`);
    assert.doesNotMatch(guide, /Sample data|fictional sample/);
    const schools = new Map(json(`data/universities/${cc}.json`).map((u) => [u.id, u]));
    for (const file of readdirSync('data/requirements')) {
      if (file !== cc + '.json' && !(file.startsWith(cc + '-') && file.endsWith('.json'))) continue;
      for (const r of json('data/requirements/' + file)) {
        const u = schools.get(r.id);
        const href = `/university/${cc}/${u.slug}/#${r.level}`;
        const suffix = r.level === 'bachelor' ? 'ug' : 'grad';
        const tuition = u['tuition_intl_' + suffix];
        const fee = r.app_fee_intl ?? u['app_fee_' + suffix];
        expected.set(href, { r, fee, tuition, rate: country.usd_rate, currency: country.currency });
      }
    }
  }
  assert.equal(rows.length, expected.size);
  assert.doesNotMatch(search, /Sample data|Sample University/);
  for (const row of rows) {
    const match = expected.get(row.href);
    assert.ok(match, 'unexpected or duplicate ' + row.href);
    expected.delete(row.href);
    const { r, fee, tuition, rate, currency } = match;
    assert.equal(row.free, fee === 0);
    assert.equal(row.budget, tuition == null ? null : Math.round(tuition * rate * 100) / 100);
    assert.equal(row.sources[0].href, r.source_url);
    assert.equal(row.sources[0].checked, r.checked);
    for (const key of ['ielts', 'toefl_ibt', 'duolingo', 'pte']) assert.equal(row[key], r[key]);
    const page = read('dist' + row.href.split('#')[0] + 'index.html');
    for (const [field, amount] of Object.entries({ tuition, fee })) {
      if (amount == null) continue;
      const local = currency + ' ' + amount.toLocaleString('en-US');
      const usd = Math.round(amount * rate).toLocaleString('en-US');
      const estimate = amount === 0 ? 'USD 0' : '≈ USD ' + usd;
      assert.equal(row[field], currency === 'USD' ? local : local + ' · ' + estimate, row.href);
      assert.ok(page.includes(row[field]), row.href);
    }
    assert.doesNotMatch(page, /≈ USD [\d,]+\.\d/);
    assert.ok(page.includes('id="' + r.level + '"'), row.href);
    assert.doesNotMatch(page, /Sample data|Sample University/);
  }
});
