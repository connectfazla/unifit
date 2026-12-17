# Unifit SEO plan and build audit

Phase 1 · English only · 17 December 2026 · Production-data snapshot at 08:26 UTC

**Fix discovery before expanding the directory.** The audited build has 1,007 university pages. Only 386 were reachable from home through ordinary static links outside the finder. Publish full country directories first, then test focused lists for IELTS, tuition, scholarships and regions. Keep a single no-application-fee hub while almost all its results are in the US.

- [Keyword research](seo/keywords.csv) covers 142 distinct English queries. Of these, 27 map to 16 proposed URLs. Another 47 identify gaps where the data cannot substantiate the full query.
- [Coverage worksheet](seo/coverage.csv) tests 129 potential lists. **59 pass the numerical checks** for editorial review, 61 have fewer than eight distinct results and nine overlap too heavily. Start with the 16 backed by mapped queries. Review eligibility and source details before publishing.
- [Refresh the worksheet](seo/coverage.mjs) with `node docs/seo/coverage.mjs > /tmp/unifit-coverage.csv` from the repository root on Node 24+ using real data. Compare against the snapshot after each data merge. This read-only helper imports the same join as the site and produces no site routes.
- [Build audit and fixes](#build-audit-and-fixes) covers the frozen copy. Other contributors were editing the live checkout. All paths in the audit refer to that copy.

## Keyword research

On 17 December 2026, we sampled 96 [Google Autocomplete](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=bd&q=study%20in%20uk%20from) responses, 24 per market. Each request used `client=firefox`, `hl=en`, `gl=bd|in|pk|np` and the exact `q` in `autocomplete_seed`. The CSV retains relevant English suggestions and records their one-based positions in `ac_bd`, `ac_in`, `ac_pk` and `ac_np`. Blank positions mean absent in that sample or untested. Country settings are hints and some responses were identical. Positions indicate suggestion order only. They cannot measure popularity, organic rank or search volume.

The CSV contains 130 observed suggestions, four additional brief queries, seven editorial queries based on the dataset and one additional volume-provider term. One suggestion also has a volume estimate. A single treg call to Serpstat `getKeywordsInfo` for Google India (`g_in`, `region_queries_count`) cost USD 0.001. It returned **27,100 estimated monthly searches for “mext scholarship”** and **880 for “study in germany for indian students”**. The provider did not specify a reporting month. `monthly_volume_in` applies to India alone. Leave other volumes unknown. No Apify runs.

`audience` indicates likely applicant origin, while `destination` is the study country. Shared queries can serve all four markets. P1 (56) prioritizes direct comparisons, prominent origin queries and actionable funding. P2 (39) covers supporting questions and narrower comparisons. P3 (47) flags evidence gaps. Priorities reflect intent, audience relevance and available data. For `guide`, `hub` and `profile`, improve the existing URL. For `candidate`, evaluate the proposed URL below. For `gap`, the target is the nearest parent or reference only. Do not promise an answer or create a page solely from the query.

| Evidence | Editorial action |
| --- | --- |
| “study in uk from bangladesh” came first for the BD seed. The related cost query came second. | Lead the UK guide with tuition, funds, intake dates and official visa steps. Distinguish typical ranges from verified university prices. |
| “study in germany from india” came first for IN. “study in germany from pakistan” came first for PK. | Use one Germany guide. Explain language of instruction, non-EU charges and the master's-only scope of the current records. Cite official country-specific rules before adding an origin section. |
| “study in australia from nepal” and its requirements variant came first and second for NP. | Cover admissions evidence and the visa source together on the Australian guide. Keep individual minimums on profiles. |
| US IELTS 6 and US no-fee queries appeared first for their respective seeds across all four market settings. | Test the IELTS 6.0 shortlist and improve fee verification on the existing hub. Preserve filters for other combinations. |
| MEXT has the strongest measured demand of the two India terms. | Surface the existing `#sch-jp-mext` card with the [official application routes](https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/). Its deadline and Bangladeshi eligibility are unknown. Soka's designated-country grant separately confirms Bangladesh. Never transfer one award's eligibility to another. |

## Which pages to build

The table counts distinct institutions at or below each overall score, then institutions with annual tuition at most USD 10,000, strict zero-fee institutions and grouped awards with HTTPS sources. Counts precede editorial checks and overlap exclusions. The worksheet also includes matching degree or award record totals and each populated region.

| Destination | IELTS 5.5 | 6.0 | 6.5 | 7.0 | Tuition | Zero fee | Awards |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| US | 66 | 235 | 408 | 446 | 66 | 22 | 223 |
| UK | 1 | 72 | 98 | 99 | 0 | 0 | 117 |
| Canada | 1 | 5 | 63 | 63 | 2 | 0 | 49 |
| Australia | 0 | 15 | 35 | 35 | 0 | 1 | 1 |
| Malaysia | 10 | 15 | 18 | 18 | 9 | 0 | 1 |
| Germany | 15 | 27 | 55 | 66 | 69 | 0 | 25 |
| Japan | 1 | 14 | 16 | 16 | 23 | 0 | 35 |
| South Korea | 30 | 36 | 43 | 43 | 4 | 0 | 74 |

**First review queue** in order of student need and evidence depth, using the URL mapping below.

1. Of 19 score candidates, review US 5.5, 6.0 and 6.5, UK and Australia 6.0, Germany 5.5 and 6.0, and South Korea 5.5. For example, `/ielts/6-0/united-states/` matches 306 degree records across 235 universities. Show the exact minimum on each result.
2. Of four budget candidates, prioritize Germany and the US. `/cheap-universities/germany/` has 69 preliminary matches, all master's records. Hold `/cheap-universities/united-kingdom/` with zero qualifying results. This says nothing about unreviewed UK fees.
3. Of six award candidates, review the UK, US, Japan and Germany first. `/scholarships/germany/` has 25 grouped candidates even after excluding an invalid source. Preserve a broad hub for multi-country comparison and individual named awards.
4. Of 30 region candidates, start with `/universities/us/texas/` (40) and `/universities/ca/ontario/` (23). Require region-specific comparisons. Leave the other 28 in the country directory until distinct demand and content are established.

**Hold back** `/no-application-fee/canada/` (zero) and the US subset (22 of 23 qualifying schools globally, 95.7% overlap). The single Canada IELTS 5.5 result is the HEC Montréal MSc in Data Science and Business Analytics. Link to that degree instead of publishing a national list. Japan's 6.5 result set overlaps its 6.0 set by 87.5%. Keep the latter as the dedicated page and let users search with 6.5.

## Publication rules

Use the production join in `src/lib/data.ts` and validate inputs first. Generate one typed route manifest at build time. Store the canonical path, parent, family, qualifying IDs and degree anchors, visible facts, evidence dates, index decision, exclusion reason and image key. Share it with Astro static paths, navigation, structured data, the image builder and sitemaps. Fail production on samples, duplicate IDs or slugs, missing guides, unparseable countries or a missing production origin. Generate the site from a single frozen input set.

**Use N = 8 distinct results per proposed list.** Eight gives applicants alternatives even after they narrow by degree and leaves room for a useful side-by-side comparison. This is an editorial threshold. Count each institution once even when both levels match. Count awards separately from institutions. Require both data depth and a useful answer.

1. University profiles need at least one sourced, dated requirement joined by ID. To enter the index or count in a list, require a published test score, fee or annual tuition on a reviewed level. Keep other profiles available to users with `noindex` pending editorial review of substantive program notes. A confirmed zero counts. Never treat a missing value as zero or an implicit exemption. Standalone profiles, country guides, home and About answer individual questions and are outside the list minimum.
2. Apply every predicate to the **same degree**. Show only matching levels, group them by university, and link directly to `#bachelor` or `#master`. Keep the official source, date checked, local currency, dated USD estimate, program scope, exceptions and required subscores next to the relevant claim. Exclude unsupported, obsolete or contradictory claims and recompute N. Do not infer campus-wide eligibility from one course. Verify English-taught scope in Germany, Japan and South Korea.
3. For lists with the same intent compute Jaccard overlap, the size of the intersection of distinct IDs divided by the size of the union. At **85% or higher**, keep one owner. Compare IELTS bands from low to high against the last retained band, regional lists against their country directory, and fee and award subsets against their respective hubs. Keep the narrower supported score promise or the existing hub. Provide other choices through the finder. Suppress identical lists across aliases. Manually check other near-duplicates, including cross-family lists with little unique information.
4. Before release, require a real query cluster, a short answer explaining the selection, a comparison specific to the results (such as level split and tuition range with a known-price denominator), a sourced local exception and a useful next step. Render result links and key facts in HTML. No templated country-name swaps, empty or single-result lists, annual clones, city permutations, origin permutations, or combinations of test × fee × level × budget. Review counts are upper bounds. A candidate without evidence or distinct value stays in search.
5. Suppress rejected routes in `getStaticPaths`, links, schema and XML. Fail a release on an unexpectedly empty feed before retiring good pages. If coverage genuinely falls below N, withdraw the list and return 404 or 410. Use 301 only for a permanent equivalent replacement. Preserve working profiles and the relevant guide. Do not redirect unmatched lists to the homepage.

### Page families and ranking

Keep existing URLs. For new destination lists use the fixed map `us → united-states`, `gb → united-kingdom`, `ca → canada`, `au → australia`, `my → malaysia`, `de → germany`, `jp → japan`, `kr → south-korea`. Use lower-case ISO codes on existing guides, profiles and the region route. Region paths use an explicit country-specific mapping such as US `TX → texas` and CA `Ontario → ontario`. Validate codes and collisions. Never derive a region from the city or publish the string “null”.

| Route | Selection and content |
| --- | --- |
| `/`, `/about/`, `/country/[cc]/` | Finder and destination discovery, sourcing and corrections, then one guide per destination. Show visa, work, proof of funds, intakes, tuition, degree coverage, sources and a crawlable university directory. Add origin-specific guidance only where officially supported. |
| `/university/[cc]/[slug]/` | One page per qualified institution with separate degree sections, scholarships, sources and visible caveats. Keep the directory ID stable through renames and redirect the previous slug. |
| `/ielts/[band]/[destination]/` | Allow 5-5, 6-0, 6-5 and 7-0 only. Use `r.ielts != null && r.ielts <= score`, matching search. Show exact-band degrees first, then lower minimums, then name. Flag section rules, pathway-only scores and recommendations. Exclude recommendations or conditional-only values from direct-entry counts. An overall score never guarantees admission. |
| `/no-application-fee/`, `/no-application-fee/[destination]/` | Keep the shared fee precedence `app_fee_intl ?? levelFee`. For the international shortlist require explicit `app_fee_intl === 0` with no waiver note, followed by a scope check. Show fallback zeros and waivers separately with their conditions, outside N. Disclose portal costs, processing charges, program restrictions and tuition. Sort by destination then name. |
| `/cheap-universities/[destination]/` | Define low tuition as **at most USD 10,000 per year**, a fixed comparison budget. Avoid national ranking claims. Use non-null `r.usd` at cents precision, sorted low to high. Show the true local figure and conversion date. Label US out-of-state estimates, semester contributions and other excluded expenses. Confirm the period, degree and non-EU status before counting zeros. Do not claim free study. |
| `/scholarships/`, `/scholarships/[destination]/` | Use `countries.includes(cc)`, dated official URLs and the actual award levels, including PhD where provided. Group by school ID and normalized award name, or by name and official URL for external schemes. Preserve level-specific amounts and conditions. Review collisions and variants manually. List national schemes first, then school and award name. Show deadlines verbatim, label closed cycles, omit stale opportunities from active counts and link official calls. Count only confirmed `eligible_bangladesh === true` for Bangladesh eligibility. Unknown stays unknown for every nationality. |
| `/universities/[cc]/[region]/` | Filter eligible schools by normalized non-empty region. Group by city and show degree coverage, available prices, minimums and verified school links. Keep complete country coverage on the guide even where no state page qualifies. |

Use name and stable ID as final sort keys. For alternate tests and MOI, start with guide sections and prefilled search links. Match `moi_accepted === true` only with published conditions. Keep the TOEFL 0–120 filter separate from the newer 1–6 scale. Do not convert between scales or infer “no IELTS required” from missing scores.

## Technical specification

### Canonical URLs and access

Set Astro `site` from a validated production HTTPS origin and `trailingSlash: 'always'` for HTML. Build absolute canonical URLs with `new URL(path, Astro.site)`. One self-canonical per indexable page, matching redirects, navigation, XML, JSON-LD and `og:url`. Normalize host, HTTP, slashless and `/index.html` variants with a single 301 or 308. Redirect only known aliases such as an old slug or `/ielts/6/us/` to the approved equivalent. Never publish both. Strip tracking parameters and fragments from canonicals. Keep degree and award fragments for navigation. Use `lang="en"` and no hreflang or locale copies.

| Request | Response and discovery |
| --- | --- |
| Clean public route meeting its gate | 200, indexable, self-canonical, included in navigation and sitemap. Ignore tracking-only parameters in canonical construction. |
| `/search/` with or without parameters | Use static `noindex,follow` on the whole interactive finder, including `?country=us&test=ielts&score=6`, because the HTML shell is shared. Omit canonical and XML. Preserve shared filter URLs. |
| Clean `/scholarships/` and its filter queries | Keep the clean hub indexable. Prefer hash state for filters on a static host. Migrate legacy filter queries via a host redirect to equivalent hash state. If retaining queries, set `X-Robots-Tag: noindex, follow` for functional parameters at the host and omit the canonical there via response rewriting. Leave tracking-only requests canonical to the clean hub. A static Astro build cannot inspect incoming queries. |
| `/search.json`, previews and sample builds | Set `X-Robots-Tag: noindex` on JSON. Protect preview deployments, mark all preview and demo HTML noindex and emit no production sitemaps there. |
| Future `/account/`, `/admin/`, `/auth/`, `/login/`, `/signup/`, `/reset-password/` and descendants | Authenticate private content, return 401/403 as appropriate and set noindex on all responses including public login and callbacks. No private data in static HTML, cards, schema or XML. |
| Missing, withdrawn, invalid and error routes | Serve actual 404/410 with noindex and no canonical. Never serve the fallback HTML with status 200. |

Keep excluded public URLs accessible to crawlers so they can see noindex. Avoid linking arbitrary query combinations. Do not use robots.txt to protect private data. On a static host without response rules, migrate scholarship filters to fragments and link exclusively to the clean hub, with a clean canonical on legacy copies pending redirect support.

### Search snippets

Append ` | Unifit` once. Aim for about 55–65 title characters and 120–160 description characters as editorial checks. Preserve proper names, shorten suffixes first and disambiguate duplicate school names with location. Compose full sentences from visible, known values. Drop unavailable clauses, avoid hard-coded years and repeated placeholders, and pluralize counts. Here `{place}` includes any article, `{n}` counts distinct results and `{level}` describes actual coverage.

| Page | Title before suffix | Description pattern |
| --- | --- | --- |
| Home | Find universities abroad by score and budget | Compare IELTS, TOEFL, Duolingo and PTE requirements, annual tuition and application fees across {countries} study destinations. |
| About | How Unifit checks university data | See how we check admissions sources, convert tuition to USD, handle missing fees and review corrections from students. |
| Country | Study in {place} – costs, visas and universities | Explore {n} universities in {place}. Check {visa}, intake dates, work rules and tuition for {level} study against official sources. |
| Profile | {school}, {location} – English requirements and fees | Compare {school} admissions for {level}. {level} IELTS minimum is {score}. The application fee is {localFee}. Check program conditions. |
| IELTS | Universities in {place} for IELTS {score} | Compare {n} universities with a listed IELTS minimum of {score} or lower. Check degree-specific scores, section rules and tuition. |
| Fee hub or country | Universities with no application fee{ in place} | Compare {n} universities listing zero application fees for international applicants{ in place}. Check degree and portal restrictions. |
| Tuition | Universities in {place} at USD 10,000 a year or less | Compare {n} universities by annual tuition for {level} study. See local prices, USD estimates and costs outside tuition. |
| Awards hub or country | Scholarships{ in place} for international students | Explore {n} scholarships by level, funding and provider. Check eligibility, published deadlines and official application links. |
| Region | Universities in {region}, {country} | Compare {n} universities in {region} by city, degree, English test requirements and published annual tuition. |
| Finder | Find universities by English score and budget | Filter by destination, degree, test score, annual tuition, fee and scholarships. |
| 404 | Page not found | Browse country guides or return to the university finder. |
| Future account, admin or auth | {specific task} | Use a generic task description without identity, token or query data. |

Use shorter, degree-specific variants where coverage is narrow. A profile with no IELTS value can lead with another verified test or cost. For example, “HEC Montréal lists IELTS 5.5 for its MSc in Data Science and Business Analytics. Check the English profile and other test options.” Do not promote that fact to all Canadian master's programs.

### Structured data

Emit a static JSON-LD `@graph` in the shared head, generated from the same visible records as the HTML. Use `https://schema.org`, stable absolute IDs and safe JSON serialization escaping `<` as `\u003c`. Omit unknown fields, invented ratings, guessed dates and unverified amounts.

- On home define `Organization` at `{origin}/#organization` with name, URL and a crawlable logo, and `WebSite` at `{origin}/#website` with name, URL, `inLanguage: en` and publisher pointing to the organization. Reference these IDs on other pages.
- Add a real `SearchAction` using the existing IELTS input. This optional semantic annotation does not restore [Google's retired search box](https://developers.google.com/search/blog/2024/10/sitelinks-search-box). Test the substituted URL with 6.0. Do not advertise a text search parameter the app ignores.

```json
{
  "@type": "WebSite",
  "@id": "{origin}/#website",
  "url": "{origin}/",
  "name": "Unifit",
  "inLanguage": "en",
  "publisher": { "@id": "{origin}/#organization" },
  "potentialAction": {
    "@type": "SearchAction",
    "name": "Find universities by overall IELTS score",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "{origin}/search/?test=ielts&score={score}"
    },
    "query-input": "required name=score"
  }
}
```

Replace only `{origin}` at build time. Keep the action variable literal. For machine clients requiring a conventional text query, defer that variant until a working name search exists.

- Each indexable inner page has a visible breadcrumb trail and matching `BreadcrumbList` of one-based `ListItem` objects with `name`, `position` and absolute canonical `item`. Use Home → country → school or topic, Home → funding or fee hub → country subset, and Home → About. Never invent a missing directory parent.
- Profiles use `WebPage.mainEntity` pointing to a `CollegeOrUniversity` with `@id` equal to the canonical plus `#institution`, official name, official website if known, and `PostalAddress` with known locality, region and ISO country. Keep the Unifit profile as `mainEntityOfPage`. Do not present Unifit as the university or grant provider.
- Use `CollectionPage.mainEntity` with an `ItemList` for lists. Emit one `ListItem` per distinct displayed result with one-based position and its URL or typed item, in visible order. For schools reference the profile and institution IDs. For awards reference a stable award anchor and official source. Reflect exactly the rendered list and count. Do not mark up hidden filter permutations or unseen batches.
- The [Scholarship type URL](https://schema.org/Scholarship) returned 404. Use [Grant](https://schema.org/Grant) for awards and [MonetaryGrant](https://schema.org/MonetaryGrant) for financial grants. Include `name`, official `url`, accurate `description` and a verified `funder` when identified. Use `amount` with `MonetaryAmount` only for an unambiguous numeric award and currency. Keep caps, stipends, tuition waivers and conditional periods in text when needed. A provider category is insufficient to name a funder.
- No FAQ markup on current pages. Use `FAQPage` only for genuine, visible editorial questions and answers, each a `Question` with `name` and one `acceptedAnswer` of type `Answer` with matching `text`. Mark up repeated answers once. [Google retired FAQ rich results](https://developers.google.com/search/updates#removing-faq-rich-result). Check validity with [Schema Markup Validator](https://validator.schema.org/) and supported features with [Rich Results Test](https://search.google.com/test/rich-results).

### Discovery and sharing

Serve `/sitemap-index.xml` with absolute `<sitemap><loc>` entries for nonempty type files at the site root. Use `/sitemap-core.xml` (home, About and global hubs), `/sitemap-countries.xml`, `/sitemap-universities-{cc}-001.xml`, `/sitemap-ielts-001.xml`, `/sitemap-fees-001.xml`, `/sitemap-tuition-001.xml`, `/sitemap-scholarships-001.xml` and `/sitemap-regions-001.xml`. Sort deterministically, split before 50,000 URLs or 50 MB uncompressed, and honor the same limits for the index. Use UTF-8, escaped absolute URLs and the [sitemaps.org namespace](https://www.sitemaps.org/protocol.html). Include every indexable canonical 200 exactly once. Exclude filters, aliases, fragments, JSON, errors, images, private and noindex pages. Omit `lastmod` unless a content change is known. Persist a meaningful content hash with its change date, including membership changes, instead of assigning the build time to every page.

Generate `/robots.txt` using the same production origin. Replace the token before deployment.

```text
User-agent: *
Allow: /
Sitemap: {origin}/sitemap-index.xml
```

Build one static 1200 × 630 PNG per indexable URL at `/og/{pathHash}-{contentHash}.png`. Render from local fonts, the Unifit mark, page title, place and one verified distinguishing fact. Escape all text, wrap long school names, keep a 64 px safe area and cache identical inputs. Check actual files and dimensions after build. Emit `og:type=website`, `og:site_name`, title, description, canonical URL, absolute image URL, width, height, MIME type and descriptive image alt. Set `twitter:card=summary_large_image`, title, description, image and alt. Keep the PNG out of the page's initial download. A generic card suffices for the finder. Never put a user's score, budget or identity on a public share card.

**HTML linking map**

- Home → all eight country guides, fee hub, scholarship hub, About and the finder. Use descriptive anchors for prominent score and tuition lists.
- Country → full A–Z list of qualifying school links, approved score, fee, tuition, award and region lists, relevant official references, and a secondary prefilled finder action. Keep the featured eight if useful. Place compact links for all remaining institutions in the initial HTML.
- Lists → country and hub where applicable, every listed profile or award and a small number of relevant siblings. Offer the next supported IELTS band with its real count. Avoid a sitewide grid of filter permutations.
- School → country, supported region, matching score and fee lists, award destination and official sources. Award → official provider, country and university only if a real profile exists. Keep stable award IDs across sort orders. Make a deep-linked award visible before scrolling, including items past the first batch.
- Keep each indexable profile reachable within three normal HTML links from home. A JS button, form submission, `noscript` fallback or sitemap alone cannot meet this test. For large lists, use compact HTML rows or crawlable numbered pages with distinct titles, self-canonicals, visible previous/next links and at least eight results per page by merging a small tail. Page one owns the unsuffixed URL. Never canonicalize later pages to page one.

### Performance and release checks

Use [Core Web Vitals](https://web.dev/articles/vitals) at the 75th percentile for mobile and desktop separately over 28 days. Target LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.10. Check field data by template when available. For lab regression checks use a cold cache, throttled mobile CPU and network, and the median of three runs on home, finder, largest list, country and long profile. Exercise filter changes and Show more. Target total blocking time ≤ 200 ms as a lab diagnostic. A local build cannot establish field performance.

| Proposed build check | Budget |
| --- | --- |
| Finder executable JS, including transitive imports and inline code | <100,000 bytes raw per the brief |
| Other route executable JS | ≤30 KB raw |
| Initial CSS and fonts | ≤25 KB gzip CSS and ≤90 KB WOFF2 combined |
| LCP image | ≤200 KB mobile and ≤350 KB desktop, intrinsic dimensions and responsive sources |
| Initial HTML and search payload | ≤100 KB gzip HTML per route and ≤100 KB gzip for initial search data |
| Large lists | Aim for <1,500 initial DOM elements. Render compact rows and hydrate only interactive controls. |

Reserve result and media space, avoid unnecessary font preloads, enable Brotli or gzip on HTML, JSON and text assets and cache fingerprinted assets immutably. Defer nonessential data. If search outgrows its budget, deduplicate source and exchange data or split by country with a small manifest. Keep unfiltered discovery functional.

Before launch, run validation, build and tests on one input snapshot. Parse every HTML page and XML file. Assert unique metadata, self-canonical parity, no demo leakage, valid graph IDs, positive distinct counts, working anchors, real OG files, no orphaned indexable pages and equality between sitemap URLs and the indexable manifest. On the deployed host verify headers, representative redirects, genuine missing routes, filter handling and compression. Submit the index in Search Console once the production property is available. Inspect example URLs per family. After 28 days check impressions, clicks, unintended canonical choices and competing URLs for the same cluster by searcher country. Prioritize source gaps before expanding the route allowlist.

## Build audit and fixes

**Snapshot.** Copied the working tree inputs and installed dependencies outside the repository at 08:26 UTC on 17 December 2026 (base `e94d2fa` plus concurrent edits). Built the copy with Node 26.12.1, Astro 6.4.8 and `UNIFIT_DATA=real npm run build`. Both tests in `node --test tests/build.mjs` passed. `npm run validate` failed one data check listed below. CI uses Node 24. The shared `dist/`, code and data were left untouched.

The copy contained 3,223 directory institutions, 1,581 degree requirements for 1,007 schools and 535 scholarship records. The build emitted 1,021 HTML documents including eight guides, 1,007 profiles, home, About, finder, two hubs and the 404. All 1,021 had English language markup, a viewport, title, description and one H1. A static HTML parse found no broken local page or fragment targets in ordinary links. HTTP status codes, production headers, Search Console and field vitals were outside this local audit.

| Priority | Observed in the build | Exact Phase 2 fix |
| --- | --- | --- |
| P0 | `data/scholarships/de.json[20]` failed the HTTPS check at line 457. The page still built. | The data owner should verify and use [the HTTPS Bochum source](https://international.ruhr-uni-bochum.de/en/scholarship-international-students) for `sch-de-ruhr-university-bochum-international-office-scholarship`. Its HTTPS HEAD request returned 200. Keep `scripts/validate-data.mjs` strict. Exclude the record until corrected. |
| P0 | Only 386 of 1,007 profiles had a static path from home outside search. The other 621 rely on other discovery mechanisms. | In `src/pages/country/[cc].astro` replace the eight-link ceiling at `c.universities.slice(0, 8)` with a featured block plus a complete HTML directory. Retain a secondary finder link. In `src/components/AwardSection.astro` link to eligible country scholarship pages instead of only a query. |
| P0 | Zero canonical tags and zero robots meta tags on the real build. Finder and error HTML have the same index defaults as public profiles. | In `astro.config.mjs` set the production origin and slash policy. Add canonical and robots props to `src/components/Layout.astro`, preserving demo protection. Set noindex in `src/pages/search.astro` and `src/pages/404.astro`. In `src/lib/filters.ts` and `src/pages/scholarships.astro` isolate filter state. Configure host headers for `src/pages/search.json.ts`, redirects and 404 status. No account, admin or auth routes were present. |
| P0 | No sitemap XML, sitemap index or robots file in the output. | Add `src/lib/seo.ts` for the shared manifest and absolute URL resolver, `src/pages/sitemap-index.xml.ts`, `src/pages/sitemap-[type].xml.ts` with enumerated nonempty types, and `src/pages/robots.txt.ts`. Ensure generated paths include the proper XML or text extension. |
| P1 | 97 profiles had no numeric English score, tuition or application fee on any degree. The remaining 910 met the basic comparison gate. | Use `src/lib/data.ts` joined values in the manifest. In `src/pages/university/[cc]/[slug].astro` keep useful notes visible and flag sparse profiles for review before indexing. Do not generate pages for the remaining base directory. |
| P1 | 13 pages shared the default description. 654 descriptions contained “Not verified yet”. 523 descriptions exceeded 160 characters and 500 titles exceeded 65. The Canadian and US St. Thomas University profiles shared the same title. | Give `src/pages/index.astro`, `about.astro`, `country/[cc].astro`, `no-application-fee.astro`, `search.astro` and `404.astro` explicit descriptions. In `src/pages/university/[cc]/[slug].astro` replace the repeated per-degree concatenation with the known-fact template and location disambiguation. Keep missing-value explanations in the body. |
| P1 | The fee hub listed 40 degrees at 32 schools. Four degree rows used fallback zeros and six had waiver notes, including Austin Community College District's temporary waiver. | Share an explicit fee classification between `src/lib/data.ts`, `src/lib/search.ts`, `src/pages/no-application-fee.astro` and `src/components/Result.astro`. Separate 30 preliminarily qualifying degrees at 23 schools from unverified international fees and waivers. Show conditions and update `src/pages/about.astro`. Cover these cases in `tests/build.mjs`. |
| P1 | Zero JSON-LD blocks, OG or Twitter metadata and no per-page image assets. | Add graph and share metadata to `src/components/Layout.astro` with values from `src/lib/seo.ts`. Add visible `src/components/Breadcrumbs.astro` to inner pages. Generate PNGs through a prerendered `src/pages/og/[key].png.ts` route, declare renderer dependencies in `package.json` and update the lockfile. |
| P1 | The full scholarship hub contains 535 cards and 12,349 HTML start tags. Filtering hides all but a batch of 20. The raw file was 1,122,228 bytes, 77,245 locally gzipped. | In `src/pages/scholarships.astro` and `src/components/Award.astro` group related levels, provide static country links and compact the initial markup. Keep full results crawlable and ensure fragment navigation reveals the target. Use `src/lib/filters.ts` to preserve filters without suppressing an addressed award. |
| P1 | `public/campus.webp` is a single 383,548-byte hero served to every device. | In `src/pages/index.astro` replace the single source with responsive WebP or AVIF variants. Preserve dimensions and high fetch priority. In `src/components/Layout.astro` retain only preloads used above the fold. |
| P2 | No filtered static families exist beyond the hubs. | Generate only approved paths from the manifest via `src/pages/ielts/[band]/[destination].astro`, `src/pages/cheap-universities/[destination].astro`, `src/pages/scholarships/[destination].astro` and `src/pages/universities/[cc]/[region].astro`. Defer `src/pages/no-application-fee/[destination].astro` until a country qualifies. Reuse sourced rows and link back to the guides. |
| P2 | The finder entry script was 2,996 bytes plus a 1,062-byte imported module. The existing JS test reads direct script tags only. Search data was 1,189,845 bytes raw or 83,860 locally gzipped. CSS was 4,099 gzip bytes and home fonts totaled 80,092 raw bytes. | In `tests/build.mjs` include transitive chunks and separate executable code from JSON-LD. Add manifest, graph, link, image and sitemap checks there or run a new `tests/seo.mjs` in `.github/workflows/ci.yml`. Monitor payload growth in `src/pages/search.json.ts` and `src/lib/search.ts`. |

**How to reproduce the link test.** Parse all `dist/**/*.html` with an HTML parser. Map `index.html` to its directory URL. Resolve local anchors relative to the containing document, check fragment IDs and ignore inert templates and noscript content. Starting at home, traverse ordinary anchor paths to a fixed point, excluding query links and `/search/`. Count distinct reachable `/university/` paths. This measures independent HTML discovery. It includes scholarship cards present in the source even if later hidden by JavaScript. It does not predict which URLs a search engine has indexed.

**Release dependencies.** The production origin and hosting configuration were absent from the audited Astro config. Confirm the host's query redirect and response-header support before choosing the scholarship filter strategy. Rerun the worksheet and audit after concurrent data changes. No application changes, deployment or indexing requests are part of Phase 1.
