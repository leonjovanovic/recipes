# Status

## Where we are (20 Dec 2026)
- Step 1 done: empty app shell. Content format 1 + first 4 recipes in `content/`. One placeholder screen ("Cookbook"), no tabs, no database tables yet.
- Planning docs: `01-cookbook-apps-teardown.md` (other apps' features), `02-app-brief.md` (what Leon wants + decisions).
- Recipe skill draft and the old chat: `handover/` (pushed on purpose, so Claude can work from other computers).
- Store gems list: `content/store-gems.md` (moved from the skill, + 2 finds from the skill test run).

## Next
1. Content format agreed (`03-content-spec.md`, format 1). First content in `content/`: 4 recipes (shrimp pesto, gambas al ajillo, hake tray, meatballs) and their 18 Mercadona products, from the HTML lists and cooking apps. No product photos yet: Findit pages don't show the photo to a plain fetch, so they need the built-in browser (do it with the product/Sync step).
2. Look: palette "Warm kitchen" picked (B of 3 Mela-based samples), in `src/ui/theme.ts`. Next: font and app icon.
3. Then features one by one, each discussed first: Library + verdict, Sync, kitchen check, shopping list, cooking mode, gist backup.

## Open items
- Leon: create the GitHub repo (public) and push. Later: OAuth App "Cookbook" (gist scope) and the APK secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, same keystore as workout, alias `workout`).
- Recipe skill: update to write into `content/`, kitchen check first in the list, Findit links with the store site as backup. The skill's own copy is in `handover/files/`.
- Placeholder icon (plain "C") and system font until those are picked.
- `expo-sqlite` and `drizzle-orm` are installed but not used yet: the database gate comes with the first table.
- Later (v2): a fresh option next to frozen or canned products.
- Later: other stores' versions of an ingredient (e.g. Dia garlic as a second choice). Format 1 has one product per ingredient.

## How Claude works on this repo (Cowork)
- Source of truth: Leon's folder `D:\Users\Leon Jovanovic\Documents\Computer Science\AI apps\recipes` (connected as `recipes`). Read and edit with `device_bash` under `$HOME/mnt/recipes`.
- Checks run in a cloud copy (`/root/app`): `npm install`, `npx tsc --noEmit`, `npm run lint`, `npx prettier --check .`, `npx jest`, Android bundle check `npx expo export --platform android --no-bytecode --output-dir /tmp/exp`.
- Files go back as one tarball: `device_commit_files` to `.build/<new name>.tgz` (a NEW name each time), then `tar --overwrite -xzf` in the folder. `.build/` is gitignored.
- Files staged from Windows can have CRLF line endings: run `npm run format` in the cloud copy before checking.
- Deleting in Leon's folder is off by default (`rm` fails). Ask with the delete permission tool when git or a move needs it.
- Leon runs the dev app in Expo Go himself.
