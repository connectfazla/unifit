# Destinations and university data for the UK, Canada and Australia

All sources were checked on 2026-12-17. Fees are in the institution’s local currency. Each university has at least one degree-level record. The counts below give the number of populated fields.

| Country | Universities | Bachelor’s | Master’s | Annual tuition figures | Application fees | Scholarship links |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| United Kingdom | 31 | 30 | 26 | 26 | 2 | 14 |
| Canada | 36 | 33 | 28 | 13 | 14 | 16 |
| Australia | 32 | 29 | 30 | 23 | 10 | 20 |

## Ranking and exchange rates

[UNESCO Institute for Statistics bulk data](https://databrowser.uis.unesco.org/resources/bulk) published the [November 2026 OPRI release](https://download.uis.unesco.org/bdds/202611/OPRI.zip). Indicator 26524 counts internationally mobile students from Bangladesh, both sexes, by host country. The ranking compares only the eight destinations in this project. 2023 is the latest year with a value for every one of them. The 2024 series lacks the US and 2025 has only Malaysia in this subset. Sorting the 2023 values in descending order gives the following results.

| Rank | Host | Students |
| ---: | --- | ---: |
| 1 | United Kingdom | 14,748 |
| 2 | United States | 13,300 |
| 3 | Australia | 10,184 |
| 4 | Canada | 7,320 |
| 5 | Germany | 6,369 |
| 6 | Malaysia | 5,931 |
| 7 | Japan | 2,394 |
| 8 | South Korea | 1,571 |

The US value is rounded from 13,299.64116 for display. These are students abroad in a given year. Visa issuances and new admissions measure different things.

[Frankfurter, 16 December 2026](https://api.frankfurter.dev/v1/2026-12-16?base=USD&symbols=GBP,CAD,AUD,MYR,EUR,JPY,KRW) returns local currency units per US dollar. The conversion factor for each destination is the reciprocal, rounded to ten decimal places. USD is 1 by definition. All eight rows share the same rate date and source.

## Destination guidance

Each destination lists the government pages used for entry, finances, student employment and post-study options. Visa rules may depend on nationality, sponsor, program, study load and the date of application. The Graduate Pass eligibility list for Malaysia excludes Bangladesh at the time of review. The German entry describes the Section 16b study residence permit. The UK Graduate visa duration changes for applications on 1 January 2027. No comparable national tuition ranges were verified, so both levels remain null.

Intakes are examples from the calendars and course pages in each source list. A university may offer different start dates by campus and program. The South Korean example uses Sungkyunkwan University’s 2027 calendar.

## How institutions were selected

The three lists prioritise universities with large international cohorts and accessible official English-language admissions guidance. They are curated selections. The available provider statistics differ in definition and year, so the file order does not represent a precise national ranking. International headcounts and acceptance rates remain null.

- **United Kingdom.** [HESA Table 28](https://www.hesa.ac.uk/data-and-analysis/students/table-28) defines the provider comparison by non-UK permanent address. The full zipped extract was inaccessible here. For England, I used the [Office for Students dashboard](https://www.officeforstudents.org.uk/data-and-analysis/size-and-shape-of-provision-data-dashboard/get-the-data/) and its [provider data](https://www.officeforstudents.org.uk/media/12jfir2g/size_shape_provision_by_lead_provider_all_2026_2.zip). In the size and shape CSV, I selected 2024/25, all students, domicile, and combined the EU and other international counts across undergraduate and postgraduate modes. Suppressed values were omitted. These sums helped select providers. They were not published as exact counts. I checked England’s UKPRNs against the [OfS register](https://register-api.officeforstudents.org.uk/api/Download/) and Glasgow, Cardiff and Strathclyde against the [UK Register of Learning Providers](https://ukrlp.education.gov.uk/search). The three outside England are editorial inclusions. Coventry’s Bangladesh recruitment pause is recorded on both degree levels.
- **Canada.** [IRCC’s response to Q-2134, Annex A](https://www.canada.ca/en/immigration-refugees-citizenship/corporate/transparency/committees/ollo-november-4-2024/order-paper-question-q2134.html) lists valid study permits on 30 November 2023 by the applicant’s intended designated learning institution. It provides a selection proxy because permit holders can change institution. The sample focuses on universities with English-taught programs and excludes colleges. Where all four figures were present for a matching university, total enrolment is the sum of full-time and part-time undergraduate and graduate counts from [Universities Canada, Fall 2026](https://univcan.ca/about-universities-canada/facts-and-stats/enrolment-by-university/).
- **Australia.** The [Department of Education’s 2025 overseas student tables](https://www.education.gov.au/download/20806/2025-section-7-overseas-students/46123/document/xlsx), Table 7.5, report equivalent full-time student load by institution. The selection used the all-overseas column, including offshore study. The University of Adelaide and University of South Australia appear separately in 2025. A single Adelaide University record uses the new university’s current admissions pages.

## How to read the requirements

- The official admissions URL on each row supports the general level, named course or profile in the notes. When universities publish several profiles, check the course before relying on the score. A missing level indicates that the review did not establish an applicable requirement.
- Numeric TOEFL iBT fields use the 0–120 scale only. Published 1–6 requirements are described separately where verified. No numeric conversions were inferred between scales. Several Australian universities distinguish TOEFL iBT Australia from other test formats. University admission and visa requirements can differ.
- MOI means evidence of prior study in English by an institutional letter. A positive result is conditional on the institution’s rules, including duration, timing, country and documentation. A pathway may require separate admission, fees and completion of an English course. Null means unverified. An unlisted exam or fee does not imply rejection or free application.
- Annual tuition is an indicative full-time international example for a specified program or fee group. It may change by year. Where the institution publishes a range, the ledger identifies the endpoint used. Two Wollongong amounts use full program fees divided by published normal length. Compulsory fees are included where the university bundles them into its estimate. No currency conversion was applied to university records.
- The institution’s source field holds one primary URL. The table below records every non-null fee separately, including any second tuition source and fees for levels without an English record. A zero fee is limited to the documented application route. UK UCAS charges vary by application cycle and are outside the institution-level fee data.

## Fee evidence

Checked 2026-12-17. All links point to university pages.

| Institution | Field | Local amount | Applicability | Evidence |
| --- | --- | ---: | --- | --- |
| Birmingham City University | `tuition_intl_ug` | GBP 19,220 | 2027–28 Computer Science. | [Source](https://www.bcu.ac.uk/courses/computer-science-bsc-hons-2027-28) |
| Cardiff University | `tuition_intl_ug` | GBP 31,700 | 2027–28 Computer Science. | [Source](https://www.cardiff.ac.uk/study/undergraduate/courses/course/computer-science-bsc) |
| Coventry University | `tuition_intl_grad` | GBP 19,500 | Computer Science MSc 2026–27, excluding placement. | [Source](https://www.coventry.ac.uk/course-structure/pg/ees/computer-science-msc/) |
| Coventry University | `tuition_intl_ug` | GBP 20,800 | Computer Science BSc 2026–27, excluding placement. | [Source](https://www.coventry.ac.uk/course-structure/ug/eec/computer-science-mscibsc-hons/) |
| Imperial College London | `app_fee_grad` | GBP 90 | 2027–28 master’s, excluding Imperial Business School. | [Source](https://www.imperial.ac.uk/study/apply/postgraduate-taught/application-process/application-fee/) |
| Imperial College London | `tuition_intl_grad` | GBP 48,300 | 2027 full-time Computing MSc, requires Higher English profile. | [Source](https://www.imperial.ac.uk/study/courses/postgraduate-taught/computing/) |
| Imperial College London | `tuition_intl_ug` | GBP 47,800 | Computing BEng, 2027 standard English profile. | [Source](https://www.imperial.ac.uk/study/courses/undergraduate/computing-beng/) |
| Queen Mary University of London | `tuition_intl_ug` | GBP 34,750 | 2027–28 Computer Science, three years. | [Source](https://www.qmul.ac.uk/undergraduate/coursefinder/courses/2027/computer-science/) |
| University College London | `app_fee_grad` | GBP 90 | Computer Science MSc, online application. | [Source](https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees/computer-science-msc) |
| University College London | `tuition_intl_grad` | GBP 44,400 | 2027 full-time Computer Science MSc. | [Source](https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees/computer-science-msc) |
| University of Bristol | `tuition_intl_grad` | GBP 37,300 | 2027 full-time Computer Science (Conversion) MSc. | [Source](https://www.bristol.ac.uk/study/postgraduate/taught/msc-computer-science-conversion/) |
| University of Bristol | `tuition_intl_ug` | GBP 34,700 | 2027–28 Computer Science, year one. | [Source](https://www.bristol.ac.uk/study/undergraduate/2027/computer-science/bsc-computer-science/) |
| University of Cambridge | `tuition_intl_ug` | GBP 30,798 | 2027–28 Group 1 including Economics, excludes college fees. | [Source](https://www.undergraduate.study.cam.ac.uk/international-students/international-fees-and-costs) |
| University of East London | `tuition_intl_grad` | GBP 17,220 | 2027 full-time Computer Science MSc, one year. | [Source](https://www.uel.ac.uk/postgraduate/courses/msc-computer-science) |
| University of East London | `tuition_intl_ug` | GBP 16,500 | 2027–28 Computer Science, three years, September intake. | [Source](https://www.uel.ac.uk/undergraduate/courses/bsc-hons-computer-science) |
| University of Exeter | `tuition_intl_grad` | GBP 30,100 | 2027 full-time Computer Science MSc, September. | [Source](https://www.exeter.ac.uk/masters-degrees/msc-computer-science/) |
| University of Exeter | `tuition_intl_ug` | GBP 31,500 | 2027–28 Computer Science. | [Source](https://www.exeter.ac.uk/undergraduate-degrees/bsc-computer-science/) |
| University of Glasgow | `tuition_intl_grad` | GBP 34,815 | 2027 full-time Computing Science MSc. | [Source](https://www.gla.ac.uk/postgraduate/taught/computingscience/) |
| University of Hertfordshire | `tuition_intl_ug` | GBP 17,970 | 2027–28 Computer Science. | [Source](https://www.herts.ac.uk/courses/undergraduate/computer-science) |
| University of Liverpool | `tuition_intl_grad` | GBP 34,000 | 2027 full-time Computer Science MSc. | [Source](https://www.liverpool.ac.uk/courses/computer-science-msc) |
| University of Liverpool | `tuition_intl_ug` | GBP 33,000 | 2027–28 Computer Science. | [Source](https://www.liverpool.ac.uk/courses/computer-science-bsc-hons) |
| University of Manchester | `tuition_intl_ug` | GBP 39,700 | 2027–28 Computer Science. | [Source](https://www.manchester.ac.uk/study/undergraduate/courses/2027/00560/bsc-computer-science/) |
| University of Nottingham | `tuition_intl_ug` | GBP 33,500 | 2027–28 Computer Science. | [Source](https://www.nottingham.ac.uk/studywithus/ugstudy/courses/UG/Computer-Science-BSc-Hons.html) |
| University of Strathclyde | `tuition_intl_grad` | GBP 33,800 | 2027 full-time Advanced Computer Science MSc. | [Source](https://www.strath.ac.uk/courses/postgraduatetaught/advancedcomputerscience/) |
| University of Sussex | `tuition_intl_grad` | GBP 25,700 | 2027 full-time Advanced Computer Science MSc. | [Source](https://www.sussex.ac.uk/study/masters/courses/advanced-computer-science-msc) |
| University of Sussex | `tuition_intl_ug` | GBP 28,100 | 2027–28 Computer Science. | [Source](https://www.sussex.ac.uk/study/undergraduate/courses/computer-science-bsc-hons) |
| University of the Arts London | `tuition_intl_grad` | GBP 31,510 | MA Graphic Media Design, 2027–28 entry. | [Source](https://www.arts.ac.uk/subjects/communication-and-graphic-design/postgraduate/ma-graphic-media-design-lcc) |
| University of the Arts London | `tuition_intl_ug` | GBP 31,510 | BA Graphic and Media Design, September 2027. | [Source](https://www.arts.ac.uk/subjects/communication-and-graphic-design/undergraduate/ba-hons-graphic-and-media-design-lcc) |
| Carleton University | `tuition_intl_ug` | CAD 39,000 | 2026–27 Arts and other listed programs, excludes miscellaneous fees. | [Source](https://admissions.carleton.ca/scholarships/usa-and-international-costs/) |
| Dalhousie University | `tuition_intl_ug` | CAD 30,906 | 2026–27 Agriculture, lowest listed guaranteed annual tuition. | [Source](https://www.dal.ca/admissions/cost-and-payment/tuition/international-tuition-guarantee.html) |
| McGill University | `app_fee_grad` | CAD 143.82 | Summer and Fall 2027. | [Source](https://www.mcgill.ca/gradapplicants/how-apply/you-apply-mcgill) |
| McGill University | `app_fee_ug` | CAD 140.16 | Undergraduate international application. | [Source](https://www.mcgill.ca/undergraduate-admissions/apply) |
| Memorial University of Newfoundland | `app_fee_grad` | CAD 120 | Some programs charge a supplement. | [Source](https://www.mun.ca/become/graduate/apply-to-memorial/) |
| Memorial University of Newfoundland | `tuition_intl_grad` | CAD 6,654 | One-year master’s programs eligible for Payment Plan C only. Special fees excluded. | [Source](https://www.mun.ca/become/graduate/tuition-fees-and-funding/) |
| Queen’s University | `app_fee_grad` | CAD 120 | Graduate application. | [Source](https://www.queensu.ca/grad-postdoc/grad-studies/apply) |
| Thompson Rivers University | `app_fee_grad` | CAD 100 | Annual estimates at the low end for undergraduate and master’s degrees. One-time application fee. | [Source](https://www.tru.ca/truworld/future-students/fees.html) |
| Thompson Rivers University | `app_fee_ug` | CAD 100 | Annual estimates at the low end for undergraduate and master’s degrees. One-time application fee. | [Source](https://www.tru.ca/truworld/future-students/fees.html) |
| Thompson Rivers University | `tuition_intl_grad` | CAD 18,000 | Annual estimates at the low end for undergraduate and master’s degrees. One-time application fee. | [Source](https://www.tru.ca/truworld/future-students/fees.html) |
| Thompson Rivers University | `tuition_intl_ug` | CAD 21,000 | Annual estimates at the low end for undergraduate and master’s degrees. One-time application fee. | [Source](https://www.tru.ca/truworld/future-students/fees.html) |
| Toronto Metropolitan University | `tuition_intl_ug` | CAD 38,693 | 2026–27 lower end of full-time undergraduate fee range. | [Source](https://www.torontomu.ca/international/admissions/paying-for-your-education/tuition-fees/) |
| Trent University | `tuition_intl_ug` | CAD 37,410 | 2027–28 undergraduate general program tuition estimate. | [Source](https://www.trentu.ca/international/finance-scholarships/estimated-cost-living-and-studying) |
| University Canada West | `app_fee_grad` | CAD 150 | Non-refundable and deducted from the deposit. | [Source](https://www.ucanwest.ca/admissions/tuition-fees/) |
| University Canada West | `app_fee_ug` | CAD 150 | Non-refundable and deducted from the deposit. | [Source](https://www.ucanwest.ca/admissions/tuition-fees/) |
| University of British Columbia | `app_fee_ug` | CAD 173.25 | Undergraduate international application. | [Source](https://you.ubc.ca/applying-ubc/how-to-apply/application/) |
| University of Calgary | `app_fee_grad` | CAD 145 | International applicants. | [Source](https://grad.ucalgary.ca/future-students/how-apply) |
| University of Guelph | `app_fee_grad` | CAD 110 | Most programs, excluding MBA and MA Leadership. | [Source](https://graduatestudies.uoguelph.ca/how-much-application-fee) |
| University of Manitoba | `tuition_intl_ug` | CAD 24,000 | Arts, estimated base tuition and associated fees for a full year across fall and winter. | [Source](https://umanitoba.ca/explore/student-experience/tuition-and-financial-supports#tuition-and-fee-estimates) |
| University of New Brunswick | `app_fee_grad` | CAD 125 | Fredericton campus. | [Source](https://www.unb.ca/gradstudies/admissions/index.html) |
| University of Regina | `tuition_intl_ug` | CAD 32,500 | 2026–27 average tuition and fees for 10 classes, 30 credit hours. | [Source](https://www.uregina.ca/ur-international/tuition-and-fees.html) |
| University of Saskatchewan | `app_fee_grad` | CAD 145 | International applicants. | [Source](https://grad.usask.ca/admissions/how-to-apply.php) |
| University of Saskatchewan | `tuition_intl_grad` | CAD 12,837 | 2026–27 standard thesis and project-based master’s rate over three terms. Special rates excluded. | [Source](https://grad.usask.ca/funding/tuition.php) |
| University of Saskatchewan | `tuition_intl_ug` | CAD 39,007 | 2026–27 Arts and Science, Arts stream, 30 credit units. | [Source](https://admissions.usask.ca/money/tuition.php) |
| University of Waterloo | `tuition_intl_ug` | CAD 58,000 | Arts, September 2026 estimate for two terms including incidental fees. | [Source](https://uwaterloo.ca/future-students/financing/tuition) |
| University of Windsor | `app_fee_grad` | CAD 125 | Graduate application. | [Source](https://www.uwindsor.ca/graduate-studies/346/admission-requirements) |
| York University | `tuition_intl_ug` | CAD 40,000 | 2026–27 Arts and Sciences, 30 credits across fall and winter. | [Source](https://futurestudents.yorku.ca/financing-your-degree/tuition-fees) |
| Adelaide University | `app_fee_grad` | AUD 150 | Master of Computer Science, indicative annual tuition and application fee. | [Source](https://adelaide.edu.au/study/degrees/master-of-computer-science/) |
| Adelaide University | `app_fee_ug` | AUD 150 | Bachelor of Computer Science, indicative annual tuition and application fee. | [Source](https://adelaide.edu.au/study/degrees/bachelor-of-computer-science/) |
| Adelaide University | `tuition_intl_grad` | AUD 57,100 | Master of Computer Science, indicative annual tuition and application fee. | [Source](https://adelaide.edu.au/study/degrees/master-of-computer-science/) |
| Adelaide University | `tuition_intl_ug` | AUD 55,400 | Bachelor of Computer Science, indicative annual tuition and application fee. | [Source](https://adelaide.edu.au/study/degrees/bachelor-of-computer-science/) |
| Australian National University | `app_fee_grad` | AUD 150 | Direct international application. | [Source](https://study.anu.edu.au/apply/international-applications) |
| Australian National University | `app_fee_ug` | AUD 150 | Direct international application. | [Source](https://study.anu.edu.au/apply/international-applications) |
| Charles Darwin University | `app_fee_grad` | AUD 0 | Direct online applications are free. Geographic restrictions apply. | [Source](https://www.cdu.edu.au/international/how-apply) |
| Charles Darwin University | `app_fee_ug` | AUD 0 | Direct online applications are free. Geographic restrictions apply. | [Source](https://www.cdu.edu.au/international/how-apply) |
| Deakin University | `tuition_intl_grad` | AUD 45,800 | 2027 Master of Information Technology. | [Source](https://www.deakin.edu.au/course/master-information-technology-international) |
| Deakin University | `tuition_intl_ug` | AUD 43,800 | 2027 Bachelor of Information Technology. | [Source](https://www.deakin.edu.au/course/bachelor-information-technology-international) |
| Edith Cowan University | `tuition_intl_ug` | AUD 44,100 | Bachelor of Computer Science, first year. | [Source](https://www.ecu.edu.au/degrees/courses/bachelor-of-computer-science) |
| Flinders University | `tuition_intl_ug` | AUD 45,700 | 2027 Bachelor of Computer Science. | [Source](https://www.flinders.edu.au/study/courses/bachelor-computer-science) |
| Griffith University | `tuition_intl_grad` | AUD 45,500 | 2027 Master of Information Technology. | [Source](https://www.griffith.edu.au/study/degrees/master-of-information-technology-5612) |
| Griffith University | `tuition_intl_ug` | AUD 42,000 | 2027 Bachelor of Computer Science. | [Source](https://www.griffith.edu.au/study/degrees/bachelor-of-computer-science-1534) |
| James Cook University | `tuition_intl_grad` | AUD 39,528 | Master of Information Technology, estimated annual Australian campus tuition. | [Source](https://www.jcu.edu.au/courses/master-of-information-technology?international) |
| Murdoch University | `tuition_intl_ug` | AUD 44,040 | 2027 Bachelor of Engineering Technology, first year. | [Source](https://www.murdoch.edu.au/course/undergraduate/b1408) |
| RMIT University | `tuition_intl_grad` | AUD 47,040 | 2027 Master of Information Technology. | [Source](https://www.rmit.edu.au/study-with-us/levels-of-study/postgraduate-study/masters-by-coursework/master-of-information-technology-mc208) |
| RMIT University | `tuition_intl_ug` | AUD 45,120 | 2027 Bachelor of Computer Science. | [Source](https://www.rmit.edu.au/study-with-us/levels-of-study/undergraduate-study/bachelor-degrees/bachelor-of-computer-science-bp094) |
| Southern Cross University | `tuition_intl_grad` | AUD 27,000 | 2027 Master of Information Technology, eight units at Brisbane. | [Source](https://www.scu.edu.au/study/courses/master-of-information-technology-1209160/2027/) |
| Southern Cross University | `tuition_intl_ug` | AUD 27,000 | 2027 Bachelor of Information Technology, eight units at Brisbane. | [Source](https://www.scu.edu.au/study/courses/bachelor-of-information-technology-3007410/2027/) |
| Swinburne University of Technology | `tuition_intl_grad` | AUD 45,910 | 2027 Master of Information Technology. | [Source](https://www.swinburne.edu.au/course/postgraduate/master-of-information-technology/) |
| Swinburne University of Technology | `tuition_intl_ug` | AUD 44,300 | 2027 Bachelor of Computer Science. | [Source](https://www.swinburne.edu.au/course/undergraduate/bachelor-of-computer-science/) |
| University of New South Wales | `app_fee_grad` | AUD 150 | International online application. | [Source](https://www.unsw.edu.au/study/how-to-apply/fees) |
| University of New South Wales | `app_fee_ug` | AUD 150 | International online application. | [Source](https://www.unsw.edu.au/study/how-to-apply/fees) |
| University of New South Wales | `tuition_intl_grad` | AUD 65,500 | 2027 Master of Information Technology, first year. | [Source](https://www.unsw.edu.au/study/postgraduate/master-of-information-technology) |
| University of New South Wales | `tuition_intl_ug` | AUD 64,000 | 2027 Bachelor of Science, first year. | [Source](https://www.unsw.edu.au/study/undergraduate/bachelor-of-science) |
| University of Newcastle | `tuition_intl_ug` | AUD 46,170 | Bachelor of Computer Science, indicative annual fee. | [Source](https://www.newcastle.edu.au/degrees/bachelor-of-computer-science) |
| University of Queensland | `tuition_intl_grad` | AUD 60,952 | 2027 Master of Computer Science. | [Source](https://study.uq.edu.au/study-options/programs/master-computer-science-5522) |
| University of Queensland | `tuition_intl_ug` | AUD 56,800 | 2027 Bachelor of Science. | [Source](https://study.uq.edu.au/study-options/programs/bachelor-science-2461) |
| University of Technology Sydney | `app_fee_grad` | AUD 100 | International application, subject to exemptions. | [Source](https://www.uts.edu.au/for-students/admissions-entry/fees-costs/international-fees) |
| University of Technology Sydney | `app_fee_ug` | AUD 100 | International application, subject to exemptions. | [Source](https://www.uts.edu.au/for-students/admissions-entry/fees-costs/international-fees) |
| University of Wollongong | `tuition_intl_grad` | AUD 45,456 | 2027 Master of Computer Science. AUD 90,912 over two years. | [Source](https://www.uow.edu.au/study/courses/master-of-computer-science/) |
| University of Wollongong | `tuition_intl_ug` | AUD 44,832 | 2027 Bachelor of Computer Science. AUD 134,496 over three years. | [Source](https://www.uow.edu.au/study/courses/bachelor-of-computer-science/) |

## Retrieval log

Firecrawl returned an authentication error. I consulted the public source pages directly, using the Jina Reader text view where needed. Data links retain the original publisher URLs. The following small Apify MCP requests were used for institution lists and statistical source discovery only. The first twelve used apify/web-search and the final nine used apify/web-fetch. Some downloads returned only metadata or incomplete content.

1. Web Search — HESA table non UK students by provider 2024 UKPRN data download csv international universities
2. Web Search — site:education.gov.au overseas students section 7 by provider 2025 higher education student Australia
3. Web Search — site:canada.ca IRCC study permits by designated learning institution 2024 university table students
4. Web Search — Canadian study permit allocations by institution
5. Web Search — UK provider student statistics and HESA downloads
6. Web Search — UK Register of Learning Providers and UKPRN lookup
7. Web Search — Australian international enrolment by provider
8. Web Search — Canadian universities with large international intakes
9. Web Search — UK universities with large international intakes
10. Web Search — Canadian university international enrolment lists
11. Web Search — Canadian DLI and study permit rankings
12. Web Search — Canadian government DLI and IRCC tables
13. Web Fetch — <https://www.hesa.ac.uk/data-and-analysis/students/table-28>
14. Web Fetch — <https://www.education.gov.au/higher-education-statistics/resources/2025-section-7-overseas-students>
15. Web Fetch — <https://univcan.ca/about-universities-canada/facts-and-stats/enrolment-by-university/>
16. Web Fetch — <https://www.education.gov.au/download/20806/2025-section-7-overseas-students/46123/document/xlsx>
17. Web Fetch — <https://www.hesa.ac.uk/data-and-analysis/students/table-6>
18. Web Fetch — <https://www.universitiesuk.ac.uk/what-we-do/policy-and-research/publications/features/uk-higher-education-data-international/international-student-data>
19. Web Fetch — <https://www.hesa.ac.uk/data-and-analysis/students/table-1.csv>
20. Web Fetch — <https://www.hesa.ac.uk/data-and-analysis/students/table-3>
21. Web Fetch — <https://www.hesa.ac.uk/data-and-analysis/students/where-study>

## Canada and Australia expansion, checked 2026-12-17

These totals supersede the original Canada and Australia counts above. The expansion retained the original 36 Canadian and 32 Australian universities and all 120 of their existing admissions records. Official pages were read directly or through Jina Reader. Links point to the original publishers. This pass used no Apify runs or Firecrawl results.

| Country | Universities | Bachelor’s requirements | Master’s requirements | Universities with an award link | Award records | Universities with award records |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Canada | 105 | 97 | 47 | 71 | 152 | 70 |
| Australia | 42 | 39 | 39 | 38 | 76 | 36 |

### Institution lists and admissions

- Canada includes all 97 entries in the [Universities Canada member directory](https://univcan.ca/about-universities-canada/our-members/). The [IRCC designated institution list](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html) and its [data file](https://www.canada.ca/content/dam/ircc/documents/json/dli/dli-full-list.json) informed the additional public institution search. Designation alone does not establish program availability. Campuses sharing an admissions process were not automatically counted as separate universities.
- The [Université du Québec network](https://reseau.uquebec.ca/fr/etudes/admission) directs applicants to individual members. Affiliated colleges may also use a parent university’s process, as indicated in each record. [Martin Luther University College](https://luther.wlu.ca/about/index.html) is listed under its earlier name, Waterloo Lutheran Seminary, by IRCC. [United College’s double degree](https://uwaterloo.ca/united-college/human-rights-law) is awarded by Waterloo and Essex, so it did not create a separate Canadian university entry.
- [British Columbia’s institution list](https://www2.gov.bc.ca/gov/content/education-training/post-secondary-education/find-a-program-or-institution/find-an-institution), IRCC and a [provincial announcement](https://news.gov.bc.ca/releases/2021AEST0077-002292) support the Emily Carr University of Art + Design base row and Master of Design offering. University admissions and awards pages returned an access challenge. Emily Carr has no requirements row and will not generate a university detail page.
- The Australian list covers the 42 institutions in [Study Australia’s university and campus directory](https://www.studyaustralia.gov.au/en/plan-your-studies/list-of-australian-universities), including Adelaide University. The [TEQSA National Register](https://www.teqsa.gov.au/national-register) summary showed 44 Australian University registrations. The two additional registrations could not be reconciled individually with the international admissions directory. No separate admissions records were inferred for them.
- Requirements describe the stated level or named example program. A French proficiency requirement is described in English. Missing English scores do not mean a test is waived. Where both TOEFL scales are published, the numeric field uses the 120-point scale and notes explain the revised scale. Tuition and fees are in CAD or AUD. [Hearst](https://uhearst.ca/processus-dadmission/de-letranger/) separates a CAD 150 application fee, CAD 200 evaluation fee and CAD 2,000 deposit for the provincial attestation letter.
- Provincial attestation letter guidance appears once for each of 26 institutions where relevant instructions were verified. Exceptions depend on the study permit application. [McGill](https://www.mcgill.ca/internationalstudents/immigration-documents/documents/study-permit-application-guide/provincial-attestation-letter) explains Quebec’s certificate wording. [Manitoba](https://umanitoba.ca/international/immigration-information) explains the January 2026 public institution graduate exemption.

### Scholarship coverage

University awards include entrance, continuing and research funding. Amounts preserve the published currency, period and restrictions. No USD values were estimated. Automatic consideration means assessment with admission. Later assessment without a form may still have a null automatic field. Citizenship eligibility for Bangladesh is left unknown when a page gives only a region, place of study or general international eligibility.

Coverage is incomplete. Missing awards may reflect an inaccessible page, a searchable directory without readable individual results, a closed scheme or unclear international eligibility. [Athabasca](https://www.athabascau.ca/support-services/financial-aid-and-awards/awards-bursaries-faqs.html), [Macquarie](https://www.mq.edu.au/study/admissions-and-entry/scholarships/international) and [Notre Dame Australia](https://www.notredame.edu.au/study/fees-costs-and-scholarships/scholarships-hub) have funding guidance but no individual award verified here. [Conrad Grebel’s theological studies program](https://uwaterloo.ca/theological-studies/admission) and [Martin Luther University College](https://luther.wlu.ca/current-students/financial-resources.html) explicitly describe limitations on international financial aid. The 2026 and 2027 awards are tied to the published intake where specified. Recheck award availability and deadlines before applying.

### Institutions without a verified scholarship record

The following gaps reflect the records checked on 2026-12-17. They do not establish that an institution offers no international funding.

#### Canada (35)

- Alberta University of the Arts
- [Athabasca University](https://www.athabascau.ca/support-services/financial-aid-and-awards/awards-bursaries-faqs.html) has a funding link.
- Brandon University
- Burman University
- Campion College
- Conrad Grebel University College
- Emily Carr University of Art + Design
- First Nations University of Canada
- Luther College
- Martin Luther University College
- Mount Royal University
- NSCAD University
- OCAD University
- Polytechnique Montréal
- Redeemer University
- Royal Military College of Canada
- Royal Roads University
- St. Jerome’s University
- St. Mary’s University
- St. Paul’s College
- St. Thomas More College
- Université de Hearst
- Université de l’Ontario français
- Université de Moncton
- Université de Saint-Boniface
- Université du Québec
- Université du Québec à Chicoutimi
- Université du Québec à Rimouski
- Université du Québec à Trois-Rivières
- Université du Québec en Abitibi-Témiscamingue
- Université du Québec en Outaouais
- Université TÉLUQ
- University College of the North
- University of Sudbury
- Yukon University

#### Australia (6)

- Australian University of Theology
- Avondale University
- CQUniversity Australia
- [Macquarie University](https://www.mq.edu.au/study/admissions-and-entry/scholarships/international) has a funding link.
- University of Divinity
- [University of Notre Dame Australia](https://www.notredame.edu.au/study/fees-costs-and-scholarships/scholarships-hub) has a funding link.
