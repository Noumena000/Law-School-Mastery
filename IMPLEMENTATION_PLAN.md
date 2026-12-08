# Law School Mastery roadmap

## Full curricular revision sequence

1. Establish the Chapter 1 benchmark, then revise LSAT 2–4 and JD-Next 2–6 with integrated feedback and case reading.
2. Revise LSAT 5–12 and JD-Next 7–9, sequencing translation, proof, authority and analogy before advanced application.
3. Revise remaining LSAT reasoning and JD-Next contract lessons with their laboratories, flashcards and practice cases.
4. Revise reading and writing with annotated passages, competing interpretations, incremental writing practice and model analyses.
5. Review independent practice and realistic simulations separately. Audit the remaining assessments, glossary, study guide and interface text. Track and publish each tested increment.
6. Use the [reusable standard](docs/REUSABLE_PEDAGOGICAL_STANDARD.md) from first draft in future Law School Foundations, GRE and shared engine projects.

## Instructional expansion

The permanent [pedagogical standards](PEDAGOGICAL_STANDARDS.md) and [development instructions](AGENTS.md) apply to every track. Use the [chapter-specific review register](INSTRUCTIONAL_REVIEW.md) to sequence revisions. Chapter 1 establishes the template. Apply it first to the LSAT reasoning prerequisites in chapters 2–4 and the JD-Next judgment-reading and briefing sequence in lessons 2–6. Continue through the remaining chapters. Record validated examples and completed editorial reviews by chapter.

## v5.1 · JD-Next development

1. **Tested baseline.** Start from migration commit `c82d9df9a492eeccfadcebdef4aed4832929f7e0` and keep the public LSAT track intact.
2. **Implemented.** Use the public JD-Next sequence to organize an original 20-chapter textbook, an eleven-opinion casebook, lesson checks, writing exercises and case-briefing laboratory.
3. **Implemented.** Reuse the current practice, writing, flashcards, error journal and backup infrastructure with namespaced identifiers. Persist the active JD-Next examination session separately from the LSAT session.
4. **In progress.** Expand the inventory to 200 original questions, 50 hypotheticals and 100 cards. Review item keys and distractors with an independent contracts instructor before assigning questions to fixed forms.
5. **Pending.** Develop the first unofficial 100-item form and full section sequence, including the separate writing workflow and intermission. Confirm official timing before offering a named format preset. Add two more non-overlapping forms when the bank supports them.
6. **Pending.** Add printable and EPUB editions for this track, expand model analysis annotations and test with native Safari and assistive technology.

# Law School Mastery v5.0 roadmap
1. Publish the tested standalone migration to the separate public repository and verify live Pages. Add the approved legacy-site notice afterward.
2. Extend the track registry with namespaced chapter and assessment identifiers, search, and track-aware progress. Keep existing LSAT identifiers.
3. Build JD-Next supplementary preparation first. Verify public judicial opinions, distinguish holding and dicta, and build a briefing laboratory and original contract hypotheticals.
4. Expand the LSAT banks and forms toward the existing targets, continuing independent editorial and access review.
5. Develop Law School Foundations with verified jurisdiction-specific sources and GRE Mastery with unofficial original practice.
6. Build and verify the admissions explorer from institutional policies. Separate acceptance, permission to consider, standalone eligibility, and other admissions conditions.

The following prior implementation plan remains as the LSAT audit record.

# LSAT Mastery 4.0 implementation plan

## Baseline audit

The course at `4db8beb2a8d928dca6fbfeb1c625dcd7e69f2c4e` consists of one 359,342-byte UTF-8 HTML file. It embeds its styles, scripts and teaching material, uses no runtime libraries and uses the parent site's favicon. The development branch is `codex/lsat-mastery-v4`. The four course commits document the initial textbook, the mobile and official-practice upgrade, the laboratory, and the routing fix.

| Area | Inventory and implications |
| --- | --- |
| Curriculum | 30 articles with stable `#ch1`–`#ch30` IDs and ten section links per article. Existing Parts I–V reflect a different sequence from the proposed outline. Retain titles, numbering, exercises and links. Add reading, writing and examination chapters as Parts VI–VIII. |
| Practice | 30 five-option chapter questions and 30 guided exercises. The lab contains four passages with 12 questions, plus five proof and five countermodel cases. The original interaction reveals explanations. It does not score or persist attempts. |
| Formal reasoning | 30 embedded demonstrations, a propositional formula/truth-table tool, five direct proof exercises, five countermodel cases, passage drills and mixed drills. The parser accepts uppercase propositional atoms, with a maximum of five distinct atoms per tool operation. Proof checking supports the listed direct inference rules. |
| Navigation | Hash-based article and section routing, global contents, previous/next links, glossary, textbook search, bookmarks, bibliography and official links. Initial load eagerly builds the full-text search index and initializes all demos. |
| Accessibility | Skip link, focus transfer, mobile contents panel, theme, font family and size controls, form labels and some live status. The current print CSS reveals all articles. Verify route, focus, overflow and print behavior before changing it. |
| Persistence | JSON local storage under `lsatlogic:` for `marks`, `journal`, `last`, `theme`, `size`, and `readingfont`. Preserve legacy keys and include them in the portable export. |
| Gaps | No writing workshop, integrated assessment scores, timers, import, configurable examination formats or administrative reference for 2027. Legacy conclusions and distractors require editorial review before any fixed exam uses them. No repository license file was found. |
| Production | The existing course URL returned HTTP 200. Baseline main remains the recoverable original. |

## Official sources verified December 7, 2026

- [LSAC specifications](https://www.lsac.org/lsat/register-lsat/accommodations/specifications-lsat-and-lsat-argumentative-writing) and [question types](https://www.lsac.org/lsat/prepare/types-lsat-questions) establish four 35-minute sections, with two scored LR, one scored RC, one variable unscored section and a break after section two.
- [August 2027 announcement](https://www.lsac.org/lsat-will-look-little-different-starting-august-2027) establishes RC first (52 minutes, 40 questions, 27 scored), followed by two LR sections (45 minutes, 32 questions and 25 scored each). The two breaks are 10 minutes each. RC pretesting is grouped by passage.
- [LSAT Argumentative Writing](https://www.lsac.org/lsat/about/lsat-argumentative-writing) is separate and unscored. Standard practice settings are 15 minutes of analysis and 35 minutes of writing, with optional early transition after five minutes.
- [LSAC](https://www.lsac.org/lsat) and [LawHub](https://lawhub.lsac.org/) are the official preparation and administration authorities.

## Roadmap

1. Preserve baseline and write this inventory before editing the application.
2. Extract reusable logic and styles. Extend the hash router and navigation, retain the original textbook and augment it with on-demand curriculum and practice data.
3. Build reading, writing and advanced preparation chapters, using original examples, verified references and explicit mastery checks.
4. Create scored original practice, passage tools and writing prompts. Inventory inherited exercises separately and track academic review independently of software validation.
5. Add local progress, flashcards, error journal, planner and accessible study controls.
6. Add resumable examinations driven by format and form data. Gate full forms on sufficient suitable content.
7. Verify content integrity, algorithms, storage, timed transitions and representative mobile routes. Report editorial and accessibility limitations.
8. Commit scoped changes and verify the deployment status. Keep the incomplete curriculum and remaining targets visible in the release report.

## Preservation crosswalk

Parts I–V retain their original numbering so earlier links remain meaningful. The topic arrangement differs from the requested conceptual outline.

| Topic group | Preserved location |
| --- | --- |
| Arguments, validity, entailment and relationships | Chapters 1–4 |
| Translation, connectives, conditionals, inference and equivalence | Chapters 5–9 |
| Quantifiers, syllogisms, validity and countermodels | Chapters 10–12 |
| Fallacies, induction, causation, probability, analogy and abduction | Chapters 13–19 |
| Argument structure, LR families and competing judgments | Chapters 20–29 |
| Integration and transfer | Chapter 30 |
| Reading including contextual interpretation and comparative reading | Chapters 31–44 |
| Argumentative Writing | Chapters 45–51 |
| Exam preparation, review and readiness | Chapters 52–60 |

The post-audit DOM inventory distinguishes the 30 original LR items and 12 original philosophical passage questions from their nested explanation and reflection controls. [Progress](PROGRESS.md) carries the current verified inventory and continuation point.
