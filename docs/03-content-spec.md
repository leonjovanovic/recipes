# Content format (format 1, 20 Dec 2026)

How recipes and products are stored in `content/`. Claude's recipe skill writes these files, and the app's Sync reads them.
Decided with Leon on 20 Dec: one file per recipe and per product, simple steps for now, one product per ingredient, the app keeps product photos.

## Folders

```
content/
  products/<product id>.json   one store product, reused by every recipe
  recipes/<recipe id>.json     one recipe
  store-gems.md                best products per store (for the skill, not the app)
```

- Ids are lowercase words with dashes and never change once used: `mercadona-albondigas-vacuno-420g`, `hake-lemon-potato-tray`. Renaming an id makes it a new recipe or product.
- Every file has `"format": 1`. The app skips files with a format it doesn't know.
- Leon's verdict, ticks and what's bought or cooked are **not** in `content/`. They're his progress, so they're backed up to his secret gist.

## Product

```json
{
  "format": 1,
  "id": "mercadona-albondigas-vacuno-420g",
  "store": "mercadona",
  "aisle": "fridge",
  "name": "Raw beef meatballs",
  "label": "Albóndigas de vacuno, 420 g",
  "pack": { "amount": 420, "unit": "g" },
  "price": { "eur": 5.8, "per": "pack" },
  "url": "https://finditapp.es/product/7566336/albondigas-de-vacuno",
  "photo": "https://…/image.jpg",
  "note": "Chilled and raw. Eat within 48 hours of opening.",
  "checked": "2026-12-19"
}
```

| Field | Required | What it is |
|---|---|---|
| `id` | yes | See Folders. Start with the store. |
| `store` | yes | `mercadona`, `dia`, `carrefour-express`, `bm`, `bonarea`, `la-sirena` |
| `aisle` | yes | `fruit-veg`, `bakery`, `meat-fish`, `fridge`, `dry`, `tins-jars`, `spices`, `oil-sauces`, `frozen`, `household` |
| `name` | yes | Plain English name. |
| `label` | yes | Spanish name exactly as on the pack, with size. |
| `pack` | yes | Size of one pack: `amount` + `unit` (`g`, `ml`, `piece`). Used to work out how many packs to buy. |
| `price` | no | `eur` + `per` (`pack`, `kg`, `piece`). Online price on the `checked` date. |
| `url` | no | Product page with a photo. Findit for now (Mercadona's site blocks automated checks). |
| `photo` | no | Direct link to the product photo. The app downloads it on Sync and keeps it on the phone. |
| `note` | no | Shelf tip or what to check on the label ("sin espinas", "cruda, not cocida"). |
| `checked` | yes | Date the link, price and photo were last checked. Old or broken ones get re-checked when the skill runs. |

## Recipe

```json
{
  "format": 1,
  "id": "meatballs-tomato-rice",
  "title": "Meatballs in tomato sauce, with rice",
  "about": "A Spanish home classic. Brown the meatballs, then simmer them in a good jar sauce.",
  "source": { "name": "Directo al Paladar", "url": "https://…", "votes": 427 },
  "minutes": { "total": 30, "active": 15 },
  "portions": 4,
  "keeps": "Fridge 3 days. Reheats well.",
  "added": "2026-12-19",
  "kitchenware": [
    { "id": "pan", "name": "Big frying pan with a lid" },
    { "id": "rice-cooker", "name": "Rice cooker" }
  ],
  "ingredients": [
    { "product": "mercadona-albondigas-vacuno-420g", "amount": 840, "unit": "g", "text": "840 g (2 packs)" },
    { "product": "mercadona-tomate-frito-artesana-560g", "amount": 560, "unit": "g", "text": "560 g (1 jar)" },
    { "product": "mercadona-arroz-largo-1kg", "amount": 300, "unit": "g" },
    { "product": "mercadona-aceite-oliva-virgen-1l", "amount": 1, "unit": "tbsp" },
    { "name": "Salt", "amount": 1, "unit": "pinch" }
  ],
  "steps": [
    {
      "id": "rice", "title": "Start the rice",
      "how": ["Put 300 g of rice in the rice cooker.", "Fill water up to the line for that amount.", { "text": "Turn it on. It takes about 25 minutes.", "timer": true }],
      "on": "rice-cooker", "minutes": 25, "timer": true, "handsOff": true, "watch": "It switches off by itself."
    },
    {
      "title": "Check that the meatballs are cooked",
      "how": ["Cut the biggest meatball in half.", "No pink in the middle? They're done.", "Still pink? Simmer 3 more minutes and check again."],
      "after": { "step": "simmer" }
    }
  ]
}
```

| Field | Required | What it is |
|---|---|---|
| `id`, `title` | yes | See Folders. |
| `about` | yes | One line: what the dish is. |
| `source` | no | Where the recipe comes from: `name`, `url`, and `rating` + `votes` if it has them. Never invented. |
| `minutes` | yes | `total` and `active` (hands-on) time. |
| `portions` | yes | Usually 4 (2 now, 2 lunch boxes). Amounts are for this many. |
| `keeps` | no | How long it keeps and how it reheats. Say so when it doesn't reheat well. |
| `added` | yes | Date Claude added it. |
| `kitchenware` | yes | Everything to have ready **and clean** before starting. `id` is used by steps. |
| `ingredients` | yes | Each one: `product` (a product id) or `name` (no product, e.g. salt, water), `amount` + `unit` (`g`, `ml`, `piece`, `tbsp`, `tsp`, `pinch`), and optional `text` (how to say it. **Grams first for everything solid**, then the handy measure: "40 g (about 3 tbsp)", "840 g (2 packs)", "700 g (about ⅔ of the bag)". Spoons alone only for oil, spices, salt and frozen chopped garlic). |
| `steps` | yes | In order. Each step: `title` (required: one clear instruction a beginner understands, e.g. "Put the garlic in a cold pan"), `how` (required: the actions as a numbered list, whole plain sentences; heat as number + word, "Turn that burner to 5 (medium)"; the last action says how you know it's done, in plain words. Every action that uses an ingredient says **how much** (number + unit: "Cut 30 g of butter (about 2 tablespoons)") or that it is **all of it** ("all the prawns", "the whole 300 g tub"), so each step makes sense on its own: the app shows steps without the ingredient list.), `on` (a kitchenware id), `heat` (induction 1–9, 0 = burner off), `minutes` (how long it takes a beginner. Give it on every step you do with your hands too: without it the app plans only 1 minute), `timer` (true: the step has a timer; then exactly one `how` action is `{ "text": "…", "timer": true }` and gets the timer button), `why` (a few words, only where knowing why changes what Leon does). A `how` action is a plain string or `{ "text", "timer" }`. |

### Step timing (optional fields, added 21 Dec for the cooking mode)

| Field | What it is |
|---|---|
| `id` | Short name, e.g. `"pasta"`. Needed when another step waits for this one. Unique in the recipe. |
| `phase` | `ahead` (the day before, e.g. thaw in the fridge), `prep` (the "Before you start" list: thaw under water, measure spices, check the parsley) or `cook` (default). |
| `handsOff` | `true`: the step runs by itself once started (water boiling, pasta cooking, oven, rice cooker). Needs `minutes`. Its timer moves to the running cards and the next step can start right away. |
| `after` | `{ "step": "<id>" }`: wait until that step is done. `{ "step": "<id>", "left": 7 }`: start when it has 7 minutes left (this is how parallel work is written). The id must be an earlier step. Without `after`, a step comes when the previous one is done. |
| `watch` | What to keep an eye on while a hands-off step runs ("Stir once or twice"). |
| `ready` | On every step with `timer`: what has happened when the timer runs out, in a few plain words ("The pasta is cooked", "The water should be boiling now"). It's the first line of the timer alert; the second line is "Now: <the next step's title>". Without it the alert says "Time's up: <step title>". |
| `timerOptional` | `true` when Leon can see when it's done (water bubbling, garlic light golden, meatballs brown, rice cooker switches off): the timer button says "(optional)" and the main button is just "Done, next step". Leave it out when he can't see it (pasta, prawns frying, oven, simmering): then the main button starts the timer. |
| `packMinutes` | On the prep step where Leon has the pack in hand (e.g. "Weigh the pasta"): `{ "step": "pasta", "product": "<product id>", "minus": 1 }`. The app shows "Minutes on the bag [−] 10 [+]"; the timer of step `step` becomes the pack's minutes less `minus`, remembered per product on the phone. `step` must be a step with a timer, `product` one of the ingredients. Use it when the cooking time depends on the pack (pasta, rice, frozen food), and say "set it below" in the step's `how`. |

Example: `{ "id": "pasta", "title": "Put the pasta in the boiling water", "how": […], "on": "pot", "heat": 9, "minutes": 9, "timer": true, "handsOff": true, "watch": "Stir once or twice." }`, then `{ "title": "Put the garlic in a cold pan", "how": […], "after": { "step": "pasta", "left": 7 }, "on": "pan", "heat": 5, "minutes": 3 }`.

## Notes for later
- New fields get added to format 1 only if old files still read fine (like the step timing fields), otherwise format 2.
- One product per ingredient for now. **Improvement noted:** allow other stores' versions of an ingredient (e.g. Dia garlic as a second choice).
- Later (v2): a fresh option next to frozen or canned products.
