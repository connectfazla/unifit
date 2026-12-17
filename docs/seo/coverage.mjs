// Read-only Phase 1 worksheet. From the project root, use Node 24+.
// node docs/seo/coverage.mjs > /tmp/unifit-coverage.csv
import { countries, scholarships } from '../../src/lib/data.ts';

const minimum = 8;
const threshold = 0.85;
const slugs = { us: 'united-states', gb: 'united-kingdom', ca: 'canada', au: 'australia',
  de: 'germany', jp: 'japan', kr: 'south-korea', my: 'malaysia' };
const normalize = s => s.trim().toLowerCase().replace(/\s+/g, ' ');
const awardKey = a => JSON.stringify([a.university_id, normalize(a.name), a.university_id ? null : a.url]);
const awards = scholarships.filter(a => a.checked && /^https:\/\//.test(a.url));
const awardIds = new Set(awards.map(awardKey));
const isFree = r => r.app_fee_intl === 0 && !r.app_fee_waiver_note;
const comparable = u => u.programs.some(p =>
  [p.ielts, p.toefl_ibt, p.duolingo, p.pte, p.fee, p.tuition].some(v => v != null));
const schools = countries.flatMap(c => c.universities).filter(comparable);
const freeIds = new Set(schools.filter(u => u.programs.some(isFree)).map(u => u.id));
function row(values) {
  console.log(values.map(String).map(s => /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s).join(','));
}
row(['cc','family','value','distinct_results','matching_records','compare_with','overlap_pct','decision']);
for (const c of countries) {
  if (c.sample || c.guideSample || !slugs[c.cc]) throw new Error('Check production inputs for ' + c.cc);
  const list = c.universities.filter(comparable);
  const all = new Set(list.map(u => u.id));
  const degrees = list.flatMap(u => u.programs);
  function evaluate(family, value, items, key, reference, label = '') {
    const ids = new Set(items.map(key));
    const shared = reference ? [...ids].filter(id => reference.has(id)).length : 0;
    const overlap = reference && ids.size ? shared / (reference.size + ids.size - shared) : 0;
    const decision = ids.size < minimum ? 'below minimum' : overlap >= threshold ? 'combine' : 'review';
    row([c.cc, family, value, ids.size, items.length, label, reference && ids.size ? (100*overlap).toFixed(1) : '', decision]);
    return decision === 'review' ? ids : null;
  }
  let prior, band = '';
  for (const score of [5.5, 6, 6.5, 7]) {
    const value = score.toFixed(1);
    const ids = evaluate('ielts', value, degrees.filter(p => p.ielts != null && p.ielts <= score), p => p.id, prior, band);
    if (ids) { prior = ids; band = value; }
  }
  evaluate('cheap-universities', 'USD 10000', degrees.filter(p => p.usd != null && p.usd <= 10000), p => p.id);
  evaluate('no-application-fee', '', degrees.filter(isFree), p => p.id, freeIds, 'global fees');
  evaluate('scholarships', '', awards.filter(a => a.countries.includes(c.cc)), awardKey, awardIds, 'global awards');
  const regions = Object.groupBy(list.filter(u => u.region?.trim()), u => u.region.trim());
  for (const region of Object.keys(regions).sort()) {
    evaluate('universities', region, regions[region].flatMap(u => u.programs), p => p.id, all, 'country directory');
  }
}
