# HANDOVER: read this first (updated 21 Dec 2026, end of chat 2)

Next chat: read this file, then `docs/STATUS.md` (where we are, next steps, open items), `docs/02-app-brief.md` (what Leon wants, every decision), `docs/03-content-spec.md` (content format) and `AGENTS.md` (engineering rules). Don't re-ask what is decided in these files.

The `handover/` folder at the repo root is older: the chat *before* this one (recipe skill draft, store gems, HTML shopping lists and cooking apps). It calls the user "Anja": that's a mistake in that export, the user is **Leon**.

## 1. Leon: how to work with him (learned in chats 1 and 2)

- Serbian, lives in Madrid, English isn't his first language. **ADHD.** Beginner cook. Visual: he looks at a screen as a picture, not as text.
- **Drafts first, then wait for "yes".** For anything visual (screens, colours, popups, icons) show 2–3 drafts as pictures (visualizer mock-ups), ask with tap cards, and only build after he says yes. Building straight from one answer without a yes annoyed him. Several rounds of drafts are normal.
- **Mock-ups at real phone size:** Galaxy S21+ (about 384 × 854 dp, 20:9), real text sizes. Wide, squeezed mock-ups mislead.
- **Understand his intent, don't copy his words.** He thinks out loud and says "don't overfit". Give your expert proposal with a recommendation ("my pick"), short reasons, and let him choose.
- **Clear text, not short text.** He needs instructions a beginner can follow without guessing: whole plain sentences, numbered lists for several actions, "how you know it's done" in plain words. Both walls of text and cryptic shortcuts ("until pale gold", "+3", "+7") fail. Test everything with: "would someone who knows nothing understand this at once?"
- **Red only means something bad** (stop, cancel, errors). Main buttons are muted terracotta (see brief).
- **Few questions at a time,** with tap-to-answer cards (AskUserQuestion). Put the question's context into the question itself.
- Short answers, simple words. When reporting work: what changed, how to test it on the phone, then "Changed / Tests / Note".
- **Ask before every feature,** keep the app small. He adds features one at a time.
- Be honest about mistakes and what you couldn't check (he tests on his phone; say what was only checked in code).
- Commit only when he says so (he usually says "commit" after testing). He commits and pushes himself, often from his own terminal.
- **Don't sink time into Expo Go limits** (chat 2): when something fails only in Expo Go and the workout or Spanish app solved it in the real app, do it their way and test it in the APK.
- **When a change needs a push to show on the phone, say so in the first line of the report.** In chat 2 the photos "didn't work" until he pushed (third time this happened).

## 2. The app in one paragraph

Cookbook (Expo 58, Android, offline, SQLite) is Leon's cooking loop, not a classic cookbook: **Sync** downloads recipes and products from `content/` in this public repo → **Library**: "This week" box on top + "Your recipes" with filters (To try / Favourite / Everyday, "Not again" behind a link) → **kitchen check** (kitchenware: Ready / Wash first / Don't have; ingredients: tick what you have) → **shopping list** (by store and aisle, packs to grab, ticks, "Done shopping") → **cooking mode** (Before you start, Running now, one clear step at a time, coming steps in words, Stop cooking) → **How was it?** (verdict + optional note; recipe leaves This week). The This week box always shows only the next step of the loop.

## 3. Where things are

- Decisions: `docs/02-app-brief.md` (look, loop, content in repo, verdicts, timers, colours, notes…). Other apps' features: `docs/01-cookbook-apps-teardown.md`.
- Content format and writing rules for recipes: `docs/03-content-spec.md`. Content: `content/recipes/*.json` (4), `content/products/*.json` (18 Mercadona, all with a checked photo link), `content/store-gems.md`.
- Code map and why: `docs/ARCHITECTURE.md`. Layers: `src/core` (pure logic + tests: parseContent, syncPlan, library, kitchenCheck, shoppingList, cooking, timerAlerts, productPhoto, week, ago, productText), `src/data` (SQLite tables, repositories, Sync, timerNotifications, productPhotos), `src/features/{library,recipe,kitchenCheck,shopping,cooking,timerBanner}`, `src/ui` (theme, Button, ConfirmDialog, NoteDialog, HowList, VerdictPill, PickButton, RunningMarks, TimerBanner, PhotoViewer, ProductPhotoButton, motion).
- Recipe skill: `skills/recipe-skill/SKILL.md` (rewritten in chat 2; also offered to Leon as a skill in his Claude account). It writes `content/` files to the spec and reads the rules from `docs/03-content-spec.md`. The old draft with the HTML shopping list is in `handover/files/` (history only).

## 4. Gotchas (save time)

- **`package.json` / `package-lock.json` are read-only for Claude** (Claude app protection, and Windows had them read-only too). Leon installs packages himself: give him the exact command (`npx expo install …`). If npm says EPERM: `attrib -r package.json` and `attrib -r package-lock.json` first.
- **New recipe files reach the phone only after Leon commits and pushes.** Code changes reach Expo Go on reload. Say clearly which one a change needs. (In chat 1 an un-pushed content change looked like a bug twice.)
- **When the content checks change, raise `CONTENT_CHECK_VERSION`** in `src/core/parseContent.ts`: the next Sync re-downloads and re-checks everything, and saved rows are re-checked when read. A recipe that Sync replaces loses its half-done cooking progress.
- GitHub API is blocked in Claude's cloud workspace (403); raw.githubusercontent.com works there. The phone reaches both. Sync asks GitHub with no cache (it once got a stale answer right after a push).
- Notifications don't work in Expo Go (custom channel refused): `data/timerNotifications.ts` turns them off there. Test them only in the APK.
- Findit pages don't show product photos to a plain fetch: use the built-in browser. The photo link is the page's `og:image`: `https://dx7csy7aghu7b.cloudfront.net/prods/<findit id>.webp?v=2`. Claude's workspace can't reach that host (Leon's browser and phone can). For real photos in a mock-up, fetch `https://finditapp.es/_next/image?url=<encoded photo link>&w=256&q=75` from a Findit tab in the browser (same origin) and turn it into a small data URL.
- **Git in Leon's folder:** without the delete permission, git commands (even `git fetch`) leave lock files behind. In chat 2 a `git fetch` left `.git/objects/maintenance.lock`; it was moved to `.git/stale-maintenance-lock` (Leon can delete it). Prefer `git log` / `git status`, or ask for the delete permission first.
- Files staged from Windows have CRLF line endings: `npm run format` in the cloud copy before checking.
- Expo Go's own floating gear button shows on screenshots; ignore it.
- How files move: see `docs/STATUS.md`, "How Claude works on this repo".

## 5. Next steps (agreed order)

Done in chat 2: timer alerts when the phone is locked (real app only, not tested yet), recipe skill rewritten (`skills/recipe-skill/SKILL.md`), product photos (Leon tested: works). All committed (`a632c2e`).

1. **Gist backup** of progress (verdicts, notes, picks, kitchen answers; ask whether cooking progress too), like the Spanish app (`../spanish/src/data/gistBackup.ts`, `githubAuth.ts`, `cloudSyncService.ts`) and the workout app (`docs/06-v1-report.md` there: own gist for Expo Go vs the real app). Leon creates the OAuth App "Cookbook" (gist scope). Ask what to back up and when before building.
2. **APK:** workflow ready (`.github/workflows/android-apk.yml`); Leon sets the secrets. Then test the timer alerts in the real app: rings on a locked phone, banner + sound with the app open, on time (it has `USE_EXACT_ALARM`), Pause / +1 minute / ✓ / Stop move or cancel it.
3. **New recipes** with the recipe skill, when Leon wants them (he first wants to cook the recipes he hasn't tried yet).
4. Smaller, each asked first: change a verdict on the recipe page; app icon/splash in terracotta (still coral); amounts like "1 tbsp + 0.5 tsp"; fresh vs frozen (v2); other stores' versions of an ingredient; "export for AI" (verdicts + notes); a general kitchen timer; try pastel apricot.
