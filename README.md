# Unifit

Unifit helps international students compare university English requirements and costs across eight countries. It is free, open source and built with applicants from Bangladesh and South Asia in mind.

Choose a bachelor’s or master’s degree, enter an IELTS, TOEFL iBT, Duolingo English Test or PTE Academic score, and set a yearly tuition limit in USD. Filter by country, zero application fee or acceptance of a medium-of-instruction letter. Each degree links to dated sources and notes about program-specific rules.

![Unifit home page with score and budget search and eight country guides](docs/img/final-home-1440.png)

## Coverage

The 17 December 2026 snapshot includes 666 degree records for 402 universities. The US directory contains 2,747 institutions. Only universities with at least one reviewed degree appear in search and have a university page.

| Destination | Searchable universities | Bachelor’s records | Master’s records |
| --- | ---: | ---: | ---: |
| United Kingdom | 31 | 30 | 26 |
| United States | 198 | 197 | 188 |
| Australia | 32 | 29 | 30 |
| Canada | 36 | 33 | 28 |
| Germany | 30 | 0 | 30 |
| Malaysia | 25 | 25 | 0 |
| Japan | 25 | 20 | 5 |
| South Korea | 25 | 15 | 10 |
| **Total** | **402** | **349** | **317** |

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

Serve the contents of `dist/` at the site root on a static host. Search fetches `/search.json` and filters in the browser. Score and budget appear in the page URL, so a shared link preserves the filters.

## How the data is built

1. [Country guides](data/destinations.json) cite official visa and work rules, study calendars and exchange rates. Destination order uses UNESCO UIS student mobility from Bangladesh for 2023, the most recent common year available for these eight countries in the November 2026 release.
2. The [US importer](scripts/data/us/build.mjs) combines public NCES IPEDS releases by UNITID. It uses reported out-of-state tuition as an estimate for international students. With `unzip` installed, run `node scripts/data/us/build.mjs` to regenerate the US directory and enrollment ranking. Add `--refresh` to download the pinned files again. Manual requirements stay separate.
3. Contributors curate the other [directories](data/universities) and all [requirements](data/requirements) from official sources. The build joins every requirements file, including `us.json` and `us-extra.json`, to the directory by ID. Each degree uses its international application fee when available, then the directory fee.
4. Local prices appear alongside USD estimates calculated with the guide’s dated Frankfurter rate. A budget covers annual tuition only. “Not verified yet” means the value is unknown. A filter that depends on that value excludes the degree. Only an explicit zero qualifies for the no-application-fee list.
5. `npm run validate` checks fields, types, score ranges, dates, links, IDs, slugs and degree joins. CI builds the site and checks the search JavaScript budget and generated results. People verify the facts against the cited pages. The validator does not visit external websites.

For collection methods and additional evidence, see the [US directory notes](scripts/data/us/NOTES.md), [additional US reviews](scripts/data/notes-us-extra.md), [UK, Canada, Australia and destination notes](scripts/data/notes-anglo.md) and [Asia and Germany notes](scripts/data/notes-asia-eu.md).

## Corrections and licenses

[Suggest a correction](https://github.com/connectfazla/unifit/issues/new?template=data-correction.yml) with the affected page, official source and date checked, or follow the [contribution guide](CONTRIBUTING.md) to submit a pull request.

Code is licensed under [MIT](LICENSE). Our original curated requirements and guide content are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). US federal IPEDS data are public domain. University material, national statistics, UNESCO UIS data and currency sources retain their [respective terms and attribution requirements](DATA-LICENSE.md).
