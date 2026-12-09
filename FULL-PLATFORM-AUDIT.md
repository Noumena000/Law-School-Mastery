# Platform audit — 2026-12-08

Historical baseline audit. Its issue descriptions refer to the identified draft, not the current production release. Consult [the current audit](COMPLETION_AUDIT.md), [December editorial register](docs/EDITORIAL_REVIEW_2026-12.md), and [test report](TEST_REPORT.md) for subsequent corrections and remaining work.
Scope: source-level audit of draft PR #5 at 5b05d0e52803d98c89a4c220378894b2f0ea9020, data inventories, selected content, existing review registers, runtime modules and official LSAC sample page. Not a complete line-by-line academic audit, rendered accessibility evaluation, or executed test suite. No release authorization implied.

## Verified inventory
- 30 inline core chapters, 30 additional LSAT/reading/writing chapters, 20 JD-Next lessons (80 total).
- 111 unique LR bank IDs, all 17 families represented (4–13 items each); 86 RC questions across 20 sets; 20 writing scenarios; 47 LSAT flashcards; 43 JD-Next MC bank items.
- 60 distinct chapter assessment records, one per LSAT chapter; no out-of-range answer indexes or mismatched choice/explanation lengths detected in these or LR bank.
- Core: 300 numbered sections (including reference and source sections), 30 new MC items and 30 new constructed-response prompts, 30 official practice blocks, 9 new figure wrappers and 7 new learning tables (some overlap). No duplicate static HTML IDs detected. Dynamic routes not evaluated by static ID check.
- No GitHub status checks or PR workflow runs returned for inspected head. Existing local Node tests and Chromium Playwright regression documented but not executed during audit.

## P0 — release blockers
1. Run existing Node tests and Chromium regression; add tests for new section checks, graphics, export, storage, deep links, mobile toolbar and offline update. Add repeatable CI on PRs. Verify physical iOS Safari and standalone mode (320/390/430 CSS px; keyboard, touch, VoiceOver, dark theme and larger text). Fix observed failures before release.
2. Integrate embedded checks with canonical state and feedback. textbook.mjs currently toggles answer visibility only; no selected-answer grading or persistence for the new items. Retain stable IDs, store attempts by concept and chapter, support deferred feedback and meaningful remediation. Provide saved constructed-response fields with rubric-based self-assessment; do not claim automated grading of open reasoning.
3. Fix export: export.mjs removes fieldsets before reconstructing answer choices, so question stems inside new fieldset legends are lost; it loads textbook.css only, omitting new course.css figure styles. Preserve stems, alternatives and readable diagrams in export; conceal solutions until explicitly revealed.
4. Align symbol toolbar with actual supported syntax. logic.mjs accepts uppercase propositional atoms and five connectives, not quantifiers, lowercase variables, entailment or derivation symbols. Separate notation entry from machine-checkable input; implement predicate exercises or label manual practice. Check existing lab-symbol controls for duplication. Conditional subproofs are taught but not implemented in the proof checker.
5. Version offline assets for release; current cache version is unchanged since earlier mobile revision. Current shell does not precache most chapter texts or LSAT question banks, so unvisited offline content is not guaranteed. Provide explicit offline download and coverage reporting, update/recovery test, and backup guidance.

## P1 — educational completeness
6. Perform full chapter-level scholarly edit on all 80 lessons (core first pass only; additional 30 LSAT lessons and 20 JD-Next lessons require review). Prioritize Ch 5–12 and 15–19. Define symbols at point of use; add worked steps, contrasting cases, philosophical context, and references. Fact-check examples and answer explanations; obtain independent review.
7. Replace one-question chapter checks with multi-item objective and constructed-response assessment; add 2–4 concept checks per substantive section as warranted, not sources/reference sections. Map each item to outcomes, include novel transfer and delayed retrieval, and provide distractor-specific explanations. Expand undersupplied LR families first: parallel reasoning, principle justification, point of agreement/disagreement (4 each). Assess RC, writing and JD-Next separately.
8. Add cumulative unit assessments and capstone rubric. Distinguish first-attempt accuracy, recent performance, distinct items and repeated attempts; separate academic proficiency from LSAT readiness. No unvalidated scaled-score prediction.
9. Verify official LSAC mapping: Q1 disagreement; Q2 method/analogy; Q3 inference; Q4 strengthen; Q5 flaw; Q6 principle justification; Q7 sufficient assumption; Q8 necessary assumption; Q9 resolve discrepancy; Q10 probabilistic parallel flaw. Current draft misses obvious direct links for chapters 23 (Q7), 28 (Q9) and 25 (Q5); Ch 13 assignment Q10 is related rather than strict formal fallacy. Use direct links only; avoid copying questions or explanations without permission. Add official RC and writing practice and record official results manually or via learner-authorized means. Distinguish fresh attempts from reused samples.
10. Continue visual audit; existing concepts/cards and demonstrations are present in every core chapter, but not every visual is an explanatory model. Add purpose-specific diagrams, accessible tables, interpretation prompts and text alternatives, then verify every rendered figure.
11. Implement a coherent learning sequence and chapter completion checklist: prerequisites, objectives, lesson, practice, mastery, optional official application, review. Improve resume-to-section and mobile navigation, avoid forced timing.
12. Expand spaced repetition and error journal integration using concept tags; add retrieval prompts and worked reasoning, not only definitions.

## P2 — consistency and durability
13. Align README, PROGRESS, INSTRUCTIONAL_REVIEW, AGENTS, PEDAGOGICAL_STANDARDS, LOGIC-CURRICULUM, UI labels and export naming with shared academic-first direction. Existing docs refer to older milestones; distinguish branch status and live status.
14. Establish versioned data schemas and content validation, link checks, licensing/attribution, per-question provenance, editorial status and review history. Test backups and portability. Browser storage is device-local, not cloud sync.
15. After these gates, consider additional academic modules (predicate proof, identity, relations, metalogic, argumentation theory) as optional extensions; do not expand scope at the expense of completing current lessons.

Official sources: https://www.lsac.org/lsat/taking-lsat/test-format/logical-reasoning/logical-reasoning-sample-questions ; https://www.lsac.org/lsat/prepare/official-lsat-practice-tests ; https://www.lsac.org/about/lsac-policies/lsac-candidate-agreement/2026-2027

## Exit criteria
No unresolved release-blocking functional issues; documented fresh test results; verified phone use and offline coverage for required academic content; complete chapter-outcome/assessment mapping; independently reviewed reasoning, answers and citations; verified source links and explicit licensing; no claims of validated mastery or exam score prediction without evidence.

## First corrective implementation
- P0.1: Added GitHub Actions Node/Chromium workflow and new browser regression cases for embedded attempts, responses, export, proof scope and offline coverage; includes 320px layout checks. Fresh full-suite result and native iOS review still pending.
- P0.2: New section checks persist in canonical attempts and written responses/self-assessments in existing notes keys; explicit retries, local storage notices, deferred feedback and error journal integration. No automatic open-response grading or concept-level remediation claimed.
- P0.3: Export now retains legend stems and choices, adds course styles and collapsible feedback; excludes response input controls. Browser verification pending.
- P0.4: Matched mobile symbol toolbar to supported propositional syntax, hid duplicate controls; added scoped conditional proof and tests for discharged assumptions. A direct runtime exercise of the new proof engine passed, including rejection of an inaccessible line. Predicate proof checking remains open.
- P0.5: Versioned offline cache and expanded precache inventory to include all 30 separately loaded LSAT lessons and known question-bank assets; Settings now checks cache coverage. Offline installation and device-level persistence still need testing.
- P1.9: Corrected sample assignments in chapters 23, 25 and 28 to LSAC Q7, Q5 and Q9 respectively. Other mapping and official RC/writing assignments remain open.
- Syntax checks of the changed JavaScript modules passed in a source-level execution environment before the final retry-control adjustment. No complete browser regression or physical-device result is claimed.
- Remaining priorities: complete P1 academic, assessment, visual, sequencing, and spaced retrieval work; P2 consistency and durability; review every lesson and question, verify all official mappings, and test before release. This is a technical stabilization increment, not resolution of the full audit.
