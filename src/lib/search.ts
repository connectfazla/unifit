import { date, levels, money, type Program, type School } from './data';

// Only the fields needed to filter and display one degree leave the build.
export function searchRow(u: School, r: Program) {
  const international = r.app_fee_intl != null;
  const sources = [
    {
      href: r.source_url,
      checked: r.checked,
      label: u.sample ? 'Sample requirements' : international ? 'Scores and fee' : 'Scores',
    },
    {
      href: u.source,
      checked: u.checked,
      label: u.sample
        ? 'Sample directory'
        : international
          ? 'University and tuition'
          : 'University and fees',
    },
  ];
  if (u.currency !== 'USD' && u.rate && u.rateDate && u.rateChecked) {
    sources.push({
      href: u.rateSource,
      checked: u.rateChecked,
      label: u.sample ? 'Sample rate' : 'USD rate · ' + date(u.rateDate),
    });
  }
  return {
    id: u.id,
    cc: u.cc,
    name: u.name,
    location: [u.city, u.country].filter(Boolean).join(', '),
    href: u.href + '#' + r.level,
    degree: r.level,
    label: levels[r.level],
    ielts: r.ielts,
    toefl_ibt: r.toefl_ibt,
    duolingo: r.duolingo,
    pte: r.pte,
    budget: r.usd,
    free: r.fee === 0,
    scholarships: u.awards.some((a) => a.levels.includes(r.level)),
    moi: r.moi_accepted === true,
    tuition: money(u, r.tuition),
    fee: money(u, r.fee),
    sources: sources.map((s) => ({ ...s, displayDate: date(s.checked) })),
  };
}
export type SearchRow = ReturnType<typeof searchRow>;
