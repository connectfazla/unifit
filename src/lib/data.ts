import { existsSync, readFileSync, readdirSync } from 'node:fs';

export type Level = 'bachelor' | 'master';
export const levels = { bachelor: 'Bachelor’s', master: 'Master’s' };
export const tests = {
  ielts: 'IELTS',
  toefl_ibt: 'TOEFL iBT (0–120)',
  duolingo: 'Duolingo',
  pte: 'PTE',
};
export type Test = keyof typeof tests;
type Destination = {
  cc: string;
  name: string;
  currency: string;
  usd_rate: number;
  usd_rate_date: string;
  popularity_rank_bd: number;
  popularity_source: string;
  typical_tuition_intl_usd: Record<Level, [number, number] | null>;
  student_visa: string;
  visa_url: string;
  post_study_work: string;
  post_study_work_url: string;
  work_while_studying: string;
  intakes: string[];
  proof_of_funds_note: string | null;
  sources: string[];
  checked: string;
};
type University = {
  id: string;
  cc: string;
  slug: string;
  name: string;
  intl_students: number | null;
  city: string;
  region: string | null;
  website: string | null;
  scholarships_url: string | null;
  tuition_intl_ug: number | null;
  tuition_intl_grad: number | null;
  app_fee_ug: number | null;
  app_fee_grad: number | null;
  source: string;
  checked: string;
};
type Requirement = Record<Test, number | null> & {
  id: string;
  level: Level;
  moi_accepted: boolean | null;
  conditional_admission: boolean | null;
  app_fee_intl: number | null;
  app_fee_waiver_note: string | null;
  intakes: string[] | null;
  source_url: string;
  checked: string;
  notes: string | null;
};
export const unknown = 'Not verified yet';
export const date = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
export function url(value: string | null | undefined) {
  return value && /^https?:\/\//i.test(value) ? value : undefined;
}
function baseSource(source: string) {
  return (
    source.match(/https?:\/\/[^\s,;]+/)?.[0] ??
    (/IPEDS/i.test(source)
      ? 'https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx'
      : /scorecard/i.test(source)
        ? 'https://collegescorecard.ed.gov/data/'
        : undefined)
  );
}
const read = <T>(path: string): T[] => JSON.parse(readFileSync(path, 'utf8'));
export function exchangeSource(d: Destination) {
  return (
    d.sources.find(
      (href) => href.startsWith('https://api.frankfurter.dev/') || href.endsWith('/rates'),
    ) ?? '/country/' + d.cc + '/#references'
  );
}
const sampleOnly = process.env.UNIFIT_DATA === 'sample';
const guideSample = sampleOnly || !existsSync('data/destinations.json');
const guides = read<Destination>(
  guideSample ? 'data/sample/destinations.json' : 'data/destinations.json',
);
const parts =
  sampleOnly || !existsSync('data/requirements') ? [] : readdirSync('data/requirements').sort();

export const countries = guides
  .map((d) => {
    const cc = d.cc;
    const files = parts.filter(
      (f) => f === cc + '.json' || (f.startsWith(cc + '-') && f.endsWith('.json')),
    );
    const base = 'data/universities/' + cc + '.json';
    const realBase = !sampleOnly && existsSync(base);
    const sample = !realBase && !files.length;
    // Never join demo admissions or conversion rates onto an actual university.
    const requirements = sample
      ? read<Requirement>('data/sample/requirements/' + cc + '.json')
      : files.flatMap((f) => read<Requirement>('data/requirements/' + f));
    const rows = sample
      ? read<University>('data/sample/universities/' + cc + '.json')
      : realBase
        ? read<University>(base)
        : [];
    const byId = new Map<string, Map<Level, Requirement>>();
    for (const r of requirements) {
      if (!url(r.source_url) || !r.checked) continue;
      const records = byId.get(r.id) ?? new Map<Level, Requirement>();
      records.set(r.level, r);
      byId.set(r.id, records);
    }
    const guide = sample || !guideSample ? d : undefined;
    const rate = guide?.usd_rate ?? (d.currency === 'USD' ? 1 : undefined);
    const currency = d.currency;
    const universities = rows
      .flatMap((u) => {
        const records = byId.get(u.id);
        if (!records?.size) return [];
        const source = baseSource(u.source);
        const programs = [...records.values()]
          .sort((a, b) => a.level.localeCompare(b.level))
          .map((r) => {
            const ug = r.level === 'bachelor';
            const tuition = source && u.checked ? (ug ? u.tuition_intl_ug : u.tuition_intl_grad) : null;
            const fee =
              r.app_fee_intl ?? (source && u.checked ? (ug ? u.app_fee_ug : u.app_fee_grad) : null);
            return {
              ...r,
              tuition,
              fee,
              usd: tuition == null || !rate ? null : Math.round(tuition * rate * 100) / 100,
            };
          });
        return [
          {
            ...u,
            source,
            programs,
            currency,
            rate,
            rateSource: exchangeSource(d),
            rateDate: guide?.usd_rate_date,
            rateChecked: guide?.checked,
            country: d.name,
            sample,
            href: '/university/' + cc + '/' + u.slug + '/',
          },
        ];
      })
      .sort(
        (a, b) =>
          (b.intl_students ?? -1) - (a.intl_students ?? -1) || a.name.localeCompare(b.name, 'en'),
      );
    return { ...d, guideSample, sample, universities };
  })
  .sort((a, b) => a.popularity_rank_bd - b.popularity_rank_bd);
export const universities = countries
  .flatMap((c) => c.universities)
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));
export type School = (typeof universities)[number];
export type Program = School['programs'][number];
export type Country = (typeof countries)[number];
export const format = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 });
export const formatUsdEstimate = (value: number) => format(Math.round(value));
export function money(u: School, amount: number | null) {
  if (amount == null) return unknown;
  const local = u.currency + ' ' + format(amount);
  if (u.currency === 'USD') return local;
  return (
    local +
    ' · ' +
    (u.rate ? (amount === 0 ? 'USD 0' : '≈ USD ' + formatUsdEstimate(amount * u.rate)) : 'USD — ' + unknown)
  );
}
