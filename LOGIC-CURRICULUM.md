# Logic & Reasoning Mastery

## Current integration checkpoint

Chapters 25–30 now have substantive worked explanations, 40 embedded untimed checks and 12 original five-option LR questions. The preceding applied reasoning release passed CI and merged as PR #19. Resume the next editorial increment at Chapter 31, with the [integration register](docs/INTEGRATION_REVIEW_2026-12.md) controlling scope and verification. The latest candidate is not yet a verified release.

## Mission
Prepare learners for the LSAT, JD-Next and law school. Teach logic, reasoning, reading and argumentation in proportion to their relevance to those purposes. The separate Philosophy Mastery repository is the home of general philosophy and advanced academic logic; do not expand those subjects here as independent ends. Preserve existing advanced resources as optional reference and retain all existing chapter IDs, routes, exercise IDs and browser storage keys.

## Recommended routes (shared material, not separate duplicate courses)

- **LSAT essentials:** Chapters 1–7 and 10 (ordinary-language foundations), 13–18 (informal and evidential reasoning), 20–29 (question methods), 31–44 (reading), and 45, 46, 49, 51 (writing essentials). Chapter 52 introduces task selection; use 54–57 for practice and review, 58–60 for optional examination rehearsal. Official LawHub practice complements original questions.
- **Supporting reference:** Existing advanced formal chapters and laboratories, Chapter 19 on abduction, and Chapter 30's applied capstone remain accessible for targeted review. Do not treat them as required prerequisites or expand them into an independent academic curriculum.
- **Legal education:** JD-Next and Law School Foundations remain separate optional tracks. GRE remains deferred.

These are recommendations, not prerequisites enforced by the software. All published chapter IDs remain accessible and every form of writing or timing remains voluntary. The official LSAT Argumentative Writing task itself requires an essay if the learner sits the examination.

## Shared sequence
1. Chapters 1–4: argument reconstruction, truth, validity, soundness, entailment and logical relationships.
2. Chapters 5–12: translation, connectives, conditionals, proofs, equivalences, quantification, syllogisms and countermodels.
3. Chapters 13–19: fallacies, induction, causation, probability, analogy and abduction.
4. Chapters 20–30: applied argumentation, assumptions, evidence, principles, disagreement and advanced reasoning. Develop critical reading and writing alongside these topics.
5. LSAT specialization: original exam-style questions throughout, separately labeled official LSAC resources, reading comprehension, writing and optional timed simulations.

## Chapter acceptance criteria
- State observable learning outcomes and prerequisites.
- Introduce intuitive examples before precise definitions; justify distinctions and explain intermediate steps.
- Include contrasting examples, counterexamples, misconceptions and philosophical or legal applications (hypothetical law must be labeled).
- Provide guided and independent objective practice. Offer optional constructed responses with worked solutions or rubrics when they help learners articulate reasoning.
- Include original LSAT-style applications when appropriate; do not imply all academic logic topics are tested. Clearly separate official linked material from original questions.
- Offer cumulative retrieval practice and a chapter check. Recommend review and delayed attempts on unfamiliar examples. Practice results do not control access to later chapters.
- Untimed learning is the default. Timed simulations are a separate optional exam-readiness activity.
- Cite reliable academic sources; review notation, validity, answer uniqueness, accessibility and mobile layout.

## Release gates
Audit existing content before rewriting. Preserve deep links and local progress compatibility; run existing automated tests and browser regressions. Independently review content before claiming academic validation. No new accreditation or LSAC endorsement claims.

## Applied reasoning continuation (candidate)

Chapters 20–24 received extended worked instruction and 20 new embedded checks. Thirty-eight original LR items and two reading sets with fourteen questions add separate transfer practice. A second full-length original practice form follows the announced August 2027 format. Resume at Chapter 25; consult [the candidate review register](docs/APPLIED_REASONING_REVIEW_2026-12.md). The preceding checkpoint below describes the earlier published release.

## Current editorial checkpoint

The published platform contains 86 lessons. The December 9 review read and substantively revised Chapters 1–19 and added 89 original objective applications; 67 lessons await that new full-reading pass. Current counts and verified functionality are in [COMPLETION_AUDIT.md](COMPLETION_AUDIT.md); chapter-specific limitations and the continuation point are in [the December editorial register](docs/EDITORIAL_REVIEW_2026-12.md). The implementation notes below describe earlier stages and are retained as development history.

## Initial implementation status (historical)
Initial branch adds pathway guidance and academic-first naming to the core textbook. Full chapter revision, assessment expansion, platform navigation integration, regression tests and independent review remain outstanding.

## Mandatory phone-only completion standard
Every required lesson, exercise, proof, assessment and progress-management task must work without a mouse, hardware keyboard or desktop browser. Provide touch targets of at least 44 CSS pixels where practical, visible focus, accessible labels, logical reading order and symbol entry for formal notation. Avoid page-wide horizontal scrolling; allow explicitly labeled local scrolling for wide tables. Use untimed practice by default. Keep browser-local progress compatible and offer backup/export. Verify at 320, 390 and 430 CSS-pixel widths and on physical iOS Safari before claiming complete mobile support. Test installed-mode launch, offline lesson availability and update recovery. External official LSAT simulations may require a desktop and are not required for academic completion.

Initial mobile implementation: symbol-entry controls for existing propositional logic labs and formula comparison, responsive control CSS, and updated offline shell. Physical-device testing, full offline coverage and course-wide accessibility audit are still required.

## Editorial standard: teach, do not summarize
Write for an intellectually capable adult without assuming subject knowledge. Start each major concept with a concrete problem, then introduce the technical name, precise definition, explanation of why the reasoning works, worked example, and contrasting failure case. Explain symbols before use and justify each proof line. Use coherent prose rather than disconnected glossary entries. Keep paragraphs manageable on phones; distinguish academic concepts from exam shortcuts. Offer optional constructed responses when feedback can help learners diagnose mistakes. Do not inflate word counts with repetition or claim mastery based on reading alone. Audit factual and mathematical claims, examples, notation and source links. Preserve exercise IDs, links and browser state. Chapter 8 is the initial formal-logic revision under this standard; the remainder requires individual editorial review.

## Scholarly voice and intellectual depth (approved editorial direction)
Assume no prior knowledge of the subject, but never underestimate the intellectual capacity of the reader. Write in the voice of an accessible university philosophy textbook, not a casual tutorial, compressed study guide, or unnecessarily opaque treatise. Establish the intellectual significance of a chapter before introducing examples. Develop each major concept through three connected layers: intuitive understanding, precise academic characterization and philosophical investigation where appropriate. Define unfamiliar terms when introduced; explain the rationale for distinctions and formal rules. Use ordinary examples to illuminate abstractions, then progress toward philosophical, scientific and legal applications. Distinguish contested theoretical claims from established formal results; identify the framework and cite reliable scholarship where appropriate. Avoid both excessive informality and ornamental academic jargon. Keep coherent, phone-readable paragraphs, worked reasoning, untimed practice and explanatory feedback. Chapter 1's revised introduction and discussion of formal, pragmatic and rhetorical perspectives serve as an initial stylistic benchmark; later chapters, including Chapter 8, must be reviewed against the same voice standard. Do not equate greater length with greater quality.

## Assessment development standard
Target 2–4 concept checks per substantive instructional section, 3–5 guided exercises, 10–15 independent academic exercises, 5–10 original LSAT-style items where appropriate, and 10–15 mastery items per chapter, with cumulative unit review. These are development targets, not validated thresholds; avoid duplicate questions and artificial quotas. Use constructed responses, proof and countermodel tasks, and explanatory feedback alongside multiple choice. Track academic and LSAT practice separately; default to untimed study and allow nonblocking remediation. Use official LSAC questions via direct links and verified question numbers; do not reproduce LSAC copyrighted question text or explanations without permission. Official assignments need not exist for every formal academic concept. Clearly distinguish direct skill matches from related practice and reused cumulative questions. First implementation adds 30 original multiple-choice checks and 30 constructed-response prompts across core chapters, plus official resource guidance. Section-wide coverage, adaptive scoring, persistence, expanded banks and testing remain pending.
