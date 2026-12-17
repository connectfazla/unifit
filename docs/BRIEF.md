# Unifit — brief (shared by every agent)

Unifit is a free, open-source (MIT code, data under CC BY 4.0 where we create it) tool that helps
international students, mainly from Bangladesh and South Asia, find universities abroad that fit their
English test score (IELTS / TOEFL iBT / Duolingo / PTE), degree level and budget.

Destinations (popular with Bangladeshi students; DESTINATIONS agent confirms the order with UNESCO UIS
outbound-mobility data and cites it): USA (us), United Kingdom (gb), Canada (ca), Australia (au),
Malaysia (my), Germany (de), Japan (jp), South Korea (kr).

## Tools

- Firecrawl MCP for reading official pages. Apify MCP is allowed for listing universities (e.g. a
  university-list or Google-search actor) when no official list is easy to parse. Keep Apify runs
  small (cheap actors, low maxItems); note each run in your notes file. Facts still come from the
  official university page, never from an aggregator.
- Mobbin MCP for UI references (frontend agent): cite every reference used in docs/DESIGN.md.

## Stack

- Astro (static output) + TypeScript. One small client-side island for search/filter (plain TS or
  Preact; no heavy UI kits). Tailwind optional. Must build with `npm run build` and deploy as static.
- Pages: `/` (hero + country picker + search), `/search` (filters: country, degree, IELTS/TOEFL/
  Duolingo/PTE score, max tuition USD, no application fee, MOI accepted), `/country/[cc]` (destination
  guide from destinations.json + top universities), `/university/[cc]/[slug]` (one page per
  university, generated at build, only for universities with at least one requirements record),
  `/no-application-fee`, `/about` (data sources, method, how to contribute a correction), `/404`.
- Everything is in English: UI, copy, data, docs, code comments. No Bangla or other languages.
- Accessible (keyboard, labels, contrast AA), fast (no layout shift, <100 KB JS on /search).

## Data contract (all agents must match this exactly)

Join key everywhere: `id` = `<cc>-<native id>`. US: `us-<IPEDS UNITID>`. UK: `gb-<UKPRN>`.
Other countries: `<cc>-<kebab-case short name>` (e.g. `my-universiti-malaya`) when no national id exists.

### data/destinations.json — owned by DESTINATIONS agent
```ts
{
  cc: "us"|"gb"|"ca"|"au"|"my"|"de"|"jp"|"kr";
  name: string; flag: string; currency: string;      // ISO 4217
  usd_rate: number; usd_rate_date: string;           // 1 unit local = x USD, one dated source
  popularity_rank_bd: number; popularity_source: string; // UNESCO UIS or similar, URL
  typical_tuition_intl_usd: { bachelor: [number, number] | null; master: [number, number] | null };
  student_visa: string;                 // official visa name, e.g. "F-1", "Student visa (subclass 500)"
  visa_url: string;                     // official government page
  post_study_work: string;              // one factual sentence
  post_study_work_url: string;
  work_while_studying: string;          // one factual sentence, hours rule
  intakes: string[];                    // e.g. ["Fall (Aug/Sep)", "Spring (Jan)"]
  proof_of_funds_note: string | null;   // factual, sourced
  sources: string[];                    // every URL used
  checked: string;                      // ISO date
}[]
```

### data/universities/<cc>.json — base rows, one file per country
```ts
{
  id: string; cc: string; slug: string;   // slug = kebab name, unique within country
  name: string; city: string; region: string | null;  // US state code, Canadian province, etc.
  website: string | null;
  control: "public" | "private_nonprofit" | "private_forprofit" | null;
  degrees: ("bachelor" | "master" | "phd")[];
  tuition_intl_ug: number | null;         // per year, LOCAL currency
  tuition_intl_grad: number | null;       // per year, LOCAL currency
  app_fee_ug: number | null;              // LOCAL currency
  app_fee_grad: number | null;
  acceptance_rate: number | null;         // 0..1, only where officially published
  enrollment_total: number | null;
  intl_students: number | null;
  scholarships_url: string | null;        // official international scholarships page
  source: string;                         // dataset name/year or URL
  checked: string;                        // ISO date
}
```
US: base rows for all active degree-granting 4-year Title IV institutions offering bachelor's or higher,
from IPEDS complete data files (nces.ed.gov/ipeds/datacenter/DataFiles.aspx) and/or College Scorecard
bulk data (collegescorecard.ed.gov/data); US public domain. Use out-of-state tuition as `tuition_intl_ug`.
Other countries: a curated set (target 30+ per country) of the universities that enrol the most
international students, each row read from the official university site.

### data/requirements/<cc>[-part].json — English + intl application facts
```ts
{
  id: string; name: string;               // name for humans reviewing the file
  level: "bachelor" | "master";
  ielts: number | null; toefl_ibt: number | null; duolingo: number | null; pte: number | null;
  moi_accepted: boolean | null;           // medium-of-instruction letter accepted instead of a test
  conditional_admission: boolean | null;  // pathway / ESL conditional offer exists
  app_fee_intl: number | null;            // LOCAL currency, if stated
  app_fee_waiver_note: string | null;
  intakes: string[] | null;
  source_url: string;                     // official university page
  checked: string;                        // ISO date the agent read the page
  notes: string | null;
}
```
One record per (id, level). Skip a level the official page does not state.

### data/scholarships/<file>.json — scholarships for international students
```ts
{
  id: string;                 // "sch-<cc>-<kebab-name>", unique across all files
  name: string;
  provider: "government" | "university" | "other";
  university_id: string | null;           // joins data/universities id when provider = university
  countries: string[];                    // destination cc codes it applies to
  levels: ("bachelor" | "master" | "phd")[];
  eligible_bangladesh: boolean | null;    // true only if the source says Bangladeshi citizens can apply
  coverage: "full" | "partial" | "tuition_waiver" | "stipend" | "fee_waiver";
  amount_text: string | null;             // as the source states it, e.g. "Up to USD 10,000 per year"
  amount_usd_max: number | null;          // per year, only when the source gives a number
  automatic: boolean | null;              // considered automatically with the admission application
  deadline_text: string | null;
  url: string;                            // official page
  checked: string;
  notes: string | null;
}
```
Files: `national.json` (government and major external schemes), and per-batch files named by the
agent that owns them (e.g. `us-201-400.json`, `gb.json`). Only scholarships international students can
receive. No aggregator sites as sources.

### Merge
The build reads `data/destinations.json`, `data/universities/*.json`, `data/requirements/*.json`,
joins on `id`, converts money to USD with `usd_rate` for filtering, and always shows the local amount
too. `app_fee_intl` wins over the base-row fee when present.

## Ownership

- DESIGN+FRONTEND agent: `docs/DESIGN.md`, `src/**`, `public/**`, `astro.config.*`, `package.json`,
  `tsconfig.json`, `data/sample/**`. Until real data lands, build against `data/sample/` (same schema,
  fake rows named "Sample University A" etc.). Make the data path switchable so real data drops in.
- US agent: `scripts/data/us/**`, `data/universities/us.json`, `data/requirements/us.json`, `data/raw/`.
- ANGLO agent (gb, ca, au) + DESTINATIONS: `data/destinations.json`, `data/universities/{gb,ca,au}.json`,
  `data/requirements/{gb,ca,au}.json`, `scripts/data/notes-anglo.md`.
- ASIA-EU agent (my, de, jp, kr): `data/universities/{my,de,jp,kr}.json`,
  `data/requirements/{my,de,jp,kr}.json`, `scripts/data/notes-asia-eu.md`.
- US-ENGLISH agent: `data/requirements/us-extra.json`, `scripts/data/notes-us-extra.md`.
- QA/OSS agent (later): `README.md`, `LICENSE`, `CONTRIBUTING.md`, `DATA-LICENSE.md`, `tests/**`,
  `.github/**`, `scripts/validate-data.mjs`.

`data/raw/` is gitignored. Germany/Japan/Korea: many programs are taught in the local language; only
include English-taught programs and say so in `notes`. Germany public universities often charge no
tuition (Baden-Württemberg charges non-EU students): record the real figure.
