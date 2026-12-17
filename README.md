# Unifit

Unifit helps international students compare university English requirements and costs across eight countries. It is free, open source and built with applicants from Bangladesh and South Asia in mind.

Choose a bachelor’s or master’s degree, enter an IELTS, TOEFL iBT, Duolingo English Test or PTE Academic score, and set a yearly tuition limit in USD. Filter by country, zero application fee or acceptance of a medium-of-instruction letter. Each degree links to dated sources and notes about program-specific rules.

![Unifit home page with score and budget search and eight country guides](docs/img/final-home-1440.png)

## Scholarships

Browse `/scholarships/` for international funding at bachelor’s, master’s and PhD levels. Filter by destination, degree level, provider, coverage, confirmed eligibility for Bangladeshi citizens and automatic consideration. Copy the resulting URL to share a shortlist. A listing can describe a closed round. Always check the linked provider page for current dates, eligible courses and restrictions.

On `/search/`, “Has scholarships for international students” matches awards linked to the university and the displayed degree level. Select the badge to see the awards on the university page. Country guides also include national schemes. Scholarship amounts do not reduce the tuition used in the budget filter.

## Coverage

The 17 December 2026 snapshot includes 1,618 degree records for 1,031 universities. The US directory contains 2,747 institutions. Only universities with at least one reviewed degree appear in search and have a university page.

| Destination | Searchable universities | Bachelor’s records | Master’s records |
| --- | ---: | ---: | ---: |
| United Kingdom | 147 | 139 | 132 |
| United States | 531 | 501 | 420 |
| Australia | 41 | 38 | 38 |
| Canada | 100 | 93 | 45 |
| Germany | 80 | 0 | 80 |
| Malaysia | 25 | 25 | 0 |
| Japan | 56 | 32 | 24 |
| South Korea | 51 | 36 | 15 |
| **Total** | **1,031** | **864** | **754** |

Coverage varies by degree and program. A zero in this table means we have no reviewed records for that level. Read each program’s notes and confirm current requirements with the university before applying. The TOEFL filter uses the 0–120 scale. Where universities publish minimums for the 1–6 scale introduced in January 2026, the degree notes show them separately.

![Search results for a bachelor’s degree with IELTS 6 and yearly tuition up to USD 20,000](docs/img/final-search-1440.png)

[Mobile search](docs/img/final-search-390.png) · [Degree details on mobile](docs/img/final-de-390.png) · [UK study guide](docs/img/final-guide-1440.png)

## Run locally

Use Node.js 24 and npm. The repository includes the data for a static build.

```sh
git clone https://github.com/connectfazla/unifit.git
cd unifit
npm ci
npm run validate
npm run dev
```

Open the local URL printed by Astro. For production checks and a local preview, run the following commands.

```sh
npm run check
npm run build
node --test tests/build.mjs
npm run preview
```

The build test compares generated pages against the contributor JSON. If you use a local Neon database, run `DATABASE_URL='' npm run build` before this test to check the files independently of the database.

## Accounts and publishing

Use `npm run dev` for the full app. Follow the [Neon setup guide](docs/BACKEND.md) to configure the pooled database URL, enable email and password sign-in, allow your app’s origins in Neon Auth and create the first admin. The server forwards the HTTP-only session cookie to Neon for verification on each private request. This integration uses `NEON_AUTH_BASE_URL` without a local session cache.

Signed-in students can save universities and searches, set search preferences and track corrections in `/account/`. Editors manage catalog entries in `/admin/`. Admins also review reports, change user roles and request a rebuild using **Publish**. Vercel serves prerendered public pages and runs the Astro API. A configured production build stops if the catalog cannot be read.

Run `npx playwright install chromium` once and `npm run test:auth` to test the account and admin flows with mock authentication, disposable Postgres and a simulated deployment hook. Screenshots go to `.orchestrator/shots/`.

The static preview and standalone `dist/` hosting support public browsing. Search fetches `/search.json` and filters in the browser. Score and budget appear in the page URL, so a shared link preserves the filters.

## How the data is built

1. [Country guides](data/destinations.json) cite official visa and work rules, study calendars and exchange rates. Destination order uses UNESCO UIS student mobility from Bangladesh for 2023, the most recent common year available for these eight countries in the November 2026 release.
2. The [US importer](scripts/data/us/build.mjs) combines public NCES IPEDS releases by UNITID. It uses reported out-of-state tuition as an estimate for international students. With `unzip` installed, run `node scripts/data/us/build.mjs` to regenerate the US directory and enrollment ranking. Add `--refresh` to download the pinned files again. Manual requirements stay separate.
3. Contributors curate the other [directories](data/universities) and all [requirements](data/requirements) from official sources. The build joins every requirements file, including `us.json` and `us-extra.json`, to the directory by ID. Each degree uses its international application fee when available, then the directory fee.
4. Local prices appear alongside USD estimates calculated with the guide’s dated Frankfurter rate. A budget covers annual tuition only. “Not verified yet” means the value is unknown. A filter that depends on that value excludes the degree. Only an explicit zero qualifies for the no-application-fee list.
5. All [scholarship files](data/scholarships) are loaded at build time. [National and external awards](data/scholarships/national.json) cite official programme pages, including [Australia Awards](https://australiaawardssouthasiamongolia.org/scholarships/), [Chevening](https://www.chevening.org/scholarship/bangladesh/) and [Study in Japan](https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/). University awards cite admissions, financial aid or programme offices. The [US merit review](data/scholarships/us-top200.json) covers ranks 1–100 of the [IPEDS nonresident enrollment list](scripts/data/us/top200.json). Only verified opportunities are listed. Missing awards and unknown eligibility do not establish ineligibility.
6. `npm run validate` checks fields, types, score ranges, dates, links, IDs, slugs and degree joins. CI builds the site and checks the search JavaScript budget and generated results. People verify the facts against the cited pages. The validator does not visit external websites.

For collection methods and additional evidence, see the [US directory notes](scripts/data/us/NOTES.md), [additional US reviews](scripts/data/notes-us-extra.md), [UK, Canada, Australia and destination notes](scripts/data/notes-anglo.md) and [Asia and Germany notes](scripts/data/notes-asia-eu.md).

## Corrections and licenses

[Suggest a correction](https://github.com/connectfazla/unifit/issues/new?template=data-correction.yml) with the affected page, official source and date checked, or follow the [contribution guide](CONTRIBUTING.md) to submit a pull request.

Code is licensed under [MIT](LICENSE). Our original curated requirements and guide content are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). US federal IPEDS data are public domain. University material, national statistics, UNESCO UIS data and currency sources retain their [respective terms and attribution requirements](DATA-LICENSE.md).
