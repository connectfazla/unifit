import {
  countries,
  scholarships,
  universities,
  type Country,
  type Program,
  type Scholarship,
  type School,
} from './data.ts';

export const minimum = 8;
export const budget = 10000;
export const sample = countries.some((c) => c.sample || c.guideSample);
export const comparable = (u: School) =>
  u.programs.some((p) =>
    [p.ielts, p.toefl_ibt, p.duolingo, p.pte, p.fee, p.tuition].some((v) => v != null),
  );
// A pathway score can sit below the preferred direct-entry score in the same record.
export const ieltsMinimum = (p: Program) =>
  p.ielts != null &&
  !/preferred scores are IELTS|IELTS (?:is )?recommended only|pathway only/i.test(p.notes ?? '');
export const isFree = (r: Program) => r.app_fee_intl === 0 && !r.app_fee_waiver_note;
export const freeSchools = universities.filter((u) => u.programs.some(isFree));
const slug = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-');
const states: Record<string, string> = {
  AL: 'Alabama',
  AK: 'Alaska',
  AZ: 'Arizona',
  AR: 'Arkansas',
  CA: 'California',
  CO: 'Colorado',
  CT: 'Connecticut',
  DE: 'Delaware',
  DC: 'District of Columbia',
  FL: 'Florida',
  GA: 'Georgia',
  HI: 'Hawaii',
  ID: 'Idaho',
  IL: 'Illinois',
  IN: 'Indiana',
  IA: 'Iowa',
  KS: 'Kansas',
  KY: 'Kentucky',
  LA: 'Louisiana',
  ME: 'Maine',
  MD: 'Maryland',
  MA: 'Massachusetts',
  MI: 'Michigan',
  MN: 'Minnesota',
  MS: 'Mississippi',
  MO: 'Missouri',
  MT: 'Montana',
  NE: 'Nebraska',
  NV: 'Nevada',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NM: 'New Mexico',
  NY: 'New York',
  NC: 'North Carolina',
  ND: 'North Dakota',
  OH: 'Ohio',
  OK: 'Oklahoma',
  OR: 'Oregon',
  PA: 'Pennsylvania',
  PR: 'Puerto Rico',
  RI: 'Rhode Island',
  SC: 'South Carolina',
  SD: 'South Dakota',
  TN: 'Tennessee',
  TX: 'Texas',
  UT: 'Utah',
  VT: 'Vermont',
  VA: 'Virginia',
  WA: 'Washington',
  WV: 'West Virginia',
  WI: 'Wisconsin',
  WY: 'Wyoming',
};
export const destination = (c: Country) => (['us', 'gb'].includes(c.cc) ? 'the ' + c.name : c.name);
export const byName = (a: School, b: School) =>
  a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id);
const awardKey = (a: Scholarship) =>
  JSON.stringify([
    a.university_id,
    a.name.trim().toLowerCase().replace(/\s+/g, ' '),
    a.university_id ? null : a.url,
  ]);
export const awards = scholarships.filter((a) => a.checked && /^https:\/\//.test(a.url));
export const groupAwards = (items: Scholarship[]) =>
  Object.values(Object.groupBy(items, awardKey)).filter((g): g is Scholarship[] => !!g);
const awardIds = new Set(awards.map(awardKey));
const freeIds = new Set(freeSchools.map((u) => u.id));
export type Family =
  'ielts' | 'cheap-universities' | 'no-application-fee' | 'scholarships' | 'universities';
export interface Landing {
  c: Country;
  family: Family;
  href: string;
  label: string;
  title: string;
  description: string;
  schools: School[];
  groups: Scholarship[][];
  score?: number;
  region?: string;
}
export const landings: Landing[] = [];
export const worksheet: (string | number)[][] = [];

for (const c of countries) {
  const all = c.universities.filter(comparable);
  const directory = new Set(all.map((u) => u.id));
  const place = destination(c);
  const countrySlug = slug(c.name);
  function consider(
    family: Family,
    value: string,
    label: string,
    title: string,
    detail: string,
    schools: School[],
    reference?: Set<string>,
    compare = '',
    options: { score?: number; region?: string; items?: Scholarship[] } = {},
  ) {
    const { score, region, items } = options;
    const groups = groupAwards(items ?? []);
    const ids = new Set(items ? items.map(awardKey) : schools.map((u) => u.id));
    const shared = reference ? [...ids].filter((id) => reference.has(id)).length : 0;
    const overlap = reference && ids.size ? shared / (reference.size + ids.size - shared) : 0;
    const decision = ids.size < minimum ? 'below minimum' : overlap >= 0.85 ? 'combine' : 'review';
    const records = items?.length ?? schools.reduce((n, u) => n + u.programs.length, 0);
    worksheet.push([
      c.cc,
      family,
      value,
      ids.size,
      records,
      compare,
      reference && ids.size ? (100 * overlap).toFixed(1) : '',
      decision,
    ]);
    if (decision !== 'review' || sample) return;
    const suffix = region
      ? c.cc + '/' + slug(region)
      : (score ? slug(value) + '/' : '') + countrySlug;
    const href = '/' + family + '/' + suffix + '/';
    if (landings.some((page) => page.href === href)) throw Error('Duplicate list ' + href);
    const description =
      'Compare ' +
      ids.size +
      ' ' +
      (items ? 'scholarships' : 'universities') +
      ' in ' +
      (region ? region + ', ' + c.name : place) +
      '. ' +
      detail;
    landings.push({ c, family, href, label, title, description, schools, groups, score, region });
    return ids;
  }
  const matching = (matches: (p: Program) => boolean) =>
    all
      .map((u) => ({ ...u, programs: u.programs.filter(matches) }))
      .filter((u) => u.programs.length)
      .sort(byName);
  let previous: Set<string> | undefined;
  let band = '';
  for (const score of [5.5, 6, 6.5, 7]) {
    const value = score.toFixed(1);
    const rows = matching((p) => ieltsMinimum(p) && p.ielts! <= score);
    const highest = (u: School) => Math.max(...u.programs.map((p) => p.ielts!));
    rows.sort((a, b) => highest(b) - highest(a) || byName(a, b));
    const ids = consider(
      'ielts',
      value,
      'IELTS ' + value,
      'Universities in ' + place + ' for IELTS ' + value,
      'Find degrees listing IELTS ' +
        value +
        ' or lower and check individual band requirements, tuition and application fees.',
      rows,
      previous,
      band,
      { score },
    );
    if (ids) {
      previous = ids;
      band = value;
    }
  }
  const cheap = matching((p) => p.usd != null && p.usd <= budget);
  const lowest = (u: School) => Math.min(...u.programs.map((p) => p.usd!));
  cheap.sort((a, b) => lowest(a) - lowest(b) || byName(a, b));
  consider(
    'cheap-universities',
    'USD 10000',
    'Tuition up to USD 10,000',
    'Universities in ' + place + ' at USD 10,000 a year or less',
    'Check annual tuition up to USD 10,000, local prices, English scores and costs outside tuition.',
    cheap,
  );
  consider(
    'no-application-fee',
    '',
    'No application fee',
    'Universities with no application fee in ' + place,
    'Check which degrees list zero international application fees and review portal restrictions.',
    matching(isFree),
    freeIds,
    'global fees',
  );
  consider(
    'scholarships',
    '',
    'Scholarships',
    'Scholarships in ' + place + ' for international students',
    'Check funding, eligible degrees, application deadlines and official requirements.',
    [],
    awardIds,
    'global awards',
    { items: awards.filter((a) => a.countries.includes(c.cc)) },
  );
  const regions = Object.groupBy(
    all.filter((u) => u.region?.trim()),
    (u) => u.region!.trim(),
  );
  for (const key of Object.keys(regions).sort()) {
    const region = c.cc === 'us' ? states[key] : key;
    if (!region) throw Error('Unknown state ' + key);
    consider(
      'universities',
      key,
      region,
      'Universities in ' + region + ', ' + c.name,
      'Browse by city and compare English test minimums, annual tuition and application fees.',
      regions[key]!.sort((a, b) => a.city.localeCompare(b.city, 'en') || byName(a, b)),
      directory,
      'country directory',
      { region },
    );
  }
}
