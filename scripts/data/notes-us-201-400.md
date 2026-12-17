# US ranks 201–400

Checked on 2026-12-17. This date applies to the official sources below and to both batch files. The ranking uses the cached [IPEDS EF2024A file](https://nces.ed.gov/ipeds/complete-data-files/EF2024A.zip). I kept the single EFALEVEL 1 row for each UNITID matched in the US directory and sorted by descending EFNRALT and then ascending numeric UNITID. Institutions without enrollment rows were excluded. Ranks 201 through 400 run from San Francisco State University (1,149 US nonresidents) through North Carolina A & T State University (444). No IDs in this slice appeared in another requirements file at the final check.

The batch contains 351 admissions records across 192 universities, with 183 bachelor’s and 168 master’s records. The 239 scholarships cover 89 universities. The base directory is unchanged.

## Evidence and scope

- I read public university pages and documents directly or through Jina Reader. The records cite the original university URLs. Firecrawl authentication was unavailable. I used no Apify runs or aggregator sources.
- Null means unverified. The numeric TOEFL field uses the 0–120 iBT scale. Where available, notes distinguish revised 1–6 scores, section minimums, recommendations and placement tests. The MOI field refers to a letter or equivalent official confirmation of prior instruction in English. An exemption by country alone does not establish acceptance of a letter.
- Named school, campus, program and applicant restrictions apply to the entire record unless a note says otherwise. Community college entry criteria can precede a separate admission decision for upper-division study. Intake terms reflect the cited application route. Fees are in USD. Check the intake year, visa restrictions and current application portal before relying on a fee or waiver.
- The [Avila language requirements](https://www.avila.edu/admissions/international-students/language-requirements/) and [international cost example](https://www.avila.edu/admissions/international-students/costs-guidelines-and-requirements/) differ for graduate applicants. The record uses the language page. The [University of North Alabama scholarship page](https://www.una.edu/international/costs-and-scholarships/scholarships.html) and [international FAQ](https://www.una.edu/international/admissions/frequently-asked-questions.html) differ on graduate funding. The award uses the dedicated scholarship page.
- The scholarship file includes institution-funded awards and tuition reductions available to international applicants or students. Where a university describes a category of awards without a formal title, the entry uses a descriptive name. Annual maxima are limited to published annual figures. Geography, academic standing, prior credits and program restrictions can affect eligibility. General international eligibility does not establish eligibility for a specific nationality.
- The remaining 111 institutions have no verified scholarship record here. Some sites blocked requests, returned incomplete content or hit rate limits. A missing entry leaves eligibility unresolved.

## Proposed scholarships_url updates

Use the ID to join each URL to the US directory. Additional award-specific sources appear in the scholarship records.

| Rank | ID | University | scholarships_url |
| ---: | --- | --- | --- |
| 202 | us-185590 | Montclair State University | <https://www.montclair.edu/admissions-aid/financial-aid/international-scholarships-and-aid> |
| 205 | us-187985 | University of New Mexico-Main Campus | <https://international.unm.edu/undergraduate/scholarship-and-cost-of-attendance.html> |
| 207 | us-131159 | American University | <https://www.american.edu/admissions/international/> |
| 208 | us-133553 | Embry-Riddle Aeronautical University-Daytona Beach | <https://erau.edu/admissions/financial-aid/types-of-aid/scholarships/international-scholarships-and-financial-aid> |
| 209 | us-204857 | Ohio University-Main Campus | <https://www.ohio.edu/admissions/tuition/international-scholarships> |
| 210 | us-179566 | Missouri State University-Springfield | <https://www.MissouriState.edu/Policy/Chapter5/Op5_08_22_Scholarships_for_International_Students.htm> |
| 211 | us-207582 | Oral Roberts University | <https://oru.edu/tuition-and-financial-aid/undergraduate/scholarships-and-grants/restricted/application-intl-quest-whole-person-scholarship.php> |
| 216 | us-176628 | Avila University | <https://www.avila.edu/admissions/international-students/costs-guidelines-and-requirements/> |
| 218 | us-197708 | Yeshiva University | <https://apply.yu.edu/international> |
| 223 | us-166513 | University of Massachusetts-Lowell | <https://www.uml.edu/grad/costs/scholarships-ay26/international-excellence-ay26.aspx> |
| 226 | us-143048 | School of the Art Institute of Chicago | <https://www.saic.edu/cost-financial-aid/international/financial-aid-scholarships> |
| 228 | us-155399 | Kansas State University | <https://www.k-state.edu/sfa/scholarships-aid/awards/international/> |
| 229 | us-122612 | University of San Francisco | <https://www.usfca.edu/admission/undergraduate/international-cost-scholarship> |
| 231 | us-178411 | Missouri University of Science and Technology | <https://sfs.mst.edu/financialaid/typesofaid/scholarships/international/> |
| 232 | us-147703 | Northern Illinois University | <https://www.niu.edu/international-admissions/paying-for-college/scholarships.shtml> |
| 234 | us-104717 | Grand Canyon University | <https://www.gcu.edu/financial-aid/scholarships-grants/international-students> |
| 235 | us-171137 | University of Michigan-Dearborn | <https://umdearborn.edu/admissions-aid/international-applicants/international-tuition-aid> |
| 238 | us-149231 | Southern Illinois University Edwardsville | <https://www.siue.edu/admissions/international/costs-scholarships.shtml> |
| 239 | us-186432 | Saint Peter's University | <https://www.saintpeters.edu/international/> |
| 240 | us-194824 | Rensselaer Polytechnic Institute | <https://undergrad.admissions.rpi.edu/apply/international-applicants> |
| 242 | us-194091 | New York Institute of Technology | <https://www.nyit.edu/admissions/international/student-aid/> |
| 243 | us-110778 | Sofia University | <https://www.sofia.edu/admissions/financial-aid/scholarships/> |
| 248 | us-117946 | Loyola Marymount University | <https://international.lmu.edu/apply/first-year/> |
| 250 | us-223232 | Baylor University | <https://admissions.web.baylor.edu/admission/international/financial-assistance-international-students> |
| 251 | us-201441 | Bowling Green State University-Main Campus | <https://www.bgsu.edu/content/bgsu/en/admissions/international/tuition-and-scholarships.html> |
| 252 | us-157289 | University of Louisville | <https://louisville.edu/cost-aid/undergraduate-scholarships-aid/international-scholarships-aid> |
| 254 | us-188030 | New Mexico State University-Main Campus | <https://isss.nmsu.edu/new-students/scholarships.html> |
| 255 | us-149222 | Southern Illinois University-Carbondale | <https://siu.edu/international/scholarships.php> |
| 259 | us-230782 | Weber State University | <https://www.weber.edu/financialaid/scholarships-new-international.html> |
| 260 | us-110574 | California State University-East Bay | <https://www.csueastbay.edu/iao/future-students/scholarships.html> |
| 263 | us-235343 | Green River College | <https://www.greenriver.edu/international/scholarships.html> |
| 264 | us-157401 | Murray State University | <https://www.murraystate.edu/admissions/international/Costs.aspx> |
| 265 | us-164739 | Bentley University | <https://www.bentley.edu/undergraduate/apply/first-year-applicant> |
| 268 | us-184603 | Fairleigh Dickinson University-Metropolitan Campus | <https://www.fdu.edu/admissions/international/scholarships/> |
| 274 | us-142285 | University of Idaho | <https://www.uidaho.edu/financial-aid/scholarships/international-scholarship> |
| 275 | us-206941 | University of Central Oklahoma | <https://www.uco.edu/students/oga/future-students/scholarships.PHP> |
| 276 | us-219356 | South Dakota State University | <https://www.sdstate.edu/office-financial-aid-scholarships/financial-assistance-international-students> |
| 277 | us-209551 | University of Oregon | <https://www.uoregon.edu/admissions/undergraduate/find-your-path/international/documents-and-scholarships/international-scholarships/> |
| 278 | us-200332 | North Dakota State University-Main Campus | <https://www.ndsu.edu/international/apply/scholarships> |
| 279 | us-219471 | University of South Dakota | <https://www.usd.edu/Admissions-and-Aid/Tuition-and-Costs/International-Tuition-and-Costs> |
| 288 | us-185262 | Kean University | <https://www.kean.edu/offices/admissions/graduate/international-financial-aid-resources> |
| 289 | us-232982 | Old Dominion University | <https://www.odu.edu/admission/international/process/answers> |
| 291 | us-182290 | University of Nevada-Reno | <https://www.unr.edu/oiss/scholarships> |
| 292 | us-107983 | Southern Arkansas University Main Campus | <https://www.saumag.edu/international/scholarship/> |
| 293 | us-175421 | Belhaven University | <https://www.belhaven.edu/admission/undergrad/apply/international/financial-support.html> |
| 296 | us-171128 | Michigan Technological University | <https://www.mtu.edu/finaid/students/international/> |
| 297 | us-178624 | Northwest Missouri State University | <https://www.nwmissouri.edu/admissions/international/finaid.htm> |
| 298 | us-204024 | Miami University-Oxford | <https://miamioh.edu/onestop/financial-aid/funding-opportunities/scholarships/international-scholarships.html> |
| 300 | us-181394 | University of Nebraska at Omaha | <https://www.unomaha.edu/international-at-uno/student-support/scholarships-and-funding.php> |
| 301 | us-151290 | Indiana Institute of Technology | <https://international.indianatech.edu/undergrad/finaid/> |
| 302 | us-169798 | Eastern Michigan University | <https://www.emich.edu/admissions/international/costs-scholarships/undergraduate-cost-attendance.php> |
| 307 | us-165662 | Emerson College | <https://emerson.edu/admission-aid/undergraduate-admission/undergraduate-financial-aid/financial-aid-for-international-students/> |
| 313 | us-144892 | Eastern Illinois University | <https://www.eiu.edu/international/international_scholarships.php> |
| 317 | us-191649 | Hofstra University | <https://www.hofstra.edu/admission/international-faq.html> |
| 322 | us-224147 | Texas A & M University-Corpus Christi | <https://www.tamucc.edu/cost-and-aid/scholarships/international-students.php> |
| 324 | us-228875 | Texas Christian University | <https://admissions.tcu.edu/afford/scholarship-aid/international.php> |
| 327 | us-170082 | Grand Valley State University | <https://www.gvsu.edu/admissions/international-scholarships-and-assistantships-24> |
| 330 | us-236610 | Shoreline College | <https://www.shoreline.edu/international/admission/default.aspx> |
| 332 | us-215655 | Robert Morris University | <https://www.rmu.edu/admissions/international/requirements> |
| 334 | us-188429 | Adelphi University | <https://www.adelphi.edu/one-stop/financial-aid/applying-for-aid/international-students/> |
| 337 | us-139931 | Georgia Southern University | <https://www.georgiasouthern.edu/admissions-aid/international-students/admission-requirements-for-international-students> |
| 340 | us-240727 | University of Wyoming | <https://www.uwyo.edu/sfa/scholarships/international/brown-and-gold-commitment.html> |
| 347 | us-132657 | Lynn University | <https://www.lynn.edu/admission/tuition-aid/undergraduate> |
| 348 | us-161253 | University of Maine | <https://umaine.edu/admissions/cost-aid/merit-scholarships/international-scholarships/> |
| 349 | us-199847 | Wake Forest University | <https://admissions.wfu.edu/apply/international/> |
| 350 | us-159647 | Louisiana Tech University | <https://www.latech.edu/student-life/international-affairs/undergaduate-admissions.php> |
| 353 | us-230728 | Utah State University | <https://www.usu.edu/admissions/international/undergraduate-costs> |
| 354 | us-200800 | University of Akron Main Campus | <https://www.uakron.edu/international/scholarships/> |
| 356 | us-190044 | Clarkson University | <https://www.clarkson.edu/admissions-aid/international/tuition-costs/scholarships> |
| 357 | us-110097 | Biola University | <https://www.biola.edu/financial-aid/scholarships-and-aid/international> |
| 359 | us-147536 | National Louis University | <https://nl.edu/admissions/international-students/affordable-tuition-and-scholarships/> |
| 361 | us-235103 | Edmonds College | <https://www.edmonds.edu/international/scholarships.html> |
| 362 | us-178721 | Park University | <https://www.park.edu/tuition-financial-aid/scholarships/international-student-scholarships/> |
| 365 | us-224226 | Dallas Baptist University | <https://www.dbu.edu/financial-aid/aid-types/scholarships/academic-international.html> |
| 366 | us-102368 | Troy University | <https://www.troy.edu/international/scholarships-more.html> |
| 370 | us-189088 | Bard College | <https://www.bard.edu/sfs/prospective/international/> |
| 373 | us-159993 | University of Louisiana at Monroe | <https://www.ulm.edu/scholarships/international.html> |
| 374 | us-217484 | University of Rhode Island | <https://web.uri.edu/admission/international/> |
| 376 | us-174914 | University of St Thomas | <https://www.stthomas.edu/admissions/international/undergraduate/merit-based-scholarships/> |
| 385 | us-111948 | Chapman University | <https://www.chapman.edu/admission/undergraduate/financing/international-financing.aspx> |
| 386 | us-219833 | Christian Brothers University | <https://www.cbu.edu/admissions-aid/application-resources/international/international-undergraduate-admissions/international-undergraduate-admissions-faq/> |
| 387 | us-224554 | East Texas A&M University | <https://www.etamu.edu/international/grad/scholarships/> |
| 388 | us-461795 | North American University | <https://www.na.edu/admissions/undergraduate/scholarships/> |
| 391 | us-212106 | Duquesne University | <https://www.duq.edu/admission-and-aid/how-to-apply/international/costs-and-scholarships.php> |
| 392 | us-137476 | St. Thomas University | <https://www.stu.edu/financial-aid/scholarships/> |
| 394 | us-101879 | University of North Alabama | <https://www.una.edu/international/costs-and-scholarships/scholarships.html> |
| 395 | us-231174 | University of Vermont | <https://www.uvm.edu/studentfinancialservices/scholarships-prospective-out-state-resident-and-international-students> |
| 398 | us-157447 | Northern Kentucky University | <https://www.nku.edu/international-students/student-resources/scholarships/index.html> |
| 399 | us-183044 | University of New Hampshire-Main Campus | <https://www.unh.edu/global/international-scholarship> |

## Additional admissions sources

These pages supplement the primary source in each admissions record, including for fees, intakes and test scores.

| Rank | University | Level | Additional official source |
| ---: | --- | --- | --- |
| 201 | San Francisco State University | bachelor | <https://www.sfsu.edu/admission-aid/how-apply/international-freshmen> |
| 201 | San Francisco State University | master | <https://www.sfsu.edu/admission-aid/how-apply/graduate> |
| 205 | University of New Mexico-Main Campus | bachelor | <https://international.unm.edu/undergraduate/application-timeline-and-steps.html> |
| 205 | University of New Mexico-Main Campus | master | <https://admissions.unm.edu/gradapp/> |
| 206 | Southern Methodist University | bachelor | <https://www.smu.edu/admission/apply/international> |
| 216 | Avila University | master | <https://www.avila.edu/admissions/international-students/costs-guidelines-and-requirements/> |
| 221 | University of Nevada-Las Vegas | bachelor | <https://www.unlv.edu/admissions/international/undergraduate> |
| 221 | University of Nevada-Las Vegas | master | <https://www.unlv.edu/admissions/international/graduate> |
| 225 | The University of Texas at San Antonio | bachelor | <https://future.utsa.edu/international/> |
| 225 | The University of Texas at San Antonio | master | <https://future.utsa.edu/graduate/admissions/> |
| 228 | Kansas State University | bachelor | <https://www.k-state.edu/admissions/undergrad/manhattan/apply/international/guide.html> |
| 235 | University of Michigan-Dearborn | bachelor | <https://umdearborn.edu/admissions-aid/international-applicants/international-first-year-admissions> |
| 240 | Rensselaer Polytechnic Institute | bachelor | <https://undergrad.admissions.rpi.edu/apply> |
| 241 | Mississippi State University | master | <https://www.grad.msstate.edu/prospective-students/apply/admissions> |
| 250 | Baylor University | bachelor | <https://apply.baylor.edu/portal/apply-goBAYLOR> |
| 263 | Green River College | bachelor | <https://www.greenriver.edu/international/admissions/index.html> |
| 264 | Murray State University | master | <https://www.murraystate.edu/admissions/international/Admissions/index.aspx> |
| 275 | University of Central Oklahoma | bachelor | <https://www.uco.edu/students/oga/future-students/undergraduate-admissions.PHP> |
| 276 | South Dakota State University | bachelor | <https://www.sdstate.edu/international-student-scholar-engagement/international-proficiency-tests-waiver-countries> |
| 277 | University of Oregon | bachelor | <https://www.uoregon.edu/admissions/undergraduate/find-your-path/international-students/> |
| 278 | North Dakota State University-Main Campus | master | <https://www.ndsu.edu/graduate-school/graduate-admission/admission-requirements> |
| 289 | Old Dominion University | bachelor | <https://www.odu.edu/admission/international/process/answers> |
| 303 | University of Denver | bachelor | <https://www.du.edu/admission-aid/undergraduate/how-to-apply> |
| 306 | Pennsylvania State University-Penn State Harrisburg | bachelor | <https://www.psu.edu/resources/international-students/steps-to-apply> |
| 316 | Western Illinois University | master | <https://www.wiu.edu/graduate_studies/international/graduate.php> |
| 319 | St. John's University-New York | bachelor | <https://www.stjohns.edu/admission/international-admission/undergraduate-application-requirements> |
| 323 | Frostburg State University | bachelor | <https://www.frostburg.edu/student-life/campus-services/center-for-international-ed/international-students/application-procedures.php> |
| 323 | Frostburg State University | master | <https://www.frostburg.edu/academics/graduate-programs/international-applicants.php> |
| 324 | Texas Christian University | bachelor | <https://admissions.tcu.edu/apply/index.php> |
| 330 | Shoreline College | bachelor | <https://www.shoreline.edu/international/admission/english_proficiency.aspx> |
| 338 | University of North Florida | bachelor | <https://www.unf.edu/admissions/international.html> |
| 340 | University of Wyoming | bachelor | <https://www.uwyo.edu/sfa/scholarships/international/brown-and-gold-commitment.html> |
| 345 | University of Arkansas at Little Rock | master | <https://ualr.edu/gradschool/international-prospects/> |
| 346 | University of San Diego | master | <https://www.sandiego.edu/admission-and-aid/graduate/apply/graduate-application/international-applicants/> |
| 347 | Lynn University | bachelor | <https://www.lynn.edu/admission/apply-to-lynn> |
| 347 | Lynn University | master | <https://www.lynn.edu/admission/apply-to-lynn> |
| 353 | Utah State University | bachelor | <https://www.usu.edu/admissions/apply/> |
| 360 | William & Mary | master | <https://cdsp.wm.edu/physics/graduate/admissions/> |
| 361 | Edmonds College | bachelor | <https://www.edmonds.edu/international/new-students/english-requirement.html> |
| 363 | Barnard College | bachelor | <https://international@barnard.edu/admissions/the-application-process> |
| 365 | Dallas Baptist University | bachelor | <https://www.dbu.edu/undergraduate/admissions/> |
| 368 | Fuller Theological Seminary | master | <https://fuller.edu/ma-intercultural-studies-admission-requirements/> |
| 372 | Union Commonwealth University | master | <https://www.unionky.edu/admissions-aid/graduate/hybrid-program> |
| 373 | University of Louisiana at Monroe | master | <https://www.ulm.edu/admissions/apply.html> |
| 378 | University of Louisiana at Lafayette | bachelor | <https://louisiana.edu/admissions-aid/international-admissions> |
| 379 | Midwestern State University | bachelor | <https://msutexas.edu/global-education/international-students/undergraduate-admissions.php> |

## Unresolved admissions levels

Of the bachelor’s and master’s levels listed in the directory, 29 have no verified entry in this batch. Linked names point to the institution for follow-up. [California College of the Arts](https://www.cca.edu/admissions/international/) says it will close in June 2027 and will admit no future cohorts. Other omissions reflect insufficient level-specific evidence.

| Rank | ID | University | Omitted levels |
| ---: | --- | --- | --- |
| 207 | us-131159 | [American University](https://www.american.edu/) | master |
| 211 | us-207582 | [Oral Roberts University](https://oru.edu/) | master |
| 215 | us-190576 | [CUNY Graduate School and University Center](https://www.gc.cuny.edu/) | bachelor |
| 226 | us-143048 | [School of the Art Institute of Chicago](https://www.saic.edu/) | master |
| 227 | us-238032 | [West Virginia University](https://www.wvu.edu/) | master |
| 234 | us-104717 | [Grand Canyon University](https://www.gcu.edu/) | master |
| 247 | us-137564 | [Southeastern University](https://www.seu.edu/) | bachelor, master |
| 265 | us-164739 | [Bentley University](https://www.bentley.edu/) | master |
| 272 | us-176017 | [University of Mississippi](https://www.olemiss.edu/) | bachelor, master |
| 305 | us-168740 | [Andrews University](https://www.andrews.edu/) | bachelor |
| 308 | us-229300 | [The University of Texas Health Science Center at Houston](https://www.uth.edu/) | bachelor |
| 314 | us-236513 | [Seattle Central College](https://seattlecentral.edu/) | bachelor |
| 333 | us-449339 | [American Public University System](https://www.apus.edu/) | bachelor, master |
| 336 | us-131283 | [The Catholic University of America](https://www.catholic.edu/) | bachelor, master |
| 346 | us-122436 | [University of San Diego](https://www.sandiego.edu/) | bachelor |
| 348 | us-161253 | [University of Maine](https://www.umaine.edu/) | master |
| 360 | us-231624 | [William & Mary](https://www.wm.edu/) | bachelor |
| 369 | us-143084 | [Augustana College](https://www.augustana.edu/) | master |
| 383 | us-163259 | [University of Maryland, Baltimore](https://www.umaryland.edu/) | bachelor |
| 384 | us-205470 | [Sinclair Community College](https://www.sinclair.edu/) | bachelor |
| 389 | us-110370 | [California College of the Arts](https://www.cca.edu/) | bachelor, master |
| 390 | us-135081 | [Keiser University-Ft Lauderdale](https://www.keiseruniversity.edu/) | master |
| 400 | us-199102 | [North Carolina A & T State University](https://www.ncat.edu/) | bachelor, master |
