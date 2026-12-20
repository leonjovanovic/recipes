# Shopping list: data format and link rules

Rebuilt on 20 December 2026 from the shopping-list page the skill made in its test run (hake tray + meatballs). The original version of this file was lost.

## How to build a list

1. Copy `assets/shopping-list.html`.
2. Replace the JSON inside `<script id="data" type="application/json">` with the new list. Keep it valid JSON. Don't touch the CSS or the script below it.
3. Publish it as an artifact (a page the person opens on their phone in the shop).

The example data in the template (hake tray + meatballs from Mercadona) shows every field in use.

## Top-level fields

| Field | Required | What it is |
|---|---|---|
| `title` | yes | Page heading, e.g. "Hake tray + meatballs". |
| `key` | yes | Unique id for saving ticks on the phone, e.g. `"mercadona-2026-12-19"`. Use a new key for every new list, or old ticks carry over. |
| `subtitle` | yes | One line: store(s), portions, "Tick things off as they go in the basket." |
| `footnote` | yes | Where the links go and how fresh the prices are (date). Be honest, e.g. links go to Findit because Mercadona's site blocks automated checks. |
| `recipes` | yes | List of `{ "id", "name", "short" }`. `id` is a short letter used in `need`. `short` is the button label. With 2+ recipes the page shows "All dishes / X only" buttons. |
| `stores` | yes | List of `{ "id", "name", "note"? }`. Max 3 stores. Items are grouped by store in this order. |
| `sections` | yes | List of `{ "id", "name" }` for aisles, in walking order (e.g. fresh, dry, cold, frozen). |
| `items` | yes | The products, see below. |

## Item fields

| Field | Required | What it is |
|---|---|---|
| `id` | yes | Unique short id. |
| `section` | yes | A section id, or `"home"` for the "Before you leave: check your kitchen" group at the top (oil, butter, spices, salt, things they probably have). |
| `store` | yes, unless `section` is `"home"` | Store id. |
| `name` | yes | Plain English name, e.g. "Raw beef meatballs". |
| `label` | yes | Exact Spanish name on the pack, with size, e.g. "Albóndigas de vacuno, 420 g". |
| `need` | yes | Object of recipe id → amount that recipe uses, e.g. `{ "h": "2 tbsp", "m": "1 tbsp" }`. Shown as coloured tags. An item only shows for the recipes listed here. |
| `buy` | yes | Exactly what to grab, e.g. "2 packs (420 g each)". |
| `buyBy` | no | Recipe id → different `buy` text when shopping for one recipe only. |
| `url` | no | Product link with a photo. Leave out for salt, pepper and similar. |
| `urlBy` | no | Recipe id → different link when shopping for one recipe only (e.g. smaller pack). |
| `price` | no | Price as shown, e.g. "5,80 € a pack". |
| `note` | no | Shelf tip or what to check on the label ("sin espinas", "cruda, not cocida", which variety not to take). |
| `gem` | no | Local tip: why this product is worth it. Shown in a highlighted box. |
| `always` | no | `true` to show the item even with no `need`. |

## Link rules

- Every bought item gets a link with a photo, so the person can find it on the shelf.
- Prefer the store's own product page. Mercadona's site blocked automated checks, so the lists used Findit (finditapp.es), which mirrors Mercadona's online shop and has a "Ver en la tienda" button. Say so in `footnote`.
- Open each link before using it and check the photo, name and size match the item. A wrong photo sends them to the wrong shelf.
- Never invent links, prices or pack sizes. If you couldn't verify something, say what to check in the shop in `note`.

## Content rules

- 4 portions per recipe by default (2 now, 2 lunch boxes).
- One store is best, two is fine, three only if really worth it.
- Round to whole packs, and say how much of the pack is used ("about 700 g, two-thirds of the bag").
- Name the variety to avoid confusion (pimentón dulce, not picante or de la Vera).
