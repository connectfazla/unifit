# Correcting Unifit data

Start with the official university, government or dataset page. Check the degree, admission route, academic year, campus and international applicant category. Program requirements can differ from general admissions policy.

## Report a correction

[Open the data correction form](https://github.com/connectfazla/unifit/issues/new?template=data-correction.yml). Include the Unifit page, affected level, current value, proposed value, official URL and the day you checked it. Explain any restrictions. Issues are public, so keep application numbers, documents and personal details private.

## Submit a change

1. Find the university ID in `data/universities/<cc>.json`. Preserve existing IDs and slugs so that links and joins keep working. US IDs use IPEDS UNITID and UK IDs use UKPRN.
2. Locate the matching `id` and `level` in `data/requirements/<cc>*.json`. Check both US files before adding a record. Each university can have one bachelor’s record and one master’s record.
3. Edit the relevant JSON in English. Set `source_url` to the direct official HTTPS page and `checked` to the date you read it, in `YYYY-MM-DD` format. Use `notes` for program limits, exceptions, effective dates and additional links. Write in your own words.
4. For directory corrections, update `source` and `checked`. US directory values come from the [IPEDS importer](scripts/data/us/build.mjs). Fix import errors there and regenerate the directory so that the next update preserves the correction. For country guides, update the relevant links, `sources` and `checked` in `data/destinations.json`.
5. Run the commands below from the project root with Node.js 24 and npm. Review the affected page and filters in the preview. Explain the old and new values and cite the evidence in your pull request.

```sh
npm ci
npm run validate
npm run check
npm run build
node --test tests/build.mjs
npm run preview
```

## Correct a scholarship

Include the award name, destination, degree level, application round and official link in your report. For a pull request, search all of `data/scholarships/*.json` for the existing award. Edit it in place and keep its ID stable. Use [the scholarship contract](docs/BRIEF.md) when adding an award. Use `national.json` for national or external programmes and the appropriate batch file for university awards.

- Confirm international eligibility on the official university or government programme page. Set `url` to that HTTPS page and `checked` to the date you read it. Include additional official evidence in `notes`. Avoid scholarship directories.
- Use a unique `sch-<cc>-<kebab-name>` ID. List study destinations in `countries`. For a university award, set `university_id` to the directory ID. For other providers, leave it `null`.
- Keep the original currency, period and renewal conditions in `amount_text` and `notes`. Record `amount_usd_max` only for a stated annual maximum in USD. Include the intake year when a deadline is specific to one round. Label closed rounds.
- Set `eligible_bangladesh` to true only when the source confirms Bangladeshi citizenship qualifies. Check for residence, school location and nationality restrictions. Set `automatic` to true only when the admission application triggers consideration. Use `null` for unknown facts.
- Run the checks above. Review the scholarship page, destination guide and any linked university and search results.

## Recording values

- Use `null` when the official source does not establish a value. A recommendation, a typical admitted score or a placement cutoff does not establish an admission minimum.
- Enter overall IELTS, TOEFL iBT (0–120), Duolingo English Test or PTE Academic minimums. Record separately published TOEFL 1–6 requirements in the notes. Never infer one scale from the other.
- Record annual international tuition and application fees in local currency. Document annualization or program-specific examples. Enter zero only when the source confirms no charge. Keep conditional waivers in `app_fee_waiver_note`.
- Set `moi_accepted` to true only when the institution accepts a medium-of-instruction letter as evidence. Describe eligibility limits. Use `false` for explicit refusals.
- Keep admissions evidence separate from fictional test fixtures under `data/sample/`. Exclude raw downloads and personal information.

Validation checks structure and consistency. Reviewers still need to read the cited evidence. By contributing, you agree to license original code under [MIT](LICENSE) and original data contributions under [CC BY 4.0](DATA-LICENSE.md).
