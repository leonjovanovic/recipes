# Cookbook app: brief (20 Dec 2026)

What Leon wants, in his words turned short. Decisions are marked **Decided**. Everything else is open until Leon says yes.

## The idea
Not a classic cookbook. Most cookbook apps are bloated and their cooking modes are not ADHD-friendly.
This app is built around Leon's own loop: **pick recipes → check kitchen → shop → cook → say how it was.**
Recipes come from Claude's recipe skill. The app is where they live and get used.

## The loop
1. **Library.** Open the app, see my recipes. Want something new? Talk to Claude on the computer, use the recipe skill, make 2–3 recipes. They get added to the app.
2. **Pick.** Choose the recipes for the next days (2, 3 or more).
3. **Kitchen check (first, before any list).** Everything the picked recipes need: kitchenware (do I have it, and is it clean?) and ingredients. Tap an item to see the product photo with its English and Spanish name, to judge if what I have at home works instead. I can drop a recipe here (for example Claude made a mistake, or I miss a pan). Maybe in steps: kitchenware, then ingredients.
4. **Shopping list.** Only what's left, merged for all picked recipes, grouped by store and aisle, with the exact pack, Spanish label name, price and product link. Tabs: one for all recipes, one per recipe (like the HTML lists).
5. **Done shopping.** The app knows what's bought: these recipes are ready, these still need cooking.
6. **Cook.** A new, much better cooking mode (see below).
7. **Verdict.** After cooking, say how it was. Liked ones go into a "love it" kind of group, disliked ones get archived.

## Cooking mode: what's wrong today and what it must do
Problems with the HTML cooking apps and other apps:
- No real prep check: pans and tools must be there **and clean** before starting. Cleaning mid-cook takes too long.
- Parallel work is not clear. Leon starts something and forgets it.
- No time estimates for each part, so parallel work is hard to plan.
- Things scroll away. What still needs watching must stay on screen.
- Timers exist but must always be visible.

Must: visual, calm, modern, several things on screen at once. Simple but functional.
Not needed: hands-free voice, fancy extras.
Leon wants Claude's expert proposal here, not a copy of his sentences. Timers need their own discussion.

## Recipes and data
- One recipe format that holds everything (for the app and for Claude). How it reads to a human matters less.
- **Decided:** verdict instead of star ratings, 4 groups: To try (new) · Favourite: make again · Everyday: good and easy · Not again: archived.
- **Decided (21 Dec; changed 22 Dec: it can be changed on the recipe page any time):** the verdict is set at the end of cooking (cooking mode asks "How was it?"), not on the recipe page. Setting it also takes the recipe out of This week (cooked and done).
- Recipe photos: maybe later, compressed.

## Products and links
- Findit links are fine. The store's own site in the browser is the backup.
- Save each product's photo and names in the app (offline), so a deleted page doesn't matter.
- Broken or expired product links: check and refresh them, for example when new recipes are added.
- Later (v2): a fresh option next to frozen or canned (fresh salmon, fresh hake). Findit mostly shows packaged food.

## Look
- Its own look: not the Spanish app's violet, not the workout app's dark yellow.
- Leon likes **Mela's colour palette**. None of the cookbook apps' layouts, they feel bloated.
- **Decided (20 Dec):** palette "Warm kitchen": cream background #FBF7F1, white cards, warm dark text #2A2420, Mela's coral #E06050 for main buttons and favourites (darker #B53D2F for coral text), herb green #6B8A3A for ticks and "Everyday". In `src/ui/theme.ts`. **Changed 21 Dec:** the accent is now a **muted terracotta** (#B06A45, soft #F3E3D8, text #8A4E2C; small labels #9A4A12): coral read as red, and a bright orange was too flashy. Red (#B3261E) is only for stop, cancel and errors. **Alternative to try later (Leon liked it too):** pastel apricot buttons #F3C9A5 with dark brown text #4A2A14.
- **Decided (21 Dec):** "Running now" shows it's running with a slowly pulsing green dot by the heading, a thin bar under each timer that empties as time runs out, and a soft moving shimmer under rows without a timer. Still when the phone asks for less motion.
- **Decided (20 Dec):** font: Fraunces (serif) for titles, DM Sans for everything else (A of 3 samples).
- **Decided (20 Dec):** app icon: cream pot with steam on a coral tile (A of 3 samples). Splash: the same tile on cream.

- **Decided (22 Dec):** two tabs at the bottom like the other apps: **This week** (what to do now) and **Recipes**. Profile is a filled person icon in a round button at the top right of both tabs.
- **Decided (22 Dec, evening; replaces the road on This week and "Next shopping"):** This week has a section per step, nearest to cooking first: Cooking now, Ready to cook, Shopping, Kitchen check. A recipe is in exactly one of them and empty sections are hidden. No timeline and no big buttons there: tap a recipe to do its step for that recipe alone; with 2 or more recipes a sand row at the bottom of the card does it for all ("Shop for both · 7 items").
- **Decided (22 Dec):** a recipe has its own window: timeline on top (Kitchen check → Shop → Cook, tap to move, a done stop says "Change"), its name and a round "Recipe" button. The page for all recipes has a normal title. The active step is a terracotta ring, never black.
- **Decided (22 Dec):** while something is cooking, ready recipes are grey under "Cook next" with a lock ("Finish cooking first"); tapping one offers to go back or stop.
- **Decided (22 Dec):** shopping while some recipes aren't checked asks "Check the kitchen first?" (Shop now / Check first), until the basket has something. A ready recipe goes back to Shopping by unticking something in its Shop step (no "Shop again" button).
- **Decided (22 Dec):** the recipe being cooked is a dark "chalkboard" card (first timer, step to do, Continue); on Recipes a small dark bar above the tabs does the same.
- **Decided (22 Dec):** while cooking, everything that runs is on the dark board under the title and never scrolls away (replaces "Running now" at the top of the page). Two timers next to each other, long step titles in two lines (Leon didn't want short timer names in the recipes). Tap one for −1 min, +1 min, Pause, Done; a finished one is green with Done and +1 min. Below the step only the next one shows. The step's border is terracotta, not black.
- **Decided (22 Dec):** shopping list = short rows by aisle (name, packs, Spanish name, small photo). Only the box ticks (tapping the row while scrolling did it by accident). A row with a tip has a light bulb "Tip" and opens when tapped anywhere; a row without one does nothing. Ticked things move down to "In the basket" (folded); unticking there keeps the basket still on the screen. Rows don't say which recipe needs them (too crowded); the tabs on top show one recipe's things.
- **Decided (22 Dec):** the Recipes tab has a section per verdict: To try, Favourites, Everyday, each recipe in its own card (many recipes in one white card ran together). "Not again" is folded at the bottom and opens in place, no filters and no separate view. A card shows the total time, how much is his own work, and his last note. On the recipe page a button shows the verdict and opens the choices; changing it leaves the recipe in This week.
- **Decided (22 Dec):** a page for checking never deletes: recipes are taken out only on This week (Edit → bin → question) or with "✓ This week" on Recipes. Anything that clears answers asks first.
- **Decided (22 Dec):** where recipes are mixed, each has a coloured letter instead of its long name.
- **Decided (22 Dec):** inside a page the round back arrow and the main button stay on screen. No rose tint: sand (#EFE6D8) behind terracotta text, "✓ This week" is green. Leon likes the rustic palette and doesn't want it more modern.

## Not wanted (so far)
Calendar / meal-plan calendar, hands-free voice, social and discovery feeds.

## How we build it
- **Decided:** same stack as the Spanish and workout apps (Expo, Android, offline, SQLite, GitHub backup, APK workflow). AGENTS.md and CLAUDE.md copied from there.
- **Decided:** one repo for the whole cookbook: app code + `content/` (recipes and products, each product saved once and reused by recipes, with a small compressed photo). The repo is **public**, so the app reads `content/` without sign-in.
- **Decided:** Claude writes new recipes and products into `content/` with the recipe skill, Leon pushes. The app's Sync (on open + a button) downloads only new or changed files, checks them and saves them in the phone's database. No APK rebuild for new content.
- **Decided:** Leon's progress (verdicts, ticks, bought, cooked) is backed up to a secret gist, like the other apps (GitHub sign-in, gist permission only).
- **Decided:** app name **Cookbook**.
- **Decided:** the store gems list lives in `content/`, next to recipes and products. The recipe skill reads and updates it.
- **Decided:** the `handover/` folder is pushed too (public), so Claude can work from other computers.
- **Decided:** step by step. Infrastructure first, then one feature at a time, each discussed first.
- Small, fast and pretty. Only what Leon will really use.

## Open questions
- Cooking mode design (Claude proposes options).
