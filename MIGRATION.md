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

The independent public repository is [Noumena000/Law-School-Mastery](https://github.com/Noumena000/Law-School-Mastery). The course is on `main`. Each extracted snapshot was replayed through GitHub and verified against its local file tree. The replay retains course changes and messages. Its commit IDs and GitHub author/timestamp metadata differ from the extracted history held in the migration bundle.

GitHub Pages publishes `main` from `/(root)`. The [verified production site](https://noumena000.github.io/Law-School-Mastery/) uses the capitalized repository name. The lowercase project URL returned HTTP 404. The course includes `.nojekyll` and uses repository-relative URLs. The legacy course stays at its original URL. The expansion notice was verified live after [the link-only change](https://github.com/Noumena000/Noumena000.github.io/commit/9ed8b48f63b2703431b1f71f44e3b69dede03697).

| Extracted Git commit | GitHub replay commit |
| --- | --- |
| `998f1d7b52a46bf41f94c5e1c1c3bf9b7bfc087f` | `604e379dc68fc7cc2ddf1d4648fee1dc8cb20941` |
| `e7e351ea4e311c696a8ef408c808addf76e72d59` | `4b1d6f6832667fca98bab440edb702c33d5c86b1` |
| `1d6e6f9439aecc2131ff1b86757b68705e1a4d79` | `7921b1ae3ba27d333dff23fbf5c3b2f05a2c1d76` |
| `742a33d9eed99d3183c1f3576b2e1c2a17c5221a` | `984755d2de24fc164121634c654eb5c1de2411c3` |
| `481e4816875f8d7109a22a1429597931dd693f2a` | `d47028f00705df337d18f7aa615cd7f23e33962d` |
| `be8a773099f67cac63147164120bb9b1eef10adc` | `8d48a5b30a41a0304cd4075c3db5b5bbb5966462` |
| `cd58d85d8896dd95e5b7241c699ec373f943979d` | `5200d79dcbc2b83269cd1723bd146fdd85ec3628` |
| `f9b6d96f6f8068bd80781c34d49057d08e8879c4` | `21cea875db2f8a4b4b896d10a72b571a485a7ce8` |
| `5e8ecae44d7da309eb03980eedfb372ca61970b2` | `d840b30091d290fef8a184264a0cd9306c4fb36b` |

See [TEST_REPORT.md](TEST_REPORT.md) for actual local results and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for the next phases.
