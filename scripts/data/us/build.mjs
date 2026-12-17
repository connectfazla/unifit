// Run with Node 20+ and unzip. Refresh the pinned NCES release with --refresh.
import { execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';

const here = fileURLToPath(new URL('.', import.meta.url));
const data = resolve(here, '../../../data');
const raw = join(data, 'raw/us');
mkdirSync(raw, { recursive: true });
mkdirSync(join(data, 'universities'), { recursive: true });
const root = 'https://nces.ed.gov/ipeds/complete-data-files/';
// NCES moved annual tuition and application fees into COST1. Cache the final
// IC_AY release for reference, without using it to fill missing current fees.
const files = ['HD2025', 'IC2025', 'C2025_A', 'EF2024A', 'ADM2024', 'COST1_2024', 'IC2023_AY'];
const zip = file => join(raw, file + '.zip');
const checked = new Date().toISOString().slice(0, 10);

async function download(file) {
  const path = zip(file);
  if (existsSync(path) && !process.argv.includes('--refresh')) return;
  const url = root + file + '.zip';
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
      if (!response.ok) throw new Error(url + ' returned ' + response.status);
      await pipeline(response.body, createWriteStream(path + '.part'));
      execFileSync('unzip', ['-tq', path + '.part']);
      renameSync(path + '.part', path);
      return;
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(done => setTimeout(done, attempt * 1500));
    }
  }
}
await Promise.all(files.map(download));

// Select columns before materializing rows. Large EF and C files have many unused columns.
function* read(file, columns) {
  const csv = execFileSync('unzip', ['-p', zip(file), '*.[cC][sS][vV]'], {
    maxBuffer: 150 * 1024 * 1024, encoding: 'utf8'
  }).replace(/^\uFEFF/, '');
  const selected = ['UNITID', ...columns.split(' ')];
  let indices;
  let row = [], field = '', quoted = false;
  for (let i = 0; i <= csv.length; i++) {
    const c = csv[i] ?? '\n';
    if (c === '"') {
      if (quoted && csv[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && (c === ',' || c === '\n')) {
      row.push(field.trim());
      field = '';
      if (c === ',') continue;
      if (!indices) {
        indices = selected.map(key => row.indexOf(key));
        if (indices.includes(-1)) throw new Error('Unexpected columns in ' + file);
      } else if (row[0]) {
        const record = {};
        for (let j = 0; j < selected.length; j++) record[selected[j]] = row[indices[j]];
        yield record;
      }
      row = [];
    } else field += c;
  }
  if (quoted) throw new Error('Malformed CSV in ' + file);
}
function index(file, columns, keep = () => true) {
  const result = new Map();
  for (const row of read(file, columns)) {
    if (keep(row)) result.set(row.UNITID, row);
  }
  return result;
}
const ic = index('IC2025', 'LEVEL5 LEVEL7 LEVEL17 LEVEL18 LEVEL19');
const fees = index('COST1_2024', 'APPLFEEU APPLFEEG XAPPFEEU XAPPFEEG TUITION3 TUITION7 XTUIT3 XTUIT7');
const ef = index('EF2024A', 'EFALEVEL EFTOTLT EFNRALT', r => r.EFALEVEL === '1');
const adm = index('ADM2024', 'APPLCN ADMSSN XAPPLCN XADMSSN');
const completed = new Map();
for (const r of read('C2025_A', 'MAJORNUM AWLEVEL CTOTALT')) {
  if (r.MAJORNUM !== '1' || !(+r.CTOTALT > 0)) continue;
  if (!completed.has(r.UNITID)) completed.set(r.UNITID, new Set());
  completed.get(r.UNITID).add(r.AWLEVEL);
}
const number = s => s && Number.isFinite(+s) && +s >= 0 ? +s : null;
// R is an institution-reported item. In particular, a missing fee is not zero.
const reported = (r, key, flag) => r[flag] === 'R' ? number(r[key]) : null;
function website(s) {
  if (!s) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
    return url.hostname.includes('.') ? url.href : null;
  } catch { return null; }
}
const rows = [], slugs = new Set();
for (const hd of read('HD2025', 'INSTNM CITY STABBR WEBADDR CONTROL CYACTIVE PSET4FLG ICLEVEL DEGGRANT HDEGOFR1')) {
  if (![hd.CYACTIVE, hd.PSET4FLG, hd.ICLEVEL, hd.DEGGRANT].every(x => x === '1')) continue;
  if (!['11','12','13','14','20','30'].includes(hd.HDEGOFR1)) continue;
  const unit = hd.UNITID;
  const f = fees.get(unit) ?? {};
  const a = adm.get(unit) ?? {};
  const e = ef.get(unit);
  // A program can award no degrees in a given year. Prefer current IC
  // offerings, then fall back to positive completions for unknown flags.
  const level = n => {
    const flag = ic.get(unit)?.['LEVEL' + n];
    return flag === '1' || (flag !== '0' && completed.get(unit)?.has(n));
  };
  const degrees = [];
  if (level('5') || hd.HDEGOFR1 === '30') degrees.push('bachelor');
  if (level('7') || hd.HDEGOFR1 === '20') degrees.push('master');
  if (['17','18','19'].some(level) || hd.HDEGOFR1.startsWith('1')) degrees.push('phd');
  const applicants = reported(a, 'APPLCN', 'XAPPLCN');
  const admits = reported(a, 'ADMSSN', 'XADMSSN');
  let slug = hd.INSTNM.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (slugs.has(slug)) slug += '-' + unit;
  slugs.add(slug);
  rows.push({
    id: 'us-' + unit, cc: 'us', slug, name: hd.INSTNM, city: hd.CITY, region: hd.STABBR || null,
    website: website(hd.WEBADDR), control: [null,'public','private_nonprofit','private_forprofit'][hd.CONTROL] ?? null,
    degrees, tuition_intl_ug: reported(f, 'TUITION3', 'XTUIT3'), tuition_intl_grad: reported(f, 'TUITION7', 'XTUIT7'),
    app_fee_ug: reported(f, 'APPLFEEU', 'XAPPFEEU'), app_fee_grad: reported(f, 'APPLFEEG', 'XAPPFEEG'),
    acceptance_rate: applicants && admits !== null && admits <= applicants ? admits / applicants : null,
    enrollment_total: number(e?.EFTOTLT), intl_students: number(e?.EFNRALT), scholarships_url: null,
    source: 'NCES IPEDS HD2025, IC2025, C2025_A, EF2024A, ADM2024. Tuition and fees from ' + root + 'COST1_2024.zip',
    checked
  });
}
const top = rows.filter(r => r.intl_students !== null)
  .sort((a,b) => b.intl_students - a.intl_students || a.id.localeCompare(b.id))
  .slice(0, 200).map(({id, name}, i) => ({ rank: i+1, id, name }));
if (top.length !== 200) throw new Error('Incomplete IPEDS join');
const save = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
save(join(here, 'top200.json'), top);
save(join(data, 'universities/us.json'), rows);
console.log('Wrote', rows.length, 'institutions and', top.length, 'ranked entries.');
