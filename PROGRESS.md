# v5.0 migration progress

The migrated LSAT application is live at [Law School Mastery](https://noumena000.github.io/Law-School-Mastery/) and passed local regression tests. See [migration](MIGRATION.md) for publication status. The LSAT inventory below is the verified count inherited from the merged source.

| Workstream | Status | Current result |
| --- | --- | --- |
| Audit and preservation | Tested | Baseline recorded and all 30 original chapter articles preserved. Original fragment routes and journal were tested. The baseline uses 30 original LR questions and 12 questions on four laboratory passages. Earlier audit counts conflated the surrounding explanation markup with additional items. |
| Curriculum | Implemented and internally reviewed | 60 chapters total. Parts VI–VIII add 30 lessons with worked examples, guided practice and independent practice. All 60 chapters have recorded mastery checks. The existing five parts retain their original titles, source bodies and numbering. |
| LR bank | Tested, expansion in progress | 111 bank questions, comprising 30 inherited and 81 newly authored questions. This checkpoint adds 60 questions. All 17 families are represented. |
| RC laboratory | Tested, expansion in progress | 20 passage sets, including six comparative pairs, and 86 questions. Four sets and 12 questions are inherited. This checkpoint adds seven sets with 47 questions. |
| Writing workshop | Tested | 20 original scenarios and two annotated model essays. Drafts, notes, revision snapshots and text export work locally. |
| Flashcards and journal | Tested | 47 original cards. Review, suspension, interval preference, error editing and data export are implemented. |
| Logic laboratory | Tested | Existing tools retained, with extracted and tested propositional logic and a separate equivalence comparison. Predicate expressions remain a teaching topic and are outside the live parser grammar. |
| Study planning and analytics | Implemented | Editable study sequences, actual viewed-chapter and assessment counts, practice results, notes, errors and progress. Mastery estimation, study-time tracking and precise reading-position recovery remain open. |
| Exam engine | Tested, forms in progress | One full-length four-section form containing 102 questions (77 counted), two short format rehearsals, and untimed or timed custom LR, RC and mixed sessions. The August 2027 format still has a short rehearsal only. |
| Accessibility and mobile | Tested in Chromium | Automated audits, keyboard spot checks and layout checks at 375, 390, 430, 768 and 1366 pixels. Native iPhone Safari and screen-reader testing remain open. |
| Portable formats | Implemented | Standalone HTML, plain-text glossary, generated PDF and EPUB 3. The textbook formats carry all 60 static mastery checks with answer rationales. |
| Offline | Tested | Versioned course-scoped caching and reopening a previously visited chapter offline. Device installation behavior remains to be checked. |
| Production | Pages migration verified locally and on the public site | Existing GitHub Pages course remains available. Development changes are staged for review on the dedicated branch. |

## Track inventory

| Track | Chapters | Status |
| --- | ---: | --- |
| LSAT Mastery | 60 | Migrated; 60 checks, 111 LR questions, 20 RC sets including 6 comparative and 86 questions, 20 writing scenarios, 47 flashcards, 1 full-length exam and 2 short rehearsals |
| JD-Next Preparation | 0 | Planned; independent case-briefing and contract curriculum follows deployment verification |
| Law School Foundations | 0 | Planned |
| GRE Mastery | 0 | Planned |
| Admissions explorer | 0 institution records | Planned; use official institutional sources and date the policies |

## Next checkpoint

Develop the first JD-Next case-briefing lessons and laboratory using verified public opinions and original fictional exercises. Continue building the outstanding LSAT question banks and full-length examinations.

## Outstanding LSAT work

1. Expand and separately review the source bank. The remaining numeric targets are 389 LR questions, 20 passage sets including four additional comparative sets, and 114–214 RC questions. Write new stimuli with varied argument structures, domains and distractor mechanisms. Flag demanding content for a second independent reader.
2. Build the first August 2027 full-length form. Reserve 64 unused LR items and six exam-size RC sets. If the five shorter legacy LR items remain outside fixed forms, 52 more LR questions and three more exam-size passage sets are needed for that form. Three unused sets already offer 7, 7 and 6 questions. Pair the additional sets to reach 27 counted questions across four sets and 13 unscored questions across two. Then continue toward five disjoint forms total. Validate allocations, item order, leakage, timing and non-reuse.
3. Revisit Parts I–V for crosswalk objectives and richer terminology, using the new recorded mastery checks as an entry point. Improve writing focus controls, paragraph highlight granularity, reading positions, assessment history and configurable intermission rules.
4. Perform independent academic review and native Safari/iPhone plus assistive-technology testing. Rebuild exports after content changes.
5. Complete the release review and merge to the Pages publishing branch. Verify the live existing course URL, bookmarked fragment links, absence of scope collisions and same-origin local data preservation.

[Implementation plan](IMPLEMENTATION_PLAN.md) · [Content review](CONTENT_VALIDATION.md) · [Test report](TEST_REPORT.md)
