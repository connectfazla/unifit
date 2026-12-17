# US ranks 401–600

Checked on 2026-12-17. I used the cached [IPEDS EF2024A file](https://nces.ed.gov/ipeds/complete-data-files/EF2024A.zip), kept one EFALEVEL 1 row per UNITID in the US directory and verified the counts against the directory. There were 2,675 matching institutions. The sort uses descending EFNRALT and ascending numeric UNITID. This slice runs from East Tennessee State University (444) through Swarthmore College (219). No institution in this slice appeared in another requirements file at the last check.

The batch has 268 requirements records for 176 universities (158 bachelor's and 110 master's) and 211 scholarships for 75 universities. The scholarship file uses IPEDS IDs for the university join. The table below supplies proposed scholarships_url values for the directory maintainer. I left the base rows unchanged.

## Method and limits

- I read official university admissions, financial aid and program pages directly or through Jina Reader. The records link to the original sources. Additional links in the requirements notes document fees or specific exceptions. No Apify runs or aggregator sources were used.
- The TOEFL numeric field uses the 0–120 iBT scale. Revised scores, recommendations, averages and section-only rules stay in text when relevant. An MOI waiver can depend on prior qualifications, country and supporting documents. Null means unverified.
- The table includes only levels supported by the cited material. A program-specific score or fee applies to the named route. Community college international entry or placement rules may precede a separate upper-division application. Central university policies can cover more than one campus. Check the intended course and campus before applying.
- Awards are for study in the US. School pages sometimes list only a category of institutional aid. Such entries describe the published category, without creating individual award names or amounts. Explicit annual values and one-time awards are distinguished from semester, quarter and multiyear amounts. No award here explicitly confirms eligibility for Bangladeshi citizens. Geographic restrictions appear in the award notes where published.
- Scholarship coverage is incomplete. Some official pages were inaccessible, returned only navigation or required client-side content. Jina Reader also returned rate limits and challenge pages. Absence of an award does not establish ineligibility. The [Grambling page](https://www.gram.edu/admissions/international.php) supports a partial grant but did not furnish a degree-specific English requirement.
- [Middlebury Institute admissions](https://www.middlebury.edu/institute/admissions) says Middlebury no longer accepts applications at Monterey after the acquisition by Soka University of America. I excluded the former institute's admissions and aid offers. Its historical IPEDS row remains in the ranking.

## Proposed scholarships_url values

Checked on 2026-12-17. Where awards cite several official pages, this table lists one starting point. Each award retains its own source.

| Rank | University ID | University | scholarships_url |
| ---: | --- | --- | --- |
| 403 | us-150400 | DePauw University | https://www.depauw.edu/admission-aid/apply/international-applicants/international-students/scholarships-and-financial-aid-for-international-students/ |
| 404 | us-151263 | University of Indianapolis | https://uindy.edu/admissions-international-students/scholarships-grants-for-international-students |
| 405 | us-166939 | Mount Holyoke College | https://www.mtholyoke.edu/admission/apply-undergraduate-first-year/application-process/international-admission |
| 407 | us-178369 | Missouri Valley College | https://www.moval.edu/international-students/ |
| 408 | us-184348 | Drew University | https://drew.edu/admissions-and-aid/apply/ |
| 409 | us-159416 | Louisiana State University-Shreveport | https://www.lsus.edu/international-admissions/int-first-time-freshman |
| 411 | us-202523 | Denison University | https://denison.edu/campus/admission/international-applicant-financial-aid |
| 412 | us-180461 | Montana State University | https://www.montana.edu/international/admissions/INTL_UG_Scholarships.html |
| 413 | us-216366 | Thomas Jefferson University | https://www.jefferson.edu/admissions/undergraduate/first-year/international.html |
| 417 | us-207971 | University of Tulsa | https://utulsa.edu/admissions/apply/international-students/international-scholarships/ |
| 418 | us-134495 | Hillsborough College | https://www.hcfl.edu/academics/center-international-education/international-admission-requirements/f-1-financial-assistance.php |
| 421 | us-235316 | Gonzaga University | https://www.gonzaga.edu/admission/international-admission/costs-scholarships-international-students |
| 422 | us-233374 | University of Richmond | https://financialaid.richmond.edu/undergraduate/apply/international.html |
| 429 | us-111081 | California Institute of the Arts | https://calarts.edu/admissions-aid/financial-aid/aid-international-students/scholarships-international-students |
| 430 | us-229018 | The University of Texas Permian Basin | https://www.utpb.edu/admissions-aid/scholarships/graduate-scholarships |
| 432 | us-140447 | Mercer University | https://undergrad.mercer.edu/international-admissions/ |
| 434 | us-202763 | The University of Findlay | https://www.findlay.edu/admissions-aid/international-students/scholarships/ |
| 435 | us-216597 | Villanova University | https://www.villanova.edu/university/office-of-financial-assistance/financial-aid-process/international-students.html |
| 436 | us-213020 | Indiana University of Pennsylvania | https://www.iup.edu/international/students-scholars/students/new/international-student-scholarships.html |
| 437 | us-142115 | Boise State University | https://www.boisestate.edu/global-international/cost-and-scholarships/graduate-funding/ |
| 438 | us-167835 | Smith College | https://www.smith.edu/admission-aid/tuition-aid-applicants/international-applicants |
| 439 | us-159009 | Grambling State University | https://www.gram.edu/admissions/international.php |
| 440 | us-183910 | Caldwell University | https://www.caldwell.edu/admissions/international-students/prospective-international-students/scholarships-for-international-students/ |
| 443 | us-142276 | Idaho State University | https://www.isu.edu/scholarships/apply-for-scholarships/new-incoming-international-students/ |
| 444 | us-153384 | Grinnell College | https://www.grinnell.edu/admission/apply/international/faq |
| 447 | us-119270 | Musicians Institute | https://www.mi.edu/admissions/international-students/ |
| 448 | us-146481 | Lake Forest College | https://www.lakeforest.edu/admissions/financial-aid/financial-aid-for-international-students |
| 449 | us-130697 | Wesleyan University | https://www.wesleyan.edu:443/admission/undergraduate-admission/international/freeman-scholars.html |
| 451 | us-144962 | Elmhurst University | https://www.elmhurst.edu/admission/international-students/admission-requirements/first-year/ |
| 457 | us-106704 | University of Central Arkansas | https://uca.edu/internationaladmissions/scholarships/ |
| 461 | us-240417 | University of Wisconsin-Stout | https://www.uwstout.edu/academics/office-international-education/international-student-scholarships |
| 469 | us-163295 | Maryland Institute College of Art | https://www.mica.edu/admissions/financial-aid/undergraduate-financial-aid/financing-options/scholarships/competitive-scholarships/competitive-scholarships-for-international-students/ |
| 470 | us-110361 | California Baptist University | https://calbaptist.edu/admissions-aid/international/finances/scholarships |
| 471 | us-174844 | St Olaf College | https://wp.stolaf.edu/financialaid/how-to-apply-for-financial-aid-international/ |
| 473 | us-225627 | University of the Incarnate Word | https://www.uiw.edu/admissions/internationaladmissions/scholarships.html |
| 476 | us-173902 | Macalester College | https://www.macalester.edu/financial-aid/apply/international/ |
| 482 | us-141644 | Hawaii Pacific University | https://www.hpu.edu/undergraduate-admissions/international/scholarships.html |
| 486 | us-101480 | Jacksonville State University | https://www.jsu.edu/admissions/international-admissions/faqs.html |
| 489 | us-146427 | Knox College | https://www.knox.edu/admission/apply-to-knox/international-applicants/financial-aid-and-visa-information |
| 494 | us-160612 | Southeastern Louisiana University | https://www.southeastern.edu/admin/admissions/international/ |
| 495 | us-212009 | Dickinson College | https://www.dickinson.edu/info/20045/admissions/1179/international_student_financial_aid |
| 498 | us-199962 | Wingate University | https://www.wingate.edu/admissions/international |
| 501 | us-181215 | University of Nebraska at Kearney | https://www.unk.edu/international/international-admissions/scholarship-opportunities.php |
| 505 | us-102094 | University of South Alabama | https://www.southalabama.edu/departments/globalusa/internationalscholarships.html |
| 507 | us-156222 | Asbury Theological Seminary | https://asburyseminary.edu/admissions/international-students/ |
| 508 | us-204501 | Oberlin College | https://www.oberlin.edu/admissions-and-aid/arts-and-sciences |
| 510 | us-168254 | Western New England University | https://wne.edu/admissions/international/intl-undergraduate-students |
| 511 | us-144281 | Columbia College Chicago | https://www.colum.edu/admissions/requirements/international/undergraduate |
| 519 | us-222831 | Angelo State University | https://www.angelo.edu/life-on-campus/explore/center-for-international-studies/apply/ |
| 522 | us-104586 | Embry-Riddle Aeronautical University-Prescott | https://erau.edu/admissions/financial-aid/types-of-aid/scholarships/international-scholarships-and-financial-aid |
| 526 | us-155681 | Pittsburg State University | https://www.pittstate.edu/international/scholarships.html |
| 533 | us-178615 | Truman State University | https://international.truman.edu/new-students/requirements/ |
| 535 | us-193016 | Mercy University | https://mercy.edu/admissions-aid/international-admissions/international-undergraduate-academic-merit-scholarships |
| 538 | us-123509 | Skyline College | https://skylinecollege.edu/international/scholarships.php |
| 541 | us-227863 | University of St Thomas | https://stthom.edu/admissions/ |
| 543 | us-127918 | Regis University | https://www.regis.edu/financial-aid/types-of-financial-aid/international-students |
| 546 | us-201690 | Central State University | https://www.centralstate.edu/scholarships-and-employment-international-students |
| 549 | us-178059 | Maryville University of Saint Louis | https://www.maryville.edu/admissions/international/frequently-asked-questions/ |
| 554 | us-230597 | Snow College | https://snow.edu/international/scholarship.html |
| 556 | us-206589 | The College of Wooster | https://wooster.edu/admissions/financial-aid/international-students |
| 558 | us-482680 | University of North Georgia | https://ung.edu/international-student-scholar-services/international-student-scholarships.php |
| 559 | us-130989 | Goldey-Beacom College | https://www.gbc.edu/admissions-aid/international-admissions/ |
| 563 | us-196200 | SUNY College at Potsdam | https://www.potsdam.edu/admissions/apply/international |
| 565 | us-219000 | Augustana University | https://www.augie.edu/admission-financial-aid/financial-aid-costs-scholarships/comprehensive-costs/international-student |
| 566 | us-223223 | Baylor College of Medicine | https://www.bcm.edu/education/school-of-health-professions/genetic-counseling-program/admissions |
| 567 | us-120403 | Otis College of Art and Design | https://www.otis.edu/admissions-aid/international/scholarship-funding-international-students.html |
| 571 | us-221892 | Trevecca Nazarene University | https://www.trevecca.edu/admissions/international-students |
| 573 | us-216038 | Slippery Rock University of Pennsylvania | https://www.sru.edu/admissions/international-admissions/international-costs-and-scholarships |
| 577 | us-215929 | University of Scranton | https://admissions.scranton.edu/apply/international/index.shtml |
| 578 | us-217165 | Bryant University | https://www.bryant.edu/undergraduate/undergraduate-admission/applying-bryant/international-students |
| 583 | us-190558 | College of Staten Island CUNY | https://www.csi.cuny.edu/admissions/applying-csi/international/cost-scholarship |
| 590 | us-172051 | Saginaw Valley State University | https://www.svsu.edu/officeofinternationalprograms/admissions/costsscholarships/ |
| 594 | us-230171 | Utah Tech University | https://international.utahtech.edu/prospective-faq/ |
| 598 | us-237057 | Whitman College | https://www.whitman.edu/admission-and-aid/applying-to-whitman/international-students/financial-aid |
| 599 | us-118888 | Northeastern University Oakland | https://admissions.northeastern.edu/application-information/international-applicants/ |

## Outstanding requirements

The following directory levels lack a verified record in this batch. A missing level may reflect a program-specific policy, an inaccessible source or no published rule for international applicants. Rankings are retained for follow-up.

| Rank | University ID | University | Unverified levels |
| ---: | --- | --- | --- |
| 401 | us-220075 | East Tennessee State University | bachelor, master |
| 405 | us-166939 | Mount Holyoke College | master |
| 407 | us-178369 | Missouri Valley College | master |
| 415 | us-167057 | The New England Conservatory of Music | bachelor, master |
| 421 | us-235316 | Gonzaga University | master |
| 422 | us-233374 | University of Richmond | master |
| 424 | us-159717 | McNeese State University | bachelor, master |
| 425 | us-239105 | Marquette University | bachelor |
| 428 | us-190637 | CUNY Lehman College | bachelor |
| 435 | us-216597 | Villanova University | master |
| 438 | us-167835 | Smith College | master |
| 439 | us-159009 | Grambling State University | bachelor, master |
| 445 | us-230959 | Middlebury College | master |
| 448 | us-146481 | Lake Forest College | master |
| 449 | us-130697 | Wesleyan University | master |
| 450 | us-199218 | University of North Carolina Wilmington | bachelor |
| 452 | us-164076 | Towson University | bachelor, master |
| 453 | us-192110 | The Juilliard School | bachelor, master |
| 454 | us-136330 | Palm Beach Atlantic University | bachelor, master |
| 455 | us-143358 | Bradley University | bachelor |
| 463 | us-136774 | Ringling College of Art and Design | bachelor |
| 464 | us-181428 | University of Nebraska Medical Center | bachelor |
| 467 | us-445188 | University of California-Merced | master |
| 479 | us-110699 | University of California-San Francisco | master |
| 480 | us-168218 | Wellesley College | bachelor |
| 482 | us-141644 | Hawaii Pacific University | bachelor |
| 490 | us-207458 | Oklahoma City University | bachelor, master |
| 491 | us-130590 | Trinity College | master |
| 492 | us-198464 | East Carolina University | bachelor, master |
| 493 | us-377555 | University of Washington-Bothell Campus | bachelor |
| 494 | us-160612 | Southeastern Louisiana University | master |
| 496 | us-125231 | Walden University | bachelor, master |
| 498 | us-199962 | Wingate University | master |
| 499 | us-200253 | Minot State University | master |
| 500 | us-212674 | Gettysburg College | master |
| 502 | us-227526 | Prairie View A & M University | bachelor |
| 503 | us-196042 | Farmingdale State College | master |
| 504 | us-115773 | Humphreys University | bachelor |
| 506 | us-176406 | Tougaloo College | master |
| 508 | us-204501 | Oberlin College | master |
| 513 | us-172200 | Schoolcraft Community College District | bachelor |
| 518 | us-100706 | University of Alabama in Huntsville | master |
| 519 | us-222831 | Angelo State University | master |
| 520 | us-399911 | Soka University of America | master |
| 527 | us-243197 | University of Puerto Rico-Mayaguez | bachelor |
| 531 | us-186371 | Rutgers University-Camden | master |
| 536 | us-221838 | Tennessee State University | master |
| 539 | us-190099 | Colgate University | master |
| 542 | us-215770 | Saint Joseph's University - Philadelphia | master |
| 544 | us-164465 | Amherst College | bachelor |
| 546 | us-201690 | Central State University | master |
| 548 | us-136950 | Rollins College | bachelor, master |
| 550 | us-137546 | Stetson University | bachelor, master |
| 555 | us-167729 | Salem State University | bachelor |
| 557 | us-408844 | Florida National University-Main Campus | bachelor, master |
| 561 | us-240268 | University of Wisconsin-Eau Claire | master |
| 565 | us-219000 | Augustana University | master |
| 567 | us-120403 | Otis College of Art and Design | master |
| 569 | us-190503 | Culinary Institute of America | bachelor, master |
| 570 | us-486239 | San Ignacio University | bachelor, master |
| 571 | us-221892 | Trevecca Nazarene University | master |
| 582 | us-210438 | University of Western States | bachelor, master |
| 584 | us-100654 | Alabama A & M University | bachelor |
| 586 | us-202806 | Franklin University | bachelor, master |
| 588 | us-119058 | Middlebury Institute of International Studies at Monterey | bachelor, master |
| 589 | us-168342 | Williams College | bachelor, master |
| 595 | us-107044 | Harding University | master |
| 599 | us-118888 | Northeastern University Oakland | master |

## Validation

I checked field types, source links, dates, IDs, level availability and cross-file duplicates using the project validator and a separate batch check. I also matched the numeric scores and nonzero application fees to the text of the cited pages. A successful schema check cannot determine whether an individual qualifies for a waiver or scholarship.
