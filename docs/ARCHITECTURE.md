# Architecture

## Data flow

- Sync (`src/data/contentSync.ts`, on app open + Sync button): GitHub API `commits/main` → that commit's tree (recursive) = every `content/recipes/*.json` and `content/products/*.json` with its blob sha (2 API calls, no sign-in; GitHub allows 60 an hour without one). `core/syncPlan.ts` compares the shas with the phone's → downloads only new or changed files from raw.githubusercontent.com **by commit sha** (never a cached older copy), checks each with `core/parseContent.ts`, saves them in one transaction; files gone from GitHub are removed.
- A file that fails the check is skipped and listed under the recipe list; its older saved version (if any) stays. No network → the saved recipes stay and a note says so.
- Saved content is checked again when read (`recheckSaved`): a row saved under older rules is left out instead of crashing a screen. `CONTENT_CHECK_VERSION` (raise it when the checks change) makes the next Sync download and check every file again. A recipe that Sync replaces loses its cooking progress (step indexes may have moved).
- Screens read recipes live from `content_file` (`useRecipes`), so a Sync updates them at once.
- Leon's own data per recipe (verdict, picked for this week) is in `recipe_progress`, keyed by recipe id, separate from content: a Sync never touches it, and a recipe removed on GitHub keeps its row (for the backup). No row = "to try", not picked.
- The week's loop stage (`weekStage` setting: picking → shopping → cooking) decides the one next step the This week box offers. Kitchen answers (`kitchen_answer`) and shopping ticks (`shopping_tick`) are keyed by merged item (product id or name), so they survive app restarts and recipe changes.
- Product photos: after every Sync, `data/productPhotos.ts` downloads each product's `photo` into the app's document folder (`product-photos/<id>-<code of the link>.img`, so a changed link is a new file) and deletes files no product needs. Rows show the saved file, or the web link until it is saved; a failed download is tried again at the next Sync. Kitchen check rows show a 48 px photo, shopping list rows an 80 px photo on the right; tapping one opens `ui/PhotoViewer` (full size, name, label, note, link).
- Timer alerts: while cooking mode is open (`features/cooking/useTimerAlerts.ts`, which also keeps the screen on), `core/timerAlerts.ts` works out one alert per running timer (ring time, "ready" line, "Now: <next step>") from the planned steps, and `data/timerNotifications.ts` makes the phone's scheduled and shown notifications match it (ids `timer|<recipe>|<step>`). They ring when the phone is locked or the app is closed. Stop, finish and a Sync that replaces the recipe cancel them. While the app is open an alert only plays its sound; `features/timerBanner` shows the in-app banner on any screen and closes it once the timer is ticked or given more time.
- Cloud backup: rules in `core/cloudSync.ts` (pure, tested; same as the Spanish and workout apps: never merges, asks when the cloud has progress the phone doesn't know). `data/cloudSyncService.ts` runs them: one secret gist (`gistBackup.ts`, file `backup.json`; Expo Go uses its own gist "Cookbook backup (Expo Go)" so tests never touch the real one), GitHub sign-in (`githubAuth.ts`, PKCE, return `cookbook://oauth` or the Expo Go dev address), login in SecureStore (`secrets.ts`). The backup (`backup.ts`) holds `recipe_progress`, `recipe_note`, `kitchen_answer`, `shopping_tick` and `weekStage`; cooking progress stays on the phone. `features/cloud/CloudSyncHost` (root layout) syncs when the app opens or comes back; the Profile syncs when opened.

## External systems

- GitHub: public repo `leonjovanovic/recipes`, branch `main` (`src/data/contentSource.ts`). Read only, no token.
- GitHub gists (backup): OAuth App "Cookbook", scope `gist` only. Client id + secret come from `EXPO_PUBLIC_GITHUB_CLIENT_ID` / `_SECRET` (Leon's gitignored `.env` in dev, repo secrets `OAUTH_CLIENT_ID` / `OAUTH_CLIENT_SECRET` in the APK workflow).
- Android notifications (`expo-notifications`, local only, channel `timers`): exact `alarmClock` delivery when allowed (`USE_EXACT_ALARM` in the APK), otherwise Android may ring a little late. **Real app only:** Expo Go refuses the custom channel (same as the workout app), so in Expo Go every alert call does nothing (`isRunningInExpoGo`); only keep-awake and the in-app vibration work there.

## Decisions

- Content is stored as one checked JSON row per file (`content_file`: path, sha, kind, data), not split into tables: a few dozen recipes, the app reads whole recipes. Rejected: a table per field (more migrations for every format change).
- Timer alerts are scheduled from the saved step times and re-matched whenever they change, not kept in their own table: the cooking state is the one source of truth. Rejected: a background timer task (Android stops it).
- Sync status lives in a small store in `data/contentSync.ts` (`useSyncStatus`), not in screen state, so a Sync started anywhere shows everywhere and screens don't set state from effects.

- Built from the Spanish app's setup (Expo 58, Expo Router, SQLite/Drizzle, layers core/data/ui/features/app): same owner, proven on his phone.
- Content (recipes, products, store gems) lives in `content/` in this public repo and is downloaded by the app's Sync into SQLite, not bundled: new recipes need no new APK. Rejected: bundling like the Spanish app (APK per recipe), a gist for content (awkward for photos).
- Leon's progress goes to a secret gist (GitHub sign-in, gist scope only), like the other apps. Rejected: a private repo, which would need the `repo` scope (access to all his private repos).
