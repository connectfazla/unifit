import { batchSize } from './award-batch';
import { createHash } from 'node:crypto';
import {
  countries,
  universities,
  levels,
  money,
  schoolNames,
  type Scholarship,
  type School,
} from './data';
import {
  awards,
  byName,
  comparable,
  ieltsMinimum,
  destination,
  freeSchools,
  groupAwards,
  landings,
  minimum,
  sample,
} from './lists';

export const unpublished = sample || process.env.VERCEL_ENV === 'preview';
if (sample && process.env.VERCEL_ENV === 'production') throw Error('Sample data in production');
export const privatePaths = [
  'admin',
  'account',
  'api',
  'auth',
  'login',
  'signup',
  'forgot-password',
  'reset-password',
];
export const directory = (cc: string) => '/universities/' + cc + '/';
export const guide = (cc: string) => '/country/' + cc + '/';
export const schoolsByCountry = new Map(
  countries.map((c) => [c.cc, [...c.universities].sort(byName)]),
);
export const awardGroups = groupAwards(awards);
type Link = { name: string; href: string };
export type Page = {
  href: string;
  type: string;
  title: string;
  description: string;
  label: string;
  parent?: string;
  school?: School;
  items?: Link[];
  groups?: Scholarship[][];
  exclude?: boolean;
};
export const pages = new Map<string, Page>();
function register(p: Page) {
  if (pages.has(p.href)) throw Error('Duplicate URL ' + p.href);
  pages.set(p.href, p);
}
export const indexable = (p?: Page) => !!p && !p.exclude && !unpublished;
export function imagePath(p: Page) {
  const hash = createHash('sha256')
    .update([p.href, p.title, 'v1'].join('|'))
    .digest('hex')
    .slice(0, 16);
  return '/og/' + p.type + '-' + hash + '.png';
}
register({
  href: '/',
  type: 'core',
  label: 'Home',
  title: 'Find universities abroad by score and budget',
  description:
    'Compare IELTS, TOEFL, Duolingo and PTE requirements, tuition and application fees for international students across eight study destinations.',
});
register({
  href: '/about/',
  type: 'core',
  label: 'About',
  title: 'How Unifit checks university data',
  description:
    'See how we verify English requirements and fees, convert tuition to USD, handle missing information and review student corrections.',
});
register({
  href: '/no-application-fee/',
  type: 'core',
  label: 'No application fee',
  title: 'Universities with no application fee',
  description:
    'Compare ' +
    freeSchools.length +
    ' universities listing zero international application fees. Check degree and portal restrictions before applying.',
  items: freeSchools,
  exclude: freeSchools.length < minimum,
});
register({
  href: '/scholarships/',
  type: 'core',
  label: 'Scholarships',
  title: 'Scholarships for international students',
  description:
    'Browse scholarships by destination, degree and funding type. Check eligibility, award amounts and application deadlines with official providers.',
  groups: groupAwards(awards.slice(0, batchSize)),
  exclude: awardGroups.length < minimum,
});
register({
  href: '/universities/',
  type: 'directories',
  label: 'Universities',
  title: 'Browse universities by country and region',
  description:
    'Explore ' +
    universities.length +
    ' universities by destination. Browse state and province directories and compare degree requirements and costs.',
  items: countries.map((c) => ({ name: c.name, href: directory(c.cc) })),
  exclude: countries.length < minimum,
});
for (const c of countries) {
  const place = destination(c);
  const items = schoolsByCountry.get(c.cc)!;
  register({
    href: guide(c.cc),
    type: 'countries',
    label: c.name,
    title: 'Study in ' + place + ' – tuition, visas and universities',
    description:
      'Plan your studies in ' +
      place +
      '. Check ' +
      c.student_visa +
      ' rules, work options, intake dates and tuition, and explore ' +
      items.length +
      ' universities.',
    items: c.universities.slice(0, 8),
  });
  register({
    href: directory(c.cc),
    type: 'directories',
    label: c.name,
    parent: '/universities/',
    title: 'Universities in ' + place + ' – alphabetical directory',
    description:
      'Find ' +
      items.length +
      ' universities in ' +
      place +
      ' by name and city. Open a profile to check degree requirements, international fees and funding.',
    items,
    exclude: items.filter(comparable).length < minimum,
  });
}
const names = Object.groupBy(universities, (u) => u.name);
for (const u of universities) {
  const label = names[u.name]!.length > 1 ? u.name + ', ' + u.city : u.name;
  const fact = u.programs.find(ieltsMinimum);
  const fee = u.programs.find((p) => p.fee != null);
  const detail = fact
    ? levels[fact.level] + ' IELTS minimum is ' + fact.ielts + '.'
    : fee
      ? levels[fee.level] + ' application fee is ' + money(u, fee.fee) + '.'
      : 'Check the published program conditions.';
  register({
    href: u.href,
    type: 'universities-' + u.cc,
    label,
    parent: guide(u.cc),
    school: u,
    title: label + (label.length > 42 ? ' – admissions' : ' – English scores and fees'),
    description:
      label +
      ' in ' +
      u.country +
      '. ' +
      detail +
      ' Review international admission requirements and costs by degree.',
    exclude: !comparable(u),
  });
}
for (const l of landings) {
  const parent = l.region
    ? directory(l.c.cc)
    : l.groups.length
      ? '/scholarships/'
      : l.family === 'no-application-fee'
        ? '/no-application-fee/'
        : guide(l.c.cc);
  register({
    href: l.href,
    type: l.family === 'universities' ? 'regions' : l.family,
    title: l.title,
    description: l.description,
    label: l.groups.length || l.family === 'no-application-fee' ? l.c.name : l.label,
    parent,
    items: l.schools,
    groups: l.groups,
  });
}

export function breadcrumbs(p: Page) {
  const trail = [p];
  while (trail[0].href !== '/') trail.unshift(pages.get(trail[0].parent ?? '/')!);
  return trail;
}

export function structured(p: Page, site: URL) {
  const abs = (path: string) => new URL(path, site).href;
  const url = abs(p.href);
  const website = { '@id': abs('/#website') };
  const graph: object[] = [];
  if (p.href === '/') {
    const org = { '@id': abs('/#organization') };
    graph.push(
      { '@type': 'Organization', ...org, name: 'Unifit', url, logo: abs('/mark.svg') },
      {
        '@type': 'WebSite',
        ...website,
        name: 'Unifit',
        url,
        inLanguage: 'en',
        publisher: org,
        potentialAction: {
          '@type': 'SearchAction',
          name: 'Find universities by overall IELTS score',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: abs('/search/') + '?test=ielts&score={score}',
          },
          'query-input': 'required name=score',
        },
      },
    );
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumbs',
      itemListElement: breadcrumbs(p).map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.label,
        item: abs(b.href),
      })),
    });
  }
  const u = p.school;
  const pageId = url + '#page';
  const entity = u
    ? {
        '@type': 'CollegeOrUniversity',
        '@id': url + '#institution',
        name: u.name,
        url: u.website || undefined,
        mainEntityOfPage: { '@id': pageId },
        address: {
          '@type': 'PostalAddress',
          addressLocality: u.city || undefined,
          addressRegion: u.region || undefined,
          addressCountry: u.cc.toUpperCase(),
        },
      }
    : undefined;
  const entries = p.groups?.length
    ? p.groups.map(([a], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': a.coverage === 'stipend' ? 'MonetaryGrant' : 'Grant',
          '@id': abs('/scholarships/#' + a.id),
          name: a.name,
          url: a.url,
          description: a.amount_text ?? undefined,
          funder:
            a.university_id && schoolNames.has(a.university_id)
              ? { '@type': 'CollegeOrUniversity', name: schoolNames.get(a.university_id) }
              : undefined,
        },
      }))
    : p.items?.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: abs(item.href),
      }));
  graph.push({
    '@type': entries ? 'CollectionPage' : 'WebPage',
    '@id': pageId,
    url,
    name: p.title,
    description: p.description,
    inLanguage: 'en',
    isPartOf: website,
    breadcrumb: p.href === '/' ? undefined : { '@id': url + '#breadcrumbs' },
    mainEntity:
      entity ??
      (entries && { '@type': 'ItemList', numberOfItems: entries.length, itemListElement: entries }),
  });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll(
    '<',
    '\\u003c',
  );
}
