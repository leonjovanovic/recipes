# Status

New chat? Read `docs/HANDOVER.md` first.

## Where we are (21 Dec 2026, chat 3)
The whole loop works in Expo Go and Leon tested it on his phone: Sync → Library / This week → kitchen check → shopping list → cooking mode → How was it (+ notes).

- **Content:** format 1 (`docs/03-content-spec.md`): 4 recipes (gambas al ajillo, shrimp pesto, hake tray, meatballs) with clear step titles, numbered actions, timing (`phase`, `handsOff`, `after`, `watch`, `timerOptional`, `ready`); 18 Mercadona products, all with a checked photo link; `content/store-gems.md`.
- **Look:** Warm kitchen colours with a muted terracotta accent (pastel apricot noted as an alternative), Fraunces + DM Sans, pot icon (icon and splash still coral).
- **Sync:** GitHub tree + raw files by commit, only changed files, every file checked; result shown under Your recipes; saved content re-checked when read.
- **Library:** This week box (shows only the next step: Kitchen check → Shopping list → Cook / ● Continue), Your recipes with filters and + Add, Not again link, recipe page (notes on top, steps with numbered actions).
- **Kitchen check:** kitchenware (Ready / Wash first / Don't have) and ingredients (tick what you have), merged across recipes.
- **Shopping list:** by store → aisle, "Grab 2 × 360 g", price, label, recipe tabs, ticks, Done shopping (asks once).
- **Cooking mode:** Before you start (day-before check, Wash first pans, prep steps), Running now (timer rows with draining bar, watch rows with shimmer, pulsing dot; ✓ / +1 minute / Pause), the step to do now (tool + heat label, title, numbered actions, optional timer button only for optional timers, Why box, one main button), coming steps in words grouped "While …", All steps panel (Undo / Jump here), Stop cooking (keep in This week, or "I didn't like it" + note), How was it (verdict + note). Phone vibrates when a timer is up (screen open).
- **Before you start shows the details (chat 3, draft B):** one row is open at a time with its numbered actions, the Why and a Done button (timed steps: "Start 15-minute timer ✓"). Done ticks it and opens the next row; tap any row to open it again; the box on a closed row ticks it without opening it; on the open row it works like Done. Unticking a row opens it (and closes the open one). Wash rows stay plain ticks. "‹ This week" link at the top, like cooking mode.
- **Amounts in every action (chat 3):** rule added to `docs/03-content-spec.md` and the recipe skill. Fixed in the recipes: tomatoes (the whole tub), hake (40 g butter, ½ tsp thyme, 4 lemon slices, pinch of pepper), "all the prawns", "all the meatballs".
- **Gist backup (chat 3, built, not tested yet):** Profile button top-right on the Library (terracotta dot when the backup needs Leon) → Profile with the Backup card (sign in with GitHub, status, "Back up now" only when something isn't backed up, sign out) and the version at the bottom ("Version 1.0.N · build N" in the APK, "Version: dev (Expo Go)" in Expo Go). Backs up verdicts, notes, This week picks, kitchen answers, shopping ticks and the week stage; not cooking progress. Syncs on open / coming back / opening Profile. Conflicts like Spanish and workout: "Restore your backup?" on an empty phone, otherwise "Keep this phone / Use cloud" (asks again before replacing) or "Decide later".
- **Fixes after the first APK test (chat 3):** kitchen check stays on Kitchenware until "Next: ingredients →"; the ▾ on an ingredient opens its product details like the name does; the timer banner no longer closes itself the moment it opens (its recipe and timers hadn't loaded yet, so it thought the timer was answered); when every step is done, cooking mode shows "All steps done" and a "Done cooking → How was it?" button above Stop (tick `finished`) instead of jumping to How was it.
- **Notes on the recipe page (chat 3, draft A):** "✎ Edit" next to each note opens a popup (Save / Cancel / Delete note; saving empty deletes it); "+ Add note" writes a note without cooking (kind `note`, label "Note"). Shown even before any note.
- **Timers and pasta minutes (chat 3, built, not tested yet):** running timers have −1 minute next to +1 minute (hidden with a minute or less left). Added minutes are saved apart (`cook_step.addedMs`, migration 0007), so the draining bar and the plan stay right; alert updates run one after another. "Weigh the pasta" has "Minutes on the bag [−] 10 [+]" (recipe field `packMinutes`, both pasta recipes): the pasta timer = bag − 1, remembered per product. `CONTENT_CHECK_VERSION` 5.
- **● Continue (chat 3):** in the cooking stage the recipe being cooked shows a filled "● Continue" pill instead of "Cook →" (the box got `cookingId` but never drew it).
- **Product photos (chat 2, Leon tested: works):** all 18 products have a checked `photo` link (prices of oil, butter and cherry tomatoes updated). Sync saves the photos on the phone; small photo in the kitchen check, big photo in the shopping list, tap = full size with name, label, note, link.
- **Timer alerts (chat 2, real app only, test with the first APK):** screen stays on in cooking mode. Each running timer is a scheduled notification ("The pasta is cooked / Now: Drain the pasta") that rings when the phone is locked or Cookbook is closed. Pause, +1 minute, ✓, Undo, Stop and finishing move or cancel it. App open: sound + white banner card at the top on any screen (✕, closes by itself on ✓ or +1 minute). Permission is asked at the first Start cooking (or first prep timer).

## Next
Test the gist backup in Expo Go (sign in, then add the Expo Go return address the terminal prints as a second callback on the OAuth App "Cookbook") → APK (set `OAUTH_CLIENT_ID` / `OAUTH_CLIENT_SECRET` too; then test the timer alerts and the backup there) → new recipes when Leon wants them → smaller items. Details: `docs/HANDOVER.md` section 5.

## Open items
- Recipe skill: the repo copy is `skills/recipe-skill/SKILL.md`; it was also offered as a skill for Leon's Claude account (not known whether he saved it). Keep both the same when it changes.
- `.git/stale-maintenance-lock`: a leftover lock file from chat 2, safe to delete.
- Timer alerts are off in Expo Go (it refuses the channel, like in the workout app); test them in the first APK. The APK has `USE_EXACT_ALARM` and a white pot notification icon (`assets/images/notification-icon.png`).
- Leon: OAuth App "Cookbook" (gist scope) and the APK secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, same keystore as workout, alias `workout`) when we get there.
- The content test (`src/core/parseContent.test.ts`) uses Node's `fs` through `@types/node`, which is only there as a dependency of other packages, not listed in package.json.
- Only one recipe is cooked at a time (Leon: always). A new pick while cooking sends the week back to the kitchen check; the cooking recipe then only shows "● Continue" in the cooking stage.
- Later (Leon, 21 Dec): small fun analytics on the Profile (what he likes most, what he cooks) and maybe a calendar of what was cooked. Not a meal-plan calendar.
- `.env` (OAuth login) is gitignored since chat 3; `.env.example` must hold placeholders only.
- Later (Leon's APK test, 21 Dec): swap a product for another one (e.g. another pasta type); several timers in one step ("2 + 2 minutes" for the prawns showed one 4-minute timer).
- Later: "export for AI" (verdicts + notes), fresh vs frozen (v2), other stores' versions of an ingredient, general kitchen timer, change verdict.

## How Claude works on this repo (Cowork)
- Source of truth: Leon's folder, connected as `recipes`. Since chat 3 he works on a Mac (`/Users/leonjovanovic/Temp/recipes`, with `spanish` and `workout` next to it); before that Windows (`D:\Users\Leon Jovanovic\Documents\Computer Science\AI apps\recipes`). The Windows tips (`attrib -r`, CRLF) don't apply on the Mac. Read and edit with `device_bash` under `$HOME/mnt/recipes`. GitHub: `leonjovanovic/recipes` (public), branch `main`.
- Checks run in a cloud copy (`/root/app`; set it up by staging the repo files, `npm install`): `npx tsc --noEmit`, `npm run lint`, `npx prettier --check .`, `npx jest`, Android bundle check `npx expo export --platform android --no-bytecode --output-dir /tmp/exp`. Migrations: `npx drizzle-kit generate --name <name>` in the cloud copy.
- Files go back as one tarball: write it to `/mnt/user-data/outputs/<new name>.tgz`, `device_commit_files` to `.build/<new name>.tgz` (a NEW name each time), then `tar --overwrite -xzf` in the folder. `.build/` is gitignored. After `&&` chains, check that every step ran (a failed `tar` once silently skipped the doc update after it).
- Deleting in Leon's folder needs the delete permission (asked once per chat; git needs it for its lock files). Commits use `git -c user.name="Leon Jovanovic" -c user.email="leonjovanovic@bankcheck.io" commit`, only when Leon says so.
- Leon runs the dev app in Expo Go himself (`npx expo start`).
