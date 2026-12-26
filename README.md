# Law School Mastery

*LSAT preparation, JD-Next, and law school foundations*

LSAT & Legal Reasoning Mastery is the core admissions-preparation textbook. It teaches the logical and analytical skills relevant to the LSAT and legal reasoning; existing advanced formal resources remain supplementary references. General philosophy and advanced academic logic development belong in the separate [Philosophy Mastery](https://noumena000.github.io/Philosophy-Mastery/) project. JD-Next Preparation supplements the official program with 20 original lessons, a casebook, briefing and writing editors, and unofficial practice. Law School Foundations offers six introductory lessons with objective practice. GRE development is deferred; the legacy direct route remains available. [Open the course](https://noumena000.github.io/Law-School-Mastery/) · [Open JD-Next](https://noumena000.github.io/Law-School-Mastery/#jd-next) · [Development progress](PROGRESS.md)

Open the textbook or choose an untimed practice activity. The Logical Reasoning bank, Reading Comprehension laboratory, writing workshop and practice examinations use original unofficial materials. Visit [LawHub](https://lawhub.org/) for official test material and scaled results. This independent course is unaffiliated with LSAC.

## Assessment quality and score interpretation

Original practice is formative. A December 2026 audit found a substantial answer-length cue in the banks. Do not infer LSAT readiness or a scaled score from original question accuracy. Use fresh official LawHub PrepTests for readiness; see [assessment integrity register](docs/ASSESSMENT_INTEGRITY.md). Editorial difficulty labels are not calibrated.

## Instructional development

The [permanent pedagogical standards](PEDAGOGICAL_STANDARDS.md) govern all tracks. The [instructional review register](INSTRUCTIONAL_REVIEW.md) records chapter-level review and the next revision for each published lesson. [Development instructions](AGENTS.md) apply the standards to future contributions.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open `http://localhost:8000/`. Runtime assets use relative URLs and native ES modules. No server-side code, third-party scripts or API keys are required.

Run `node --test tests/*.test.mjs` for content, storage and engine checks. Run `python3 tests/browser.py` with Python Playwright and Chromium for browser tests. Set `LSAT_CHROMIUM` to a locally installed Chromium executable if needed. The browser test starts a local server with the project prefix and a separate legacy-course fixture. Run `python3 tests/mobile_webkit.py` with Playwright WebKit for iPhone-sized layout and touch checks.

## Course data

| Source | Contract |
| --- | --- |
| `index.html` | Legacy chapter articles and original fragment IDs. Keep the article IDs, their numbered subsection IDs and original source anchors stable. |
| `content/index.json` | New chapter manifest with stable `id`, `title` and numeric `part`. Optional `readingPractice` identifies an original practice set. Optional `status: "in-development"` shows an "In development" label in the menus, on the chapter page and in the exported textbook; remove it when the chapter is finished. |
| `content/chapters/NN.txt` | First row contains number, title, prerequisite numbers and reference IDs separated by ` | `. Sections start with `## `. Each prose line is a paragraph. A line starting with `:: ` is an explanation shown after the learner opens it. Reference descriptors live in `scripts/app.mjs`. |
| `data/*lr.json`, `data/logical.json` | An LR record has `id`, `chapter`, `family`, `difficulty`, `stimulus`, `stem`, ordered `choices`, a zero-indexed `answer` and same-order `explanations`. Items can also record `skills`, `hint`, `trap` and `formal`. Difficulty is an editorial estimate. |
| `data/*rc.json`, `data/reading.json` | Each set has an `id`, `title`, `groups` of titled passages with paragraph strings, thesis and viewpoints, one `analysis` entry per paragraph, and question records with paragraph `evidence`. IDs are unique across both banks and assessments. |
| `data/writing.json` | Original scenario ID, title, context, perspectives and task. Optional model paragraphs each include text and the move illustrated. |
| `data/jd-next/*.json` | Stable `jd-` IDs for chapters, cases, questions, branching hypotheticals, flashcards and verified sources. Open `#jd-next` for the eight-week sequence, casebook links and standalone HTML export. |
| `data/flashcards.json` | Stable ID, prompt, answer, worked example and chapter ID. |
| `data/exam-formats.json` | LSAC-aligned formats, verification date, writing settings, section order and lengths, question counts, counted questions, passage allocation and intermissions. |
| `data/exam-forms.json` | Fixed form ID/title, referenced format, short-form status and ordered sections with question IDs and counted subsets. Use whole RC passages and keep the pretesting designation out of the active UI. Current-format form sections may set a local type and counted subset so the variable section can move. |

## Progress and privacy

The platform uses `lawschoolmastery:state:v1` for progress and `lawschoolmastery:textbook:` for preferences, bookmarks and the original journal. On the shared GitHub Pages origin it copies compatible LSAT records from `lsatmastery:v1` and `lsatlogic:` without changing those keys. Both backup formats are accepted. The settings import validates the payload and requests confirmation before replacement. Reset removes the new platform’s progress key and keeps the migration marker to avoid automatically restoring cleared records. Original journal changes use their own existing controls. Data is local to the browser and does not automatically sync across devices. Back up long drafts and sessions before clearing browser data. The application has no accounts, external analytics, or external AI dependencies.

The exam engine stores a section deadline, section index, cursor, selected answers and flags. A running timer counts wall time while a tab is closed. If it expires while the browser is closed, the engine transitions when reopened. Answer keys and explanations are withheld until the final section is locked. Practice timings and reports are educational settings and raw item-level results.

Under the GitHub Pages course path the service worker precaches the site shell, lesson files, practice banks and JD-Next resources. Open **Settings** and choose **Check offline coverage** after the worker starts controlling the page. External official resources require a network connection. Close all course tabs to let a waiting update activate. Standalone textbook HTML is available as a portable copy.

## Textbook editions

Use **Textbook** to download standalone HTML and the glossary. The standalone textbook includes the mastery checks and answers as non-interactive practice. Use a chapter’s **Print chapter** control for individual printing. To build the PDF and EPUB too, install Python Playwright, Chromium and Pandoc, then run `python3 scripts/build_editions.py /path/to/output`. The build opens the same course export, prints a tagged PDF and builds a chapter-split EPUB 3. Build outputs are separate from the source tree. Review the EPUB in the actual target reader when changing its structure.

## License

- **Course content** (lessons, practice questions and explanations, reading passages, case analyses, flashcards, writing prompts, review documents, and the standalone HTML, PDF and EPUB editions built from them) is licensed under [Creative Commons Attribution 4.0 International](LICENSE-CONTENT) (CC BY 4.0). You may share and adapt it for any purpose, including commercially, if you give credit, link to the license and indicate whether you made changes.
- **Code** (the application scripts, service worker, stylesheets, and the build and test scripts) is licensed under the [MIT License](LICENSE).

The license follows the kind of material, not the file extension. Course content is stored as text, JSON and HTML files in this repository, and both licenses ask for attribution.

Suggested attribution: "Law School Mastery by Benjamin Moss, https://github.com/Noumena000/Law-School-Mastery, licensed under CC BY 4.0."

LSAT® is a registered trademark of the Law School Admission Council, Inc. (LSAC). The names LSAT, LawHub and JD-Next belong to their respective owners and are used here only to identify the examinations and programs this course prepares for. This course is independent. It is not affiliated with, sponsored or endorsed by them, and this license grants no right to use their names or marks. Practice material here is original and unofficial; use LawHub for official test material.

External works that the course links to, such as court opinions and casebooks hosted elsewhere, Stanford Encyclopedia of Philosophy entries and official LSAC pages, are not part of this repository and remain under their own terms. Case entries summarize and analyze judicial opinions in the author's words and link to the opinions. The references are linked and original teaching material is authored for this course.

Much of the drafting and editing in this repository was done with AI assistants under the author's direction. [CONTENT_VALIDATION.md](CONTENT_VALIDATION.md) records what has and has not been reviewed, and independent expert review has not been performed.


## Independent GitHub Pages

Publish `main` from `/(root)` in the new repository’s Pages settings. The included `.nojekyll` serves the static files directly. The application uses relative asset URLs. Do not place the notice on the old site until the project site, chapter fragments, question loading and service-worker scope have been verified live.
