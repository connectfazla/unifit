# Unifit data licenses

## Our contributions

Copyright © 2026 Unifit contributors. We license our original work in `data/requirements/`, including the curated selection, arrangement and original notes, under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) (CC BY 4.0). This also covers our original directory and country guide text where we hold the rights. Third-party data and adaptations listed below retain their own terms. Facts in the public domain remain in the public domain.

You can share and adapt our contributions, including commercially. Credit Unifit contributors, link to the project and license, retain relevant source credits and indicate changes. For example, a derived dataset could carry the following credit.

> Adapted from [Unifit](https://github.com/connectfazla/unifit) by Unifit contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Filtered to bachelor’s degrees.

The [MIT license](LICENSE) applies to the software. The fictional records in `data/sample/` are test fixtures. No source organization endorses this project.

## Shared sources

- **University admissions, costs and scholarships.** Individual institutions and application services retain rights in their web pages, PDFs and other materials. Use the official URLs and check dates in the records and the linked collection notes. Our license grants no rights to third-party text, marks, logos or images.
- **Destination order.** Adapted from UNESCO Institute for Statistics (UIS), <https://download.uis.unesco.org/bdds/202611/OPRI.zip>, extracted 17 December 2026. We selected 2023 indicator 26524 for students from Bangladesh and ranked the eight host countries. The UIS-derived ranking (`popularity_rank_bd`) is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) under the [UIS terms](https://databrowser.uis.unesco.org/terms-and-conditions). Keep that attribution and apply share-alike to adaptations of this material.
- **Currency conversions.** [Frankfurter rates for 16 December 2026](https://api.frankfurter.dev/v1/2026-12-16?base=USD&symbols=GBP,CAD,AUD,MYR,EUR,JPY,KRW) were inverted to express USD per local unit and rounded to ten decimal places. See [Frankfurter](https://frankfurter.dev/) for reuse guidance and the [ECB copyright notice](https://www.ecb.europa.eu/services/using-our-site/disclaimer/html/index.en.html) for European Central Bank reference rates. Converted amounts are Unifit estimates.

## Government and directory sources

These references cover directory selection, reported statistics, student visas and work rules. Some helped identify institutions without being redistributed as datasets. Check each publisher’s terms and any exceptions on the cited material before reuse.

| Destination | Sources and reuse terms |
| --- | --- |
| United States | US Department of Education, National Center for Education Statistics, [IPEDS](https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx), 2024 and 2025 survey files. US federal public-use data are public domain. The same applies in the US to federal government works by USCIS, ICE and DHS under [17 USC §105](https://www.copyright.gov/title17/92chap1.html#105), subject to third-party exceptions. |
| United Kingdom | [GOV.UK](https://www.gov.uk/help/terms-conditions) uses the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) unless otherwise stated. Contains public sector information licensed under the Open Government Licence v3.0. Office for Students, UK Register of Learning Providers and HESA materials are subject to their published terms. |
| Canada | Immigration, Refugees and Citizenship Canada guidance and permit data follow [Government of Canada terms](https://www.canada.ca/en/transparency/terms.html). The [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada) applies where specified. Universities Canada retains its own rights in enrollment material. |
| Australia | Department of Education overseas student statistics follow the [department’s copyright terms](https://www.education.gov.au/copyright) and dataset notices. Study Australia and Austrade guidance follows the terms on the cited pages. |
| Germany | Federal Ministry of Justice legislation, BAMF guidance, DAAD, German Rectors’ Conference directories and uni-assist each have separate terms. [Section 5 of the Copyright Act](https://www.gesetze-im-internet.de/englisch_urhg/englisch_urhg.html#p0027) concerns official works. Check translations and other material separately. |
| Malaysia | [Immigration Department](https://www.imi.gov.my/) and [Education Malaysia Global Services](https://educationmalaysia.gov.my/) pages retain their respective government and publisher terms. |
| Japan | [Study in Japan](https://www.studyinjapan.go.jp/en/) guidance and program directories follow Japan Student Services Organization (JASSO) terms. |
| South Korea | [Study in Korea](https://www.studyinkorea.go.kr/) guidance and institution listings follow National Institute for International Education (NIIED) terms and any applicable public license shown on the material. |

Individual guide URLs are in [destinations.json](data/destinations.json). The [US importer notes](scripts/data/us/NOTES.md), [additional US reviews](scripts/data/notes-us-extra.md), [UK, Canada and Australia notes](scripts/data/notes-anglo.md) and [Asia and Germany notes](scripts/data/notes-asia-eu.md) give source details, years, selection methods and limitations.
