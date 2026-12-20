# Cookbook apps teardown (20 Dec 2026)

Goal: find features worth taking into Leon's personal cookbook app. The app stays small, fast and pretty, like the Spanish and workout apps.
**Nothing here is decided.** Every feature gets Leon's yes, no or "tailor it" first. The "Leon" column fills in as he answers.

## Apps looked at

| App | Platforms | Known for |
|---|---|---|
| Paprika 3 | iOS, Android, Mac, Windows | The long-time standard: web import, shopping list, meal planner, pantry, works offline. Looks dated and blocky. |
| Mela | Apple only | Won MacStories' Best Design award (2021). Full-screen cook mode with dimmed steps, ingredient ticks, timers, several recipes at once. |
| Crouton | Apple only | Built around simplicity. Timers you start by tapping a time in a step, scaling, metric/imperial conversion, weekly planner. |
| Pestle | Apple only | Modern design. Guided step-by-step cooking with a big "Start cooking" button, unlimited timers, hands-free voice ("next"), servings scaling with lock. |
| ReciMe | iOS, Android | Saves recipes from Instagram/TikTok videos. Meal plan + grocery list. Reviews: list doesn't merge duplicates or let you move items between groups. |
| Kitchen Stories | iOS, Android | Discovery app: big food photos and videos. Not a personal cookbook. |
| Mealie (self-hosted) | Web | Cook mode with steps next to ingredients, calendar planner. |
| KitchenOwl (self-hosted) | Android, iOS, web | Shopping list shown as icon tiles; "add 9 ingredients" from a recipe in one tap. |
| ForkNote | Android | Keeps your own versions of a recipe and notes from your kitchen, with the original kept. |

## Features found, grouped

### Recipes
| Feature | Who has it | Leon |
|---|---|---|
| Recipe page: ingredients + steps, photo | all | ? |
| Change servings, amounts scale | Paprika, Crouton, Pestle | ? |
| Metric/imperial conversion | Crouton | ? |
| Tags / collections, search | all | ? |
| Favourites | most | ? |
| Own verdict instead of stars (e.g. "loved it, make again" / "good everyday meal" / "not again") | none quite like this | ? (Leon's idea) |
| Notes from my kitchen ("less salt next time") | Paprika, ForkNote | ? |
| Own versions of a recipe, original kept | ForkNote | ? |
| Nutrition / calories | ReciMe, Tandoor | ? |

### Getting recipes in
| Feature | Who has it | Leon |
|---|---|---|
| Import from a website link | all | ? |
| Scan a cookbook page / photo | Mela, Crouton, Pestle, ReciMe | ? |
| Import from Instagram / TikTok video | ReciMe, Pestle | ? |
| Recipes made by Claude (the recipe skill) go straight into the app | none (Leon-specific) | ? |

### Cooking
| Feature | Who has it | Leon |
|---|---|---|
| Cook mode: one step at a time, others dimmed, screen stays awake | Mela, Pestle, Mealie | ? (Leon's HTML cooking apps already do this) |
| Timers inside steps (tap "12 min" to start) | Crouton, Pestle, Mela | ? |
| Ingredients shown next to the step that uses them | Mealie, Pestle | ? |
| Tick off ingredients while cooking | Mela | ? |
| Heat setting on every step (induction 1–9) | none (Leon-specific) | ? |
| "Meanwhile" steps marked (parallel work) | none (Leon-specific, from his HTML apps) | ? |
| Hands-free voice ("next") | Pestle | ? |
| Two recipes cooking at once | Mela | ? |

### Shopping
| Feature | Who has it | Leon |
|---|---|---|
| Add a recipe's ingredients to the list in one tap | all | ? |
| Several recipes in one list, duplicates merged | Paprika, Plan to Eat (ReciMe doesn't) | ? |
| Grouped by aisle | Paprika, Roux | ? |
| Grouped by store (Mercadona, Dia, bonÀrea…) | none (Leon-specific) | ? |
| Exact pack, Spanish label name, price, product link with photo | none (Leon-specific, "big deal") | ? |
| Kitchen check first: tick what you have, then the rest moves to stores | none (Leon-specific) | ? |
| Fresh vs frozen choice for an item (e.g. fresh salmon) | none | Later (v2), noted 20 Dec |
| Pantry (what's at home) | Paprika | ? |
| Order online (Instacart) | ReciMe | ? |

### Planning
| Feature | Who has it | Leon |
|---|---|---|
| Week meal plan | Paprika, Mela, Crouton, Pestle, ReciMe | ? |
| Plan → shopping list automatically | Plan to Eat (ReciMe doesn't) | ? |
| Lunch boxes / leftovers planning | none | ? |

### Other
| Feature | Who has it | Leon |
|---|---|---|
| Backup to GitHub (like Spanish and workout apps) | none (Leon's setup) | ? |
| Household sharing | Pestle, Mela | ? |
| Discover / recipe feeds | Mela, Kitchen Stories | ? |
| Store gems list (local products worth buying) | none (Leon-specific, from the recipe skill) | ? |

## Lessons from reviews
- Import quality matters most: weak import means typing, and people give up.
- The shopping list is where a cookbook pays off.
- Shopping lists that don't merge duplicates, or don't update when the plan changes, annoy people (ReciMe reviews).
- Scaling is often done badly.
- Apps disappear (Yummly's team was laid off in 2024), so owning the data matters. The GitHub backup covers this.

## Look
Leon wants a look of its own: not the Spanish app's violet, not the workout app's dark yellow. Light, simple, fast, pretty. Next step: Leon picks from the app pictures, then Claude makes 2–3 palette samples.

## Sources
- cooklang.org/blog/48-best-recipe-management-software (9 apps tested, Dec 2026)
- mela.recipes, crouton.app (features pages)
- MacStories reviews of Pestle; Pestle App Store listing
- Plan to Eat's ReciMe review (June 2026 update); ReciMe App Store reviews
- ForkNote, Roux store listings
