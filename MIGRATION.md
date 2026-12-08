# Law School Mastery migration

## Source and checkpoint

The public source is [Noumena000/Noumena000.github.io](https://github.com/Noumena000/Noumena000.github.io), path `courses/lsat-logic/`, main commit `888a882078680b5e3b81d1cb311c423017a8dd8a`. GitHub reported PR #13 merged at that commit. The development branch was at `66b8e7ae19a483abe8c2e56b617b8f5bcc4e621f` and its course tree matched main. No newer LSAT branch or differing course work appeared among the advertised refs.

A separate temporary clone was filtered to the course subdirectory and cloned again into the standalone working repository. The extracted checkpoint `f9b6d96f6f8068bd80781c34d49057d08e8879c4` has eight relevant commits and an identical tree to the 64 files in the original course directory. Filtering changes commit identifiers. All original remote references were left intact. The local migration checkpoint is also available as branch `migration/verified-source`.

The original website is a public Pages site on the main repository. Its unrelated workflow and site files were excluded. The former parent-directory favicon was replaced by an existing course icon. The former parent-directory link now points explicitly to the existing course catalog. The source has no explicit license file or GitHub-detected license. The migration introduces no new licensing terms or redistribution grant.

## Functionality and data

The inventory is in [PROGRESS.md](PROGRESS.md). Existing chapter and fragment IDs, item IDs, text, answer explanations, exam forms and assessment assets are preserved. The track registry adds the platform entrance and identifies the other three curricula as planned.

The legacy application uses no IndexedDB. It stores learning progress in `lsatmastery:v1` and the original journal, numeric bookmarks, display preferences and last chapter under `lsatlogic:`. The migration reads those keys and writes only `lawschoolmastery:state:v1`, `lawschoolmastery:textbook:` and the versioned migration checkpoint. Valid records copy into missing destination keys; existing destination data takes precedence. A successful copy prevents reimport, and a reset records the checkpoint before clearing platform progress. Invalid legacy data remains in its source key. Browser restrictions, absent records, or cross-device use can be handled through **Settings → Export progress** in the legacy course and **Settings → Import backup** in the new one. The original journal’s standalone text export remains available separately.

The worker registers only at the project path `/law-school-mastery/`. Its cache cleanup matches only the new application’s own version prefix. The legacy path and other same-origin caches were represented separately in local tests. Offline use requires opening a resource online at least once.

## Publication

The intended independent repository is `Noumena000/law-school-mastery`. Set Pages to publish `main` from the repository root. The course has no backend and includes `.nojekyll`. Until GitHub repository creation and Pages configuration can be completed in an authenticated session, the production migration remains pending. The original public site was reachable and still served its LSAT Mastery title. The legacy expansion notice is conditional on live verification.

See [TEST_REPORT.md](TEST_REPORT.md) for actual local results and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for the next phases.
