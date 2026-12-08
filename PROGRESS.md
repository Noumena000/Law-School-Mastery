# v4.0 progress and continuation

This branch is an implemented development edition. The complete v4.0 release criteria still include expanded original banks, editorial review and production deployment.

| Workstream | Status | Current result |
| --- | --- | --- |
| Audit and preservation | Tested | Baseline recorded and all 30 original chapter articles preserved. Original fragment routes and journal were tested. The baseline uses 30 original LR questions and 12 questions on four laboratory passages. Earlier audit counts conflated the surrounding explanation markup with additional items. |
| Curriculum | Implemented and internally reviewed | 60 chapters total. Parts VI–VIII add 30 lessons with worked examples, guided practice, independent practice and recorded mastery checks. The existing five parts retain their original titles and numbering. |
| LR bank | Tested, expansion in progress | 51 bank questions, comprising 30 inherited and 21 new questions. All 17 families represented. |
| RC laboratory | Tested, expansion in progress | 13 passage sets, including four comparative pairs, and 39 questions. Four sets and 12 questions are inherited. The nine new sets have 27 questions. |
| Writing workshop | Tested | 20 original scenarios and two annotated model essays. Drafts, notes, revision snapshots and text export work locally. |
| Flashcards and journal | Tested | 47 original cards. Review, suspension, interval preference, error editing and data export are implemented. |
| Logic laboratory | Tested | Existing tools retained, with extracted and tested propositional logic and a separate equivalence comparison. Predicate expressions remain a teaching topic and are outside the live parser grammar. |
| Study planning and analytics | Implemented | Editable study sequences, actual viewed-chapter and assessment counts, practice results, notes, errors and progress. Mastery estimation, study-time tracking and precise reading-position recovery remain open. |
| Exam engine | Tested, forms in progress | Two fixed short rehearsals, one for each official structure, and untimed or timed custom LR, RC and mixed sessions. Zero full-length forms. |
| Accessibility and mobile | Tested in Chromium | Automated audits, keyboard spot checks and layout checks at 375, 390, 430, 768 and 1366 pixels. Native iPhone Safari and screen-reader testing remain open. |
| Portable formats | Implemented | Standalone HTML, plain-text glossary, generated PDF and EPUB 3. |
| Offline | Tested | Versioned course-scoped caching and reopening a previously visited chapter offline. Device installation behavior remains to be checked. |
| Production | Pending release | Existing GitHub Pages course remains available. Development changes are staged for review on the dedicated branch. |

## Continuation order

1. Expand and separately review the source bank. The remaining numeric targets are 449 LR questions, 27 passage sets including six additional comparative sets, and 161–261 RC questions. Write new stimuli with varied argument structures, domains and distractor mechanisms. Flag demanding content for a second independent reader.
2. Assemble up to five full-length fixed forms only after enough distinct items have survived editorial review. Validate exact counted/unscored allocations, whole RC passage assignments, placement variation where permitted, time, leakage, and non-reuse.
3. Revisit Parts I–V for crosswalk objectives, richer terminology and tracked mastery checks. Improve writing focus controls, paragraph highlight granularity, reading positions, assessment history and configurable intermission rules.
4. Perform independent academic review and native Safari/iPhone plus assistive-technology testing. Rebuild exports after content changes.
5. Complete the release review and merge to the Pages publishing branch. Verify the live existing course URL, bookmarked fragment links, absence of scope collisions and same-origin local data preservation.

[Implementation plan](IMPLEMENTATION_PLAN.md) · [Content review](CONTENT_VALIDATION.md) · [Test report](TEST_REPORT.md)
