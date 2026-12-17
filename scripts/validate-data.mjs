import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const currencies = {
  us: 'USD',
  gb: 'GBP',
  ca: 'CAD',
  au: 'AUD',
  my: 'MYR',
  de: 'EUR',
  jp: 'JPY',
  kr: 'KRW',
};
const countries = Object.keys(currencies);
let errors = 0;
function fail(where, message) {
  console.error(`${where}: ${message}`);
  errors++;
}

const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => typeof v === 'string' && v.trim().length > 0;
const nullable = (test) => (v) => v === null || test(v);
const oneOf =
  (...values) =>
  (v) =>
    values.includes(v);
const list = (test) => (v) => Array.isArray(v) && v.every(test);
const between = (low, high) => (v) => Number.isFinite(v) && v >= low && v <= high;
const nonnegative = between(0, Infinity);
const count = (v) => Number.isSafeInteger(v) && v >= 0;
const date = (v) =>
  text(v) &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  Number.isFinite(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 10) === v;
const web = (v) => text(v) && /^https?:\/\/[^\s/]+\S*$/i.test(v) && URL.canParse(v);
const https = (v) => web(v) && new URL(v).protocol === 'https:';
const slug = (v) => text(v) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
const country = oneOf(...countries);
const degree = oneOf('bachelor', 'master', 'phd');
const range = nullable((v) => list(nonnegative)(v) && v.length === 2 && v[0] <= v[1]);
const amount = nullable(nonnegative);
const flag = nullable((v) => typeof v === 'boolean');

const destination = {
  cc: country,
  name: text,
  flag: text,
  currency: oneOf(...Object.values(currencies)),
  usd_rate: (v) => Number.isFinite(v) && v > 0,
  usd_rate_date: date,
  popularity_rank_bd: (v) => count(v) && v >= 1 && v <= countries.length,
  popularity_source: web,
  typical_tuition_intl_usd: (v) =>
    record(v) && Object.keys(v).length === 2 && range(v.bachelor) && range(v.master),
  student_visa: text,
  visa_url: web,
  post_study_work: text,
  post_study_work_url: web,
  work_while_studying: text,
  intakes: list(text),
  proof_of_funds_note: nullable(text),
  sources: (v) => list(web)(v) && v.length > 0,
  checked: date,
};
const university = {
  id: slug,
  cc: country,
  slug,
  name: text,
  city: text,
  region: nullable(text),
  website: nullable(web),
  control: nullable(oneOf('public', 'private_nonprofit', 'private_forprofit')),
  degrees: (v) => list(degree)(v) && v.length > 0 && new Set(v).size === v.length,
  tuition_intl_ug: amount,
  tuition_intl_grad: amount,
  app_fee_ug: amount,
  app_fee_grad: amount,
  acceptance_rate: nullable(between(0, 1)),
  enrollment_total: nullable(count),
  intl_students: nullable(count),
  scholarships_url: nullable(web),
  source: text,
  checked: date,
};
const choices = (test) => (v) => list(test)(v) && v.length > 0 && new Set(v).size === v.length;
const scholarship = {
  id: (v) => slug(v) && v.startsWith('sch-') && country(v.slice(4, 6)) && v[6] === '-',
  name: text,
  provider: oneOf('government', 'university', 'other'),
  university_id: nullable(slug),
  countries: choices(country),
  levels: choices(degree),
  eligible_bangladesh: flag,
  coverage: oneOf('full', 'partial', 'tuition_waiver', 'stipend', 'fee_waiver'),
  amount_text: nullable(text),
  amount_usd_max: amount,
  automatic: flag,
  deadline_text: nullable(text),
  url: https,
  checked: date,
  notes: nullable(text),
};
const requirement = {
  id: slug,
  name: text,
  level: oneOf('bachelor', 'master'),
  ielts: nullable(between(4, 9)),
  toefl_ibt: nullable(between(0, 120)),
  duolingo: nullable(between(10, 160)),
  pte: nullable(between(10, 90)),
  moi_accepted: flag,
  conditional_admission: flag,
  app_fee_intl: amount,
  app_fee_waiver_note: nullable(text),
  intakes: nullable(list(text)),
  source_url: https,
  checked: date,
  notes: nullable(text),
};

function rows(file, schema, visit) {
  const path = root + file;
  let data;
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    return fail(file, error.message);
  }
  if (!Array.isArray(data) || !data.length) return fail(file, 'expected a nonempty array');
  data.forEach((row, i) => {
    const where = file + '[' + i + ']';
    if (!record(row)) return fail(where, 'expected an object');
    for (const [key, check] of Object.entries(schema)) {
      if (!check(row[key])) fail(where, 'invalid ' + key + ' = ' + JSON.stringify(row[key]));
    }
    for (const key of Object.keys(row)) {
      if (!Object.hasOwn(schema, key)) fail(where, 'unexpected field ' + key);
    }
    visit(row, where);
  });
}

function unique(seen, key, where) {
  if (seen.has(key)) fail(where, 'duplicate ' + key + ', first seen in ' + seen.get(key));
  else seen.set(key, where);
}

function validate(dir) {
  const guides = new Map(),
    ranks = new Map(),
    ids = new Map(),
    slugs = new Map(),
    pairs = new Map();
  const schools = new Map(),
    covered = new Set();
  rows(dir + '/destinations.json', destination, (d, where) => {
    unique(guides, d.cc, where);
    unique(ranks, d.popularity_rank_bd, where);
    if (currencies[d.cc] !== d.currency) fail(where, 'currency does not match country');
  });
  for (const cc of countries) {
    if (!guides.has(cc)) fail(dir + '/destinations.json', 'missing country ' + cc);
  }

  for (const type of ['universities', 'requirements']) {
    const folder = dir + '/' + type + '/';
    let files;
    try {
      files = readdirSync(root + folder)
        .filter((f) => f.endsWith('.json'))
        .sort();
    } catch (error) {
      fail(folder, error.message);
      continue;
    }
    const required = countries.map((cc) => cc + '.json');
    if (dir === 'data' && type === 'requirements') required.push('us-extra.json');
    for (const file of required) {
      if (!files.includes(file)) fail(folder + file, 'missing file');
    }
    for (const file of files) {
      const cc = file.slice(0, 2);
      const base = type === 'universities';
      if (
        !country(cc) ||
        (file !== cc + '.json' && (base || file[2] !== '-' || !slug(file.slice(3, -5))))
      ) {
        fail(folder + file, 'unexpected file name');
      }
      rows(folder + file, base ? university : requirement, (row, where) => {
        if (
          !slug(row.id) ||
          !row.id.startsWith(cc + '-') ||
          (cc === 'us' && !/^us-\d{6}$/.test(row.id)) ||
          (cc === 'gb' && !/^gb-\d{8}$/.test(row.id))
        ) {
          fail(where, 'invalid ID for ' + cc);
        }
        if (base) {
          if (row.cc !== cc || !guides.has(row.cc)) fail(where, 'country does not match file and guide');
          unique(ids, row.id, where);
          unique(slugs, cc + '/' + row.slug, where);
          schools.set(row.id, row);
          if (count(row.enrollment_total) && row.intl_students > row.enrollment_total)
            fail(where, 'international enrollment exceeds total');
        } else {
          unique(pairs, row.id + '/' + row.level, where);
          const school = schools.get(row.id);
          if (!school) return fail(where, 'unknown university ' + row.id);
          if (school.name !== row.name) fail(where, 'name differs from directory for ' + row.id);
          if (!Array.isArray(school.degrees) || !school.degrees.includes(row.level))
            fail(where, 'degree absent from directory for ' + row.id);
          covered.add(row.id);
        }
      });
    }
  }
  const awards = new Map();
  const folder = dir + '/scholarships/';
  try {
    const files = readdirSync(root + folder)
      .filter((f) => f.endsWith('.json'))
      .sort();
    if (!files.length) fail(folder, 'missing scholarship data');
    for (const file of files) {
      rows(folder + file, scholarship, (row, where) => {
        unique(awards, row.id, where);
        if (text(row.id) && Array.isArray(row.countries) && !row.countries.includes(row.id.slice(4, 6)))
          fail(where, 'scholarship ID country missing from destinations');
        if (row.provider === 'university') {
          const school = schools.get(row.university_id);
          if (!school) fail(where, 'unknown university ' + row.university_id);
          else if (Array.isArray(row.countries) && !row.countries.includes(school.cc))
            fail(where, 'university country missing from destinations');
        } else if (row.university_id !== null) {
          fail(where, 'only university providers can specify university_id');
        }
      });
    }
  } catch (error) {
    fail(folder, error.message);
  }
  console.log(
    `${dir}: ${guides.size} countries, ${ids.size} universities, ${pairs.size} requirements for ${covered.size} universities, ${awards.size} scholarships`,
  );
}

validate('data');
validate('data/sample');
if (errors) {
  console.error(`${errors} validation error(s)`);
  process.exitCode = 1;
}
