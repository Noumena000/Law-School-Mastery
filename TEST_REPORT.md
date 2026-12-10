# Test report

## Reading Comprehension candidate

The prior integration and scope consolidation release PR #20 passed [regression run 48325989904](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48325989904) after the exact identifier matcher was corrected, and merged into main. The new reading candidate retains prior bank objects, fixed exam forms and existing question identifiers. Source checks verified new passage structure, question keys and rationales, and original reading-practice links. New official assignments link to LSAC; no official test material is copied. The new regression and edition workflow is required before publication can be verified.

## Scope consolidation candidate

The initial PR #20 run [48322965103](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48322965103) passed mobile WebKit and 35 of 36 Node tests. The failing integration test counted five rather than six Chapter 27 checks because its identifier matcher excluded hyphenated suffixes (e.g. only-if). Corrected the matcher without renaming questions or relaxing the count. Subsequent source checks and a fresh workflow are required; do not treat the earlier partial pass as a release. Scope changes preserve all published routes, metadata headers, question banks and saved record schemas.

## December 9 applied reasoning release and integration candidate

PR #19 head `046df6ca2342569f8cc73ab8268ffd6c750db1b8` passed [Course regression run 48321199845](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48321199845), including Node tests, Chromium, iPhone-profile WebKit, sampled axe accessibility, and rebuilt edition validation. It merged at `d516989eb43700bc8515cb5a530865076c48ccd1`. Download the verified textbook editions from that workflow artifact while retained. Live deployment was not independently checked in this session.

The subsequent Chapters 25–30 integration candidate preserves the previous 275 practice IDs and answer letters and 421 HTML IDs, and leaves previous bank records and fixed forms unchanged. Source-level schema, inventory and question structure checks passed. Candidate CI, browser, accessibility, and edition verification are pending; do not infer them from the prior run.

## December 9, 2026 editorial verification

Candidate `05137b233382951f0276205b8e303b20cc4b2cb1` passed [Course regression run 48306945475](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48306945475): 30 Node tests, Chromium workflows, sampled two-theme axe checks, iPhone-profile WebKit, and regenerated HTML/tagged PDF/EPUB 3/glossary validation. These are actual executed results. The initial candidate's confidence fixture failure was corrected to count the new incorrect first attempt, and new links were tested against the existing predicate routes.

Subsequent finalization adds explanatory count tables, more precise headings, a fuller Bayes derivation, and consistent EPUB title metadata. The final head must pass the same workflow before merge; its per-commit results are attached to [PR #18](https://github.com/Noumena000/Law-School-Mastery/pull/18). Built editions are retained as the `verified-textbook-editions` Actions artifact for 30 days. The live HTML download uses the same source; PDF and EPUB builds are downloadable from that workflow artifact, not advertised as permanent Pages binary downloads.

Preservation comparison against `0e22271` confirms all 416 existing static IDs, all 166 static practice IDs and their answer keys remain. The 89 new items have separate IDs. Browser additions exercise hints, first versus retry results, optional confidence, persisted selection, predicate navigation and inclusion in textbook exports. Semantic tests cover joint consistency, equivalence, compound inference, directed relations, opposition with empty/singleton/mixed classes, probability denominators and selection effects.

WebKit checks all 86 lesson routes within the 102-route passes at 320 and 390 CSS pixels, plus 30 representative routes at 375 and 430. This is emulation, not physical iPhone Safari. Automated accessibility results are sampled and do not replace VoiceOver or a complete manual WCAG audit. The remaining academic review is explicitly recorded in [the chapter register](docs/EDITORIAL_REVIEW_2026-12.md).

## Earlier release results

This report describes the v4.0 development branch. Its tests ran against a local GitHub Pages path simulation at `/courses/lsat-logic/`.

| Verification | Result |
| --- | --- |
| Node test suite | 8 of 8 passed. Covers content identifiers, answer keys, every explanation slot, references, form integrity and whole-passage allocations, parser semantics, supported inference rules, countermodels, storage, backups, flashcards, counted results and timing. |
| Chromium browser integration | Passed. Covered baseline fragment navigation, original journal and bookmarks, theme, chapter search, recorded assessment and bookmark, LR answer feedback and journal, RC highlighting and notes, writing autosave and export, flashcard scheduling, exam flags and resumption, countdown expiry, raw scoring, backup import/export, reset, keyboard controls and offline reopening. |
| Mobile and desktop layout | At 375, 390, 430, 768 and 1366 CSS pixels, ten representative routes at each width loaded without document-level horizontal overflow. Viewports emulate size in Chromium. |
| Accessibility | Axe WCAG 2.0–2.2 A/AA rule tags reported zero violations across nine sampled routes at 390 CSS pixels after corrections. Checks included older chapter demonstrations, chapter 32, LR, comparative reading, writing, exam setup, settings and laboratories. Keyboard interaction was spot-checked. |
| Lighthouse 13.7 mobile | One local throttled run on the course landing page measured 93/100 performance and 100/100 accessibility, with 2.6 s LCP, 0 ms total blocking time and zero cumulative layout shift. These are local lab results. |
| Original material | Verified the original 30 chapter bodies match the main-branch baseline with original IDs. Visibility attributes and appended runtime controls are presentation changes. |
| Portable editions | Standalone HTML contained all 60 chapters with zero dangling fragment targets. Generated 236-page tagged PDF, with sample logic symbols present in text extraction. EPUB 3 ZIP integrity and XHTML internal links passed. |
| Production | The existing URL was reachable and returned the baseline title `LSAT Logic & Critical Reasoning`. The v4.0 branch did not replace the public site. |

## Open verification

Native Safari and Apple Books behavior, manual assistive-technology review, a full WCAG audit, full-length form realism and scaled-score calibration are outside these measured results. The offline test reopened cached content in Chromium and did not test all device installation behaviors. Academic checks and coverage are recorded in [CONTENT_VALIDATION.md](CONTENT_VALIDATION.md).


## Practice expansion verification

| Check | Result |
| --- | --- |
| Fixed full form and short rehearsals | Verified disjoint question IDs across the three forms, 25/27/25/25 item counts for the full form, four whole contiguous RC sets, and 77 counted questions. Tests accept a different position for the current-format variable section. |
| Full-length Chromium run | Completed all four sections under standard practice settings, opened the section-two intermission, jumped to the final comparative RC item, and verified that one correct scored answer and one correct unscored answer yielded 1/77 counted correct. Explanations and unscored labels stayed out of the active interface. |
| Mastery checks | Verified one stable assessment per chapter and recorded correct submissions through both original and newer chapter routes. |
| Rebuilt exports | Verified 60 checks and no dangling internal links in the HTML and EPUB, successful EPUB ZIP integrity, and 60 printed checks in a 263-page tagged PDF. |

The earlier 93/100 performance and 100/100 accessibility measurements describe the platform checkpoint. They were not remeasured for the practice expansion.

## v5.0 standalone migration

- Node suite passed 9 tests. Migration fixtures exercised both source schemas, malformed legacy progress, a second startup and clearing destination progress without reimport. The source keys remained intact.
- Chromium browser regression passed at 375, 390, 430, 768 and 1366 CSS pixels under the local `/law-school-mastery/` path. The suite covered representative textbook anchors, search, LSAT practice, the full-length exam and break, saved writing and notes, flashcards, journal, backups and theme.
- A same-origin fixture retained separate legacy and project service-worker registrations. Obsolete project cache cleanup and offline chapter access were tested alongside preserved old-course and unrelated caches.
- The original public Pages site returned HTTP 200. The independent repository contains the tested course. Production deployment still requires enabling GitHub Pages. Earlier Lighthouse and axe numbers in this document describe the original course checkpoint and are not new measurements.
- All 60 chapter fragments resolved individually in Chromium. The content and data trees matched the extracted source checkpoint byte for byte. The edition builder successfully generated HTML, EPUB, PDF and the glossary from the standalone repository. The complete browser suite also passed at the case-preserved `/Law-School-Mastery/` prefix.


## Public GitHub Pages verification

The canonical URL is [noumena000.github.io/Law-School-Mastery/](https://noumena000.github.io/Law-School-Mastery/). It returned HTTP 200. A live browser opened chapter 32 directly by fragment, displayed the chapter’s assessment, then navigated to Practice Examinations and loaded the full-length form control. The application module delivered by Pages matched the Git blob for the deployed migration. The earlier storage and offline tests were run locally on the uppercase project path. The original LSAT course returned HTTP 200 at its original URL.

## v5.1 JD-Next checkpoint

- Node suite passed all 13 tests. The JD-Next tests check unique IDs, curriculum and authority references, a mastery item for every chapter, complete explanations, an explicit record of the official timing discrepancy, and compatible backups with separate JD-Next and LSAT exam records.
- Chromium browser regression passed on the local case-preserved `/Law-School-Mastery/` prefix. It exercised JD-Next search, chapter and case links, FIRAC autosave and export, material-fact annotations, model comparison, progress, Socratic branching, writing revisions, flashcard scheduling, the practice drill and its resumption, and the standalone textbook and casebook export.
- The regression resolved all 60 LSAT chapter fragments and ran existing study, exam, timing, storage migration, backup, theme and keyboard checks. All 14 sample routes fit at 375, 390, 430, 768 and 1366 CSS pixels without document-level horizontal overflow.
- Chromium reopened a cached JD-Next lesson offline. The test kept the old course and unrelated caches and retained the existing browser-storage keys.
- Responsive results are viewport simulations. Prior axe and Lighthouse scores cover an earlier LSAT checkpoint. Native iPhone Safari, a new WCAG audit and screen-reader usability are pending.
- Public verification for merge `9db8cc2fe892265820030527fbaf8ce3bdea4613`: opened the capitalized Pages URL, displayed all eight weeks, followed Hawkins to the live FIRAC editor, opened JD-Next drill setup, and resolved LSAT chapter 32. The new published module matched the release Git blob. The original LSAT site still returned HTTP 200.

## Chapter 1 instructional expansion

- All 13 Node tests and the Chromium integration suite passed. The suite opened each of the ten original Chapter 1 section links, opened a formative explanation with the keyboard, used the retained interactive map, and revealed the original practice feedback. The existing JD-Next and LSAT workflows passed at all five sampled viewport widths. Chapter 1 also reopened at a section fragment while offline.
- Compared index source against the previous release and verified identical HTML outside Chapter 1. The chapter and ten section IDs are unchanged. No content or learning-record identifiers were reassigned.
- Rebuilt the standalone HTML, PDF and EPUB from the site. Verified internal links and Chapter 1 fragments in HTML, presence of the expanded lesson in the PDF and EPUB, and EPUB archive integrity.
- The review is internal. Learner studies, native Safari and assistive-technology review remain pending.

## Foundational instructional increment

- All 13 Node tests and the Chromium regression passed. Browser coverage included the 30 retained section fragments in LSAT Chapters 2–4, the existing interactive tables and keyboard-operated formative feedback. The existing original Chapter 1 exercise, all 60 LSAT chapter routes and the other regression workflows still passed.
- Opened the five revised JD-Next lessons, searched their new section text, opened feedback and the Hawkins guided reading, and verified the briefing editor, progress and standalone JD-Next export. Responsive route checks passed from 375 to 1366 CSS pixels. Existing cache isolation and offline checks passed.
- Rebuilt LSAT HTML, EPUB and PDF. Verified all three contain the revised foundational material. The EPUB passed archive integrity.
- Compared with the previous release. HTML outside LSAT Chapters 2–4 was unchanged. Chapter fragments and original interaction data matched. The affected JD-Next data and recorded assessments retained chapter, question, case and card IDs, answer choices, answer keys, and source references.
- This suite does not establish educational effectiveness, provide new independent legal review, or replace native assistive-technology testing.
- Production verification for merge `1e6749d`: the exact case-sensitive GitHub Pages URL served HTML, JD-Next curriculum data and the JD-Next renderer matching the released Git objects. Interaction and layout checks above used the local browser suite.

## Formal and inductive reasoning releases

- PR #6 merged at `f571595` after Course regression run `48204940867` passed. Verified the published HTML matches the tested formal logic revision. Added cumulative-item persistence, standalone export, and the Chapter 12 responsive route.
- PR #7 merged at `778d8d7` after Course regression run `48226360354` passed. The browser suite checks all 60 chapter fragments, 24 routes at six widths, the new item feedback and persistence, export of the probability exercise, the linked official reading resource, and the existing storage, offline, examination and JD-Next workflows.
- The confidence and concept practice increment adds Node tests for first encounters, retries and version-1 backups, plus Chromium integration for confidence, score visibility and expiry with a hidden clock. The WebKit job exercises iPhone-sized layouts and touch interaction in browser emulation. These are automated browser tests. Physical iOS, VoiceOver and installed home-screen mode still require device checks.

PR #8 passed Node, Chromium and the new WebKit job in run `48226812796`. PR #9 passed the same jobs in run `48227226795` with the cumulative informal reasoning review and applied chapters. The WebKit job uses a desktop-hosted WebKit build with an iPhone profile at 320, 375, 390 and 430 CSS pixels.

PR #10 passed both browser jobs and the Node suite in run `48227770673`, including the linked reading sets and recorded JD-Next examples. The Logical Reasoning increment extends those checks to deep links into the question bank and to confidence ratings on bank items. The updated banks contain 120 LR items, 96 RC questions in 22 sets, and 49 JD-Next items. These are curriculum counts.

## Autonomous development follow-up

- PR #12 passed 20 Node tests, Chromium, WebKit, and generation and checks of standalone HTML, tagged PDF, EPUB 3, and glossary. The learner workflow tests include finite countermodels, offline lab loading, and scoped proof regression. [Run](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48231150062)
- PR #13 passed 21 Node tests and both browser jobs. It exercises a fresh chapter-application deep link, stored answer restoration, and edition generation. [Run](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48231924864)
- PR #14 passed 22 Node tests, all 20 JD-Next lesson routes, the Law School Foundations workflow and HTML export, mobile WebKit, and the course edition checks. [Run](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48232260843)
- PR #15 passed 23 Node tests, Chromium, and iPhone-profile WebKit. The added automated WCAG A/AA audit checked 12 representative routes in both themes. It identified a home-page link target issue. After the link sizing and spacing were corrected, the sampled routes passed the audit. Edition checks verified that internal standalone HTML links have targets. [Run](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48233762640)

- PR #16 passed 26 Node tests, both browser suites, the representative automated accessibility checks, and HTML/PDF/EPUB generation. The suite covers quantified derivations, expanded search, tagged feedback and prior answers in the ordinary chapter checks, and reading and writing study links. [Run](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48234216939)

- The expanded Playwright WebKit run exercised 102 routes at 320 and 390 CSS pixels, including all 86 textbook and legal lessons. It also checked 30 representative routes at 375 and 430 pixels. Checks covered the visible lesson and route, error states, and document overflow. The test uses an iPhone profile in generic WebKit. [Run](https://github.com/Noumena000/Law-School-Mastery/actions/runs/48234396526)

## Reading foundations audit response — December 9, 2026

Local Node suite: 36/36 pass. Existing reading-set and lesson-application JSON objects compared against baseline and unchanged. Inventory regenerated. Added browser checks for the new multiple-application lessons, preserved answers, passage links, evidence feedback and export stimulus/hint inclusion; new long-passage routes added to mobile checks. Local Chromium unavailable and download denied (HTTP 403); the pull-request workflow supplies browser, accessibility, WebKit and edition results. See the associated PR checks rather than interpreting earlier browser results as verification of this increment.
