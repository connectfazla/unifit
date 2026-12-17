# United States

## Rebuilding the directory

Run `node scripts/data/us/build.mjs` with Node 20+ and the system `unzip`. The script locates the repo relative to itself. It caches NCES ZIPs in `data/raw/us/`, then replaces `data/universities/us.json` and `scripts/data/us/top200.json`. Use `--refresh` to redownload the pinned files. Requirements are manually reviewed and never overwritten by this script.

Release check on 2026-12-17 used the [IPEDS complete files](https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx) and [2024 survey index](https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx?year=2024&surveyNumber=-1). The latest year differs by survey. When updating pins, check the column names against the new dictionaries, then review both US requirements files against the new ranking. The base checked date records when the build read the data. The survey year determines the period the values describe.

| File | Interpretation |
| --- | --- |
| [HD2025](https://nces.ed.gov/ipeds/complete-data-files/HD2025.zip) | Include CYACTIVE, PSET4FLG, ICLEVEL and DEGGRANT all equal to 1. Require HDEGOFR1 of 30, 20, 11, 12, 13 or 14. Use UNITID for the join. Keep separate campuses and US territories. |
| [IC2025](https://nces.ed.gov/ipeds/complete-data-files/IC2025.zip) and [C2025_A](https://nces.ed.gov/ipeds/complete-data-files/C2025_A.zip) | Use offered levels 5, 7, 17, 18 and 19. For missing flags, consult positive first-major completions and retain the highest HD degree. The contract groups all doctoral categories under `phd`, including professional practice. This value alone cannot establish availability of a research PhD. |
| [COST1_2024](https://nces.ed.gov/ipeds/complete-data-files/COST1_2024.zip) | NCES moved the annual cost fields here. TUITION3 and TUITION7 are out-of-state undergraduate and graduate annual tuition in USD, excluding separate fees and living costs. APPLFEEU and APPLFEEG are general application fees. Use only reported items (R). Missing amounts stay null. The last [IC2023_AY](https://nces.ed.gov/ipeds/complete-data-files/IC2023_AY.zip) is downloaded for reference. Its older tuition is excluded from current rows. |
| [ADM2024](https://nces.ed.gov/ipeds/complete-data-files/ADM2024.zip) | Divide reported ADMSSN by positive reported APPLCN. This is the overall first-time undergraduate admission rate. Open admission or missing counts do not imply a 100% rate. |
| [EF2024A](https://nces.ed.gov/ipeds/complete-data-files/EF2024A.zip) | Take total fall headcount EFTOTLT and US nonresident headcount EFNRALT from the single EFALEVEL 1 row. Sort descending by EFNRALT and then ascending by UNITID. Missing EF rows remain in the directory and are excluded from ranking. |

The 2,747 eligible institutions include 2,675 with fall 2024 counts. The other 72 lack a matching enrollment row. Nonresident enrollment is an IPEDS reporting category. It can include distance learners and does not measure visa issuance or physical presence. Application fees and tuition in IPEDS can differ from current international charges. Scholarship URLs remain unverified.

## Admissions review

Checked official pages on 2026-12-17 for ranks 1–60. Firecrawl search and page retrieval returned authentication errors. I read the university sites directly and used Jina Reader for public university pages that failed to load directly. The records cite the original university URLs. No Apify runs or third-party admissions lists were used.

The 117 records cover 60 bachelor’s and 57 master’s policies. Broward College, Houston City College and Miami Dade College report no master’s offerings. Their international pages describe general academic admission or English placement. Upper-division degree prerequisites still apply. Additional official URLs in the notes support fees, deadlines and other details absent from a record’s main source.

- Scores use published overall thresholds. Recommended or competitive ranges, section-only requirements, optional tests and placement-only cutoffs are described in notes where useful. Null does not establish that a test is rejected, waived or unavailable.
- The numeric TOEFL field uses the 0–120 iBT scale. Many schools also publish a 1–6 scale for exams beginning in January 2026. Where only the revised scale was published, the numeric field stays null. Do not convert across scales by arithmetic. Check subsection rules, term restrictions and test dates before applying.
- MOI refers to acceptance of an institutional letter in place of a test. Some waivers are restricted to particular countries, accredited institutions or prior degrees. A general English-medium exemption alone does not establish letter acceptance. Conditional admission includes language pathways and provisional admission with extra English coursework.
- Some universities delegate admission to their schools. Records with a named school or program apply only there. For example, NYU's undergraduate no-fee policy here is specific to the Division of Applied Undergraduate Studies, and Columbia's undergraduate record is for nontraditional applicants to General Studies. Keep scope notes visible when showing fees or scores. Other divisions may differ.
- Intakes list terms documented for the cited route. Availability can change with the program and visa status. International fees are in USD, and some schools also charge separate credential or processing fees. Null international fees leave the general IPEDS amount as a historical fallback under the project merge rules.

## Validation

Rebuilt from fresh downloads and again from cache. Verified matching hashes on repeat builds. An independent CSV read checked the directory universe, reported tuition and application fees, acceptance ratios, enrollment counts and the 200-entry ordering. Parsed all three JSON outputs and checked exact keys, types, unique IDs and slugs, score bounds, date formats, URLs, joins, degree availability and coverage. Checked referenced pages for numeric values and explicit no-fee language. These checks cannot guarantee that a specific applicant qualifies for a waiver or a particular program.
