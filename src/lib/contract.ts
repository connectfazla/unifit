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
const levels = ['bachelor', 'master', 'phd'];
const slug = '[a-z0-9]+(-[a-z0-9]+)*';
const schoolId = '[a-z]{2}-' + slug;
const types = [
  'text',
  'number',
  'url',
  'https',
  'date',
  'paragraph',
  'list',
  'choice',
  'flags',
  'boolean',
  'range',
] as const;
export interface Field {
  label: string;
  type?: (typeof types)[number];
  required?: boolean;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  pattern?: string;
}
function text(label: string, required = false, pattern?: string): Field {
  return { label, required, pattern };
}
function choice(label: string, options: string[], required = true): Field {
  return { label, options, required, type: 'choice' };
}
function amount(label: string, max?: number, min = 0, step?: number): Field {
  return { label, max, min, step, type: 'number' };
}
function web(label: string, required = true): Field {
  return { label, required, type: required ? 'https' : 'url' };
}
function flags(label: string, options: string[]): Field {
  return { label, required: true, options, type: 'flags' };
}
function date(label: string): Field {
  return { label, required: true, type: 'date' };
}
const common = {
  name: text('Name', true),
  checked: date('Date checked'),
};
const notes: Field = { label: 'Notes', type: 'paragraph' };
const cc = choice('Country code', countries);
export const records = {
  universities: {
    id: text('University ID', true, schoolId),
    cc,
    slug: text('URL slug', true, slug),
    ...common,
    city: text('City', true),
    region: text('Region'),
    website: web('Website', false),
    control: choice('Control', ['public', 'private_nonprofit', 'private_forprofit'], false),
    degrees: flags('Degrees offered', levels),
    tuition_intl_ug: amount('Annual undergraduate tuition'),
    tuition_intl_grad: amount('Annual graduate tuition'),
    app_fee_ug: amount('Undergraduate application fee'),
    app_fee_grad: amount('Graduate application fee'),
    acceptance_rate: amount('Acceptance rate (0–1)', 1),
    enrollment_total: amount('Total enrollment', undefined, 0, 1),
    intl_students: amount('International students', undefined, 0, 1),
    scholarships_url: web('Scholarships URL', false),
    source: text('Source URL or dataset and year', true),
  },
  requirements: {
    id: text('University ID', true, schoolId),
    level: choice('Degree', levels.slice(0, 2)),
    ...common,
    source_url: web('Official source URL'),
    ielts: amount('IELTS', 9, 4),
    toefl_ibt: amount('TOEFL iBT', 120),
    duolingo: amount('Duolingo', 160, 10),
    pte: amount('PTE', 90, 10),
    moi_accepted: { label: 'MOI accepted', type: 'boolean' },
    conditional_admission: { label: 'Conditional admission', type: 'boolean' },
    app_fee_intl: amount('International application fee'),
    app_fee_waiver_note: text('Fee waiver note'),
    intakes: { label: 'Intakes (one per line)', type: 'list' },
    notes,
  },
  scholarships: {
    id: text('Scholarship ID', true, 'sch-' + schoolId),
    ...common,
    url: web('Official source URL'),
    provider: choice('Provider', ['government', 'university', 'other']),
    university_id: text('University ID for university awards', false, schoolId),
    countries: flags('Destinations', countries),
    levels: flags('Degree levels', levels),
    coverage: choice('Coverage', ['full', 'partial', 'tuition_waiver', 'stipend', 'fee_waiver']),
    eligible_bangladesh: { label: 'Open to Bangladeshi citizens', type: 'boolean' },
    automatic: { label: 'Automatic consideration', type: 'boolean' },
    amount_usd_max: amount('Maximum per year (USD)'),
    amount_text: text('Amount as published'),
    deadline_text: text('Deadline as published'),
    notes,
  },
  destinations: {
    cc,
    ...common,
    flag: text('Flag', true),
    currency: choice('Currency', Object.values(currencies)),
    usd_rate: { ...amount('USD per local unit'), required: true },
    usd_rate_date: date('Rate date'),
    popularity_rank_bd: { ...amount('Popularity rank in Bangladesh', 8, 1, 1), required: true },
    popularity_source: web('Popularity source URL'),
    bachelor: { label: 'Bachelor’s tuition range (USD)', type: 'range' },
    master: { label: 'Master’s tuition range (USD)', type: 'range' },
    student_visa: text('Student visa', true),
    visa_url: web('Visa URL'),
    post_study_work: text('Post-study work', true),
    post_study_work_url: web('Post-study work URL'),
    work_while_studying: text('Work while studying', true),
    proof_of_funds_note: text('Proof of funds'),
    intakes: { label: 'Intakes (one per line)', type: 'list', required: true },
    sources: { label: 'Source URLs (one per line)', type: 'list', required: true },
  },
} satisfies Record<string, Record<string, Field>>;
export type Catalog = keyof typeof records;
export const keys: Record<Catalog, string[]> = {
  universities: ['id'],
  requirements: ['id', 'level'],
  scholarships: ['id'],
  destinations: ['cc'],
};
export type Row = Record<string, any>;
export function validURL(value: string) {
  return /^https?:\/\/\S+$/i.test(value) && URL.canParse(value);
}

export const limits: Record<string, number> = { ielts: 9, duolingo: 160, toefl_ibt: 120, pte: 90 };
export const perPage = 15;
export const columns = {
  universities: { name: 'Name', cc: 'Country', city: 'City', checked: 'Checked' },
  requirements: { name: 'University', level: 'Degree', ielts: 'IELTS', checked: 'Checked' },
  scholarships: { name: 'Name', provider: 'Provider', coverage: 'Coverage', checked: 'Checked' },
  destinations: { name: 'Name', cc: 'Code', currency: 'Currency', checked: 'Checked' },
  profiles: { display_name: 'Name', id: 'User ID', role: 'Role' },
};

// The API accepts only these fields, regardless of what the browser submitted.
export function validateRecord(table: Catalog, data: Row) {
  const result: Row = {};
  const specs: Record<string, Field> = records[table];
  for (const [key, spec] of Object.entries(specs)) {
    const value = spec.type === 'range' ? data.typical_tuition_intl_usd?.[key] : data[key];
    const invalid = () => {
      throw Error('Check the value for ' + spec.label + '.');
    };
    if (value == null) {
      if (spec.required || value === undefined) invalid();
    } else if (spec.type === 'range' || spec.type === 'flags' || spec.type === 'list') {
      if (!Array.isArray(value) || !value.length) invalid();
      if (spec.type === 'flags' && new Set(value).size !== value.length) invalid();
      if (spec.type === 'range') {
        if (
          value.length !== 2 ||
          !value.every((n: number) => Number.isFinite(n) && n >= 0) ||
          value[0] > value[1]
        )
          invalid();
      } else if (
        !value.every(
          (v: unknown) =>
            typeof v === 'string' && v.trim() && (!spec.options || spec.options.includes(v)),
        )
      )
        invalid();
    } else if (spec.type === 'boolean') {
      if (typeof value !== 'boolean') invalid();
    } else if (spec.type === 'number') {
      if (
        !Number.isFinite(value) ||
        value < (spec.min ?? 0) ||
        value > (spec.max ?? Infinity) ||
        (spec.step && value % spec.step)
      )
        invalid();
    } else {
      if (
        typeof value !== 'string' ||
        !value.trim() ||
        (spec.pattern && !new RegExp('^' + spec.pattern + '$').test(value)) ||
        (spec.options && !spec.options.includes(value))
      )
        invalid();
      if ((spec.type === 'url' || spec.type === 'https') && !validURL(value)) invalid();
      if (spec.type === 'https' && !value.startsWith('https://')) invalid();
      if (
        spec.type === 'date' &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
          !Number.isFinite(Date.parse(value)) ||
          new Date(value).toISOString().slice(0, 10) !== value ||
          Date.parse(value) > Date.now())
      )
        invalid();
    }
    if (spec.type === 'range') {
      result.typical_tuition_intl_usd ??= {};
      result.typical_tuition_intl_usd[key] = value;
    } else result[key] = value;
  }
  if (table === 'destinations') {
    if (
      result.usd_rate <= 0 ||
      currencies[result.cc as keyof typeof currencies] !== result.currency
    )
      throw Error('Check the currency and use a positive exchange rate.');
    if (!result.sources.every(validURL)) throw Error('Check each source URL.');
  }
  if (table === 'universities') {
    const { id, cc, source } = result;
    if (
      !id.startsWith(cc + '-') ||
      (cc === 'us' && !/^us-\d{6}$/.test(id)) ||
      (cc === 'gb' && !/^gb-\d{8}$/.test(id))
    )
      throw Error('Check the country prefix and national university ID.');
    if (!validURL(source) && !/IPEDS|scorecard|https?:\/\/\S+/i.test(source))
      throw Error('Provide the source URL or a named IPEDS or College Scorecard dataset.');
    if (result.enrollment_total != null && result.intl_students > result.enrollment_total)
      throw Error('International students cannot exceed enrollment.');
  }
  if (table === 'scholarships') {
    if (!result.countries.includes(result.id.slice(4, 6)))
      throw Error('Include the destination used in the scholarship ID.');
    if (result.university_id && !result.countries.includes(result.university_id.slice(0, 2)))
      throw Error('Include the university’s destination.');
    if ((result.provider === 'university') !== !!result.university_id)
      throw Error('Enter a university ID only for a university award.');
  }
  return result;
}
