# HANDOVER: read this first (updated 22 Dec 2026, chat 4: see "New in chat 4" in STATUS)

Next chat: read this file, then `docs/STATUS.md` (where we are, next steps, open items), `docs/02-app-brief.md` (what Leon wants, every decision), `docs/03-content-spec.md` (content format) and `AGENTS.md` (engineering rules). Don't re-ask what is decided in these files.

The `handover/` folder at the repo root is older (chat 1: recipe skill draft, store gems, HTML shopping lists). It calls the user "Anja": that's a mistake in that export, the user is **Leon**.

## 1. Leon: how to work with him (learned in chats 1–3)

- Serbian, lives in Madrid, English isn't his first language. **ADHD.** Beginner cook. Visual: he looks at a screen as a picture, not as text. He often dictates (speech to text), so read for intent, not exact words.
- **Drafts first, then wait for "yes".** For anything visual (screens, colours, popups, icons, even button wording) show 2–3 drafts as pictures (visualizer mock-ups), ask with tap cards, and only build after he says yes. Several rounds of drafts are normal.
- **Mock-ups at real phone size:** Galaxy S21+ (about 384 × 854 dp), real text sizes and the app's real colours. Worked best in chat 3: one widget with a phone per option and buttons to switch between them, plus "my pick" and short reasons.
- **Understand his intent, don't copy his words.** Give your expert proposal with a recommendation ("my pick") and let him choose. When he adds a twist to a question ("can it detect if there is something new?"), check the code and answer that first.
- **Clear text, not short text.** Instructions a beginner can follow: whole plain sentences, numbered actions, amounts in every action, "how you know it's done". Test: "would someone who knows nothing understand this at once?"
- **Red only means something bad** (stop, cancel, errors, delete). Main buttons are muted terracotta.
- **Few questions at a time,** with tap cards (AskUserQuestion). Put the context into the question itself.
- **He tests and sends numbered lists of findings.** Then: read the code for each, sort them into "small fixes I can do now", "needs a draft" and "later" (write "later" into STATUS), ask which to do. When he asks for a root cause, give it in plain words before the fix.
- **Say in the first line what he must do to see a change:** reload Expo Go / restart with `--clear` / commit + push (recipe content) / new APK (notifications, banner). In chat 3 he got angry when the pasta stepper "didn't show": it needed a push first. Be calm and direct then.
- Reports: what changed, how to test it on the phone (numbered), then "Changed / Tests / Note". Say honestly what was only checked in code.
- **Commit only when he says "commit".** Claude commits; Leon pushes himself. He runs Expo Go himself.
- Don't sink time into Expo Go limits: notifications and the banner only work in the APK.
- Never look at secrets (tokens, `.env`, keystore). In chat 3 a grep accidentally printed the Spanish app's `.env.local`: say so honestly if it happens. Check `.env.example` only by key names and value lengths.

## 2. The app in one paragraph

Cookbook (Expo 58, Android, offline, SQLite) is Leon's cooking loop, not a classic cookbook. Recipes and products live in `content/` in this public repo and **sync by themselves** (app opens, comes back, Profile opens; at most every 30 s) → **Library**: profile button, "This week" box (only the next step of the loop; the recipe being cooked shows "● Continue"), "Your recipes" with filters → **kitchen check** (kitchenware, then ingredients with a "Next" button) → **shopping list** (by store and aisle) → **cooking mode** ("Before you start": one row open at a time with its actions, pasta "Minutes on the bag" stepper; Running now with −1 / +1 minute / Pause; one step at a time; "Finish & rate it →" when all steps are done) → **How was it?** (verdict + note; notes can be edited and added on the recipe page). **Profile:** Recipes card (Up to date / problem + Try again), Backup card (GitHub sign-in, secret gist, automatic, "pick a side" popup), version.

## 3. Where things are

- Decisions: `docs/02-app-brief.md`. Content format and writing rules: `docs/03-content-spec.md`. Code map and why: `docs/ARCHITECTURE.md`.
- Content: `content/recipes/*.json` (4), `content/products/*.json` (18 Mercadona), `content/store-gems.md`.
- Layers: `src/core` (pure logic + tests: parseContent, syncPlan, library, kitchenCheck, shoppingList, cooking, timerAlerts, cloudSync, packMinutes, …), `src/data` (SQLite, repositories, contentSync, timerNotifications, backup + gistBackup + githubAuth + secrets + cloudSyncService, packMinutesRepository, appVersion), `src/features/{week,library,recipe,kitchenCheck,shopping,cooking,timerBanner,profile,cloud,contentSync}`, `src/ui`.
- Recipe skill: `skills/recipe-skill/SKILL.md` (repo copy is the newest; see STATUS open items).
- The Spanish and workout apps sit next to this repo on both computers (`../spanish`, `../workout`). The backup code is copied from Spanish.

## 4. Gotchas (save time)

- **Two computers.** PC (Windows): `D:\Users\Leon Jovanovic\Documents\Computer Science\AI apps\recipes`. Mac: `/Users/leonjovanovic/Temp/recipes`. Work moves through GitHub: on a new computer, `git pull` and `npm install` first.
- **`.env` per computer (not in git).** The backup sign-in needs `EXPO_PUBLIC_GITHUB_CLIENT_ID` and `EXPO_PUBLIC_GITHUB_CLIENT_SECRET` of the OAuth App "Cookbook" in a `.env` (see `.env.example`). The PC doesn't have one yet: Leon copies the id from github.com → Settings → Developer settings → OAuth Apps → Cookbook. GitHub can't show an old secret again: either copy `.env` from the Mac, or generate a new secret and then also update the repo secret `OAUTH_CLIENT_SECRET`. After a `.env` change: `npx expo start --tunnel ngrok --clear`.
- **Expo Go sign-in address per computer.** Expo Go comes back from GitHub to the tunnel address: the "› Metro: exps://…" line under the QR code plus `/--/oauth`, e.g. `exps://ftgmgj4-anonymous-8081.exp.direct/--/oauth` (the Mac's, registered). The PC has its own: add it as another callback URL on the OAuth App (two slashes after `exps:`). The app also prints it in the terminal when you tap Sign in. The APK uses `cookbook://oauth` (registered).
- **Run the dev app with `npx expo start --tunnel ngrok`** (the plain LAN address didn't connect on the Mac).
- **Recipe changes reach the phone only after a push.** Then the app picks them up by itself (Profile → Recipes says "Up to date"). Code changes reach Expo Go on reload.
- **When the content checks change, raise `CONTENT_CHECK_VERSION`** in `src/core/parseContent.ts` (now 5). The next Sync re-checks everything; a recipe that Sync replaces loses its half-done cooking progress.
- **Database changes:** `npx drizzle-kit generate --name <name>` in the cloud copy (last: `0007_timer_added_ms`), ask Leon first (AGENTS: schema changes are breaking).
- **`useLiveQuery` returns an empty list on the first render.** A component that decides something on its first render must wait until the data is there (that was the timer banner bug in chat 3).
- **Timer maths:** +1 / −1 minute live in `cook_step.addedMs` (not in the start time). The draining bar measures against the longer of the original and the changed timer (`barLength`) and empties left to right. Phone alerts are re-planned one update after another (`syncTimerAlerts` queue).
- **Packages:** Leon installs them himself (`npx expo install …`); copy his `package.json` + `package-lock.json` into the cloud copy for checks. On Windows, if npm says EPERM: `attrib -r package.json` and `attrib -r package-lock.json` first.
- **Git in Leon's folder** needs the delete permission for its lock files (ask once per chat, before the first commit). Without it, prefer `git --no-optional-locks status` / `git log`.
- **APK:** Actions → "Android APK" → Run workflow (manual only), from what is on GitHub. Release "Cookbook build N", version `1.0.N`. Keystore = workout's (`../workout/data/signing/`, gitignored); all 4 repo secrets are set.
- Notifications and the timer banner don't work in Expo Go (custom channel refused): test them in the APK only.
- GitHub API is blocked in Claude's cloud workspace (403); raw.githubusercontent.com works there. The phone reaches both.
- Findit product photos: use the built-in browser; the photo link is the page's `og:image`.
- Files staged from Windows have CRLF line endings: `npm run format` in the cloud copy before checking.
- How files move between Claude and the folder: `docs/STATUS.md`, "How Claude works on this repo".

## 5. Next steps

Done in chat 3 (all committed and pushed, last `e1617c8`): Before you start shows every step's actions (one open row, Done, untick opens, back link); amounts in every recipe action (rule + fixes); gist backup with Profile (tested in Expo Go); app version; kitchen check "Next" button; ingredient arrow opens details; timer banner fix; "Finish & rate it →" instead of the automatic end; edit / add notes on the recipe page; −1 minute and correct timer bar + alert timing; pasta "Minutes on the bag"; "● Continue" in This week; recipe sync automatic and on the Profile.

1. **APK and real-app test** (if not done yet): build it, install, then check: Profile shows "Version 1.0.N"; backup sign-in creates the gist "Cookbook backup"; a timer rings on a locked phone on time; with the app open a timer gives sound + banner and the banner stays until ✓ / +1 / ✕; tapping +1 / −1 quickly moves the alert to the right time.
2. **Recipe skill in Leon's Claude account:** offer the update (amounts rule + `packMinutes`) with propose_skills.
3. **New recipes** with the recipe skill when Leon wants them.
4. Later, each asked first (also in STATUS): swap a product for another (e.g. pasta type); several timers in one step ("2 + 2 minutes"); small fun analytics + a calendar of what was cooked (not a meal plan); change a verdict on the recipe page; icon/splash in terracotta; "1 tbsp + 0.5 tsp" amounts; fresh vs frozen; other stores' versions of an ingredient; "export for AI"; a general kitchen timer; try pastel apricot.
