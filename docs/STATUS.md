# Status

## Where we are (20 Dec 2026)
- Step 1 done: empty app shell. Content format 1 + first 4 recipes in `content/`. One placeholder screen ("Cookbook"), no tabs, no database tables yet.
- Planning docs: `01-cookbook-apps-teardown.md` (other apps' features), `02-app-brief.md` (what Leon wants + decisions).
- Recipe skill draft and the old chat: `handover/` (pushed on purpose, so Claude can work from other computers).
- Store gems list: `content/store-gems.md` (moved from the skill, + 2 finds from the skill test run).

## Next
1. Content format agreed (`03-content-spec.md`, format 1). First content in `content/`: 4 recipes (shrimp pesto, gambas al ajillo, hake tray, meatballs) and their 18 Mercadona products, from the HTML lists and cooking apps. No product photos yet: Findit pages don't show the photo to a plain fetch, so they need the built-in browser (do it with the product/Sync step).
2. Look: palette "Warm kitchen" picked (B of 3 Mela-based samples), in `src/ui/theme.ts`. Font: Fraunces titles + DM Sans text. Icon: cream pot with steam on coral. The look is done.
3. Sync done and tested by Leon in Expo Go (4 recipes).
4. Library v1 done (placeholder design, to improve later): "This week" box on top, "Your recipes" with filter tabs (All / To try / Favourite / Everyday + counts) and "+ Add" pills, "Not again" behind a link, small "Synced … ↻" line. Simple read-only recipe page. No "Kitchen check" button yet (comes with that step). **Leon: test on the phone.**
5. Kitchen check v1 done: "Kitchen check →" in the This week box; recipe chips (✕ drops a recipe from This week); step 1 kitchenware merged by name (Ready / Wash first / Don't have, all must be answered); step 2 ingredients merged by product with totals (tick what you have, tap to see label, store, aisle, pack, price, link); then a plain "To buy" list. Answers are saved (`kitchen_answer`). **Leon: test on the phone.**
6. Shopping list v1 done: kitchen check → "Make shopping list" moves this week to the shopping stage (it doesn't ask again; "Edit kitchen check" to change it). List by store → aisle (walking order), "Grab 2 × 360 g" from total ÷ pack (rounded up, 1 when units don't match), price, Spanish label, note, per-recipe tags, recipe tabs, progress bar, "Done shopping" (asks once if some aren't ticked) → cooking stage: This week shows "Ready to cook" + "Cook →" (opens the recipe page until cooking mode exists). A new pick sends the week back to the kitchen check. **Leon: test on the phone.**
7. Cooking mode redesigned (21 Dec, after Leon's phone test: strip unreadable, too much text, timers vanished): steps are now a clear `title` + numbered `how` actions (timer button inside the action that needs it); one Timers list on top (every started timer until ✓, tap for +1 minute / Pause); "Step N of M · do this now" + "☰ All steps" top right; coming steps in words ("At about 9:47", grouped "While: … (until about 9:52)"), next 3 + "Show all"; no pause, cooking stays active (This week shows "● Continue →"); "Stop cooking" at the very bottom → keep in This week (no note) or "I didn't like it" → optional note; every verdict at the end asks for an optional note; notes on top of the recipe page (`recipe_note`). Lanes strip removed. **Leon: push (new recipe steps), test on the phone.**
8. Cooking step 4: timers ring when the phone is locked (`expo-notifications`, Leon installs) + keep the screen awake. Then gist backup.

## Open items
- Leon: create the GitHub repo (public) and push. Later: OAuth App "Cookbook" (gist scope) and the APK secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, same keystore as workout, alias `workout`).
- Recipe skill: update to write into `content/` in format 1 (step `title` + numbered `how`, plain beginner language, how you know it's done, timing fields), Findit links with the store site as backup. The skill's own copy is in `handover/files/`.
- Later: "export for AI": verdicts + notes, so Claude can improve recipe picks.
- The content test (`src/core/parseContent.test.ts`) uses Node's `fs` through `@types/node`, which is only there as a dependency of other packages, not listed in package.json.
- `package.json` and `package-lock.json` can't be written by Claude in this setup (read-only for the Claude app). Leon runs installs himself.
- Later (v2): a fresh option next to frozen or canned products.
- Later: other stores' versions of an ingredient (e.g. Dia garlic as a second choice). Format 1 has one product per ingredient.

## How Claude works on this repo (Cowork)
- Source of truth: Leon's folder `D:\Users\Leon Jovanovic\Documents\Computer Science\AI apps\recipes` (connected as `recipes`). Read and edit with `device_bash` under `$HOME/mnt/recipes`.
- Checks run in a cloud copy (`/root/app`): `npm install`, `npx tsc --noEmit`, `npm run lint`, `npx prettier --check .`, `npx jest`, Android bundle check `npx expo export --platform android --no-bytecode --output-dir /tmp/exp`.
- Files go back as one tarball: `device_commit_files` to `.build/<new name>.tgz` (a NEW name each time), then `tar --overwrite -xzf` in the folder. `.build/` is gitignored.
- Files staged from Windows can have CRLF line endings: run `npm run format` in the cloud copy before checking.
- Deleting in Leon's folder is off by default (`rm` fails). Ask with the delete permission tool when git or a move needs it.
- Leon runs the dev app in Expo Go himself.
