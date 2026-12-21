# Architecture

## Data flow

- Sync (`src/data/contentSync.ts`, on app open + Sync button): GitHub API `commits/main` → that commit's tree (recursive) = every `content/recipes/*.json` and `content/products/*.json` with its blob sha (2 API calls, no sign-in; GitHub allows 60 an hour without one). `core/syncPlan.ts` compares the shas with the phone's → downloads only new or changed files from raw.githubusercontent.com **by commit sha** (never a cached older copy), checks each with `core/parseContent.ts`, saves them in one transaction; files gone from GitHub are removed.
- A file that fails the check is skipped and listed under the recipe list; its older saved version (if any) stays. No network → the saved recipes stay and a note says so.
- Saved content is checked again when read (`recheckSaved`): a row saved under older rules is left out instead of crashing a screen. `CONTENT_CHECK_VERSION` (raise it when the checks change) makes the next Sync download and check every file again. A recipe that Sync replaces loses its cooking progress (step indexes may have moved).
- Screens read recipes live from `content_file` (`useRecipes`), so a Sync updates them at once.
- Leon's own data per recipe (verdict, picked for this week) is in `recipe_progress`, keyed by recipe id, separate from content: a Sync never touches it, and a recipe removed on GitHub keeps its row (for the backup). No row = "to try", not picked.
- The week's loop stage (`weekStage` setting: picking → shopping → cooking) decides the one next step the This week box offers. Kitchen answers (`kitchen_answer`) and shopping ticks (`shopping_tick`) are keyed by merged item (product id or name), so they survive app restarts and recipe changes.

## External systems

- GitHub: public repo `leonjovanovic/recipes`, branch `main` (`src/data/contentSource.ts`). Read only, no token.

## Decisions

- Content is stored as one checked JSON row per file (`content_file`: path, sha, kind, data), not split into tables: a few dozen recipes, the app reads whole recipes. Rejected: a table per field (more migrations for every format change).
- Sync status lives in a small store in `data/contentSync.ts` (`useSyncStatus`), not in screen state, so a Sync started anywhere shows everywhere and screens don't set state from effects.

- Built from the Spanish app's setup (Expo 58, Expo Router, SQLite/Drizzle, layers core/data/ui/features/app): same owner, proven on his phone.
- Content (recipes, products, store gems) lives in `content/` in this public repo and is downloaded by the app's Sync into SQLite, not bundled: new recipes need no new APK. Rejected: bundling like the Spanish app (APK per recipe), a gist for content (awkward for photos).
- Leon's progress goes to a secret gist (GitHub sign-in, gist scope only), like the other apps. Rejected: a private repo, which would need the `repo` scope (access to all his private repos).
