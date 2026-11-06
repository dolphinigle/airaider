# Crafting: the materials bench

One bench solves every recipe and every client request: pick up to 3 Materials whose element amounts hit the target exactly while keeping their stars high (D-0403). Accepted 2026-11-06; **built 2026-11-07 (Pieces wing, Goods and Inspirations as stub data, D-0419)**; numbers in the mocks are illustrative, the balancer sets them.

A **recipe** is a target you know; a **request** is a target someone gives you. The request type only decides which skill is tested on the crafter (D-0403).

## Groups (D-0403, D-0395, D-0396)

| Group | Skills | Elements (4 to 5, to finalise) | Makes |
|---|---|---|---|
| Pieces | Smithing, Tailoring, Crafting | Metal, Hide, Cloth, Wood, Bone | Pieces (weapon, armor, clothes, furniture, tool) |
| Goods | Alchemy, Medicine (Doctor), Cooking | Fire, Water, Earth, Air, Spirit | goods |
| Inspirations | Lore, Roguery, Artistry (D-0410) | Glory, Grief, Dread, Piety, Wit | Pieces (book, map, painting, statue, counterfeit, false papers) |

Each group has its own elements, Materials, shelf and Market stock. Group elements never mix.

## Material

- One element of its group, amount 1 to 3. Base star 1 to 5, which becomes Craftsmanship and is never rerolled.
- 0 to 3 qualities, stars 1 to 3, **separate from the group elements** (the typed slots of D-0396: Skill, combat Element, Style).
- 0 to 1 trait: a conditional multiplier by use (Toxic x0.2 in Cooking, x1 in Alchemy), applied to that Material's star in the average. A harder request can ask for a trait.
- Identify is engine-dealt. Stock and Market are listed grouped by element.

## Request and bench

- A request has a type, 1 or 2 elements with exact amounts, an optional bonus (a quality with a minimum average star) or trait, a client, pay and a due date. 3 to 4 orders a week, mostly random; mostly unfillable is fine if one is fillable.
- Bench: up to 3 Materials, element sums exact. Craftsmanship = average effective star; pay rises with it, the bonus adds 25%. Materials are consumed. "Suggest a set" fills the best exact set from stock (D-0394 Repeat best).
- **Reroll:** costs a currency (Alchemy-minted) and a bench action; redraws a Material's qualities only; Path-of-Exile risk, no keep-old, no undo (D-0403).

## The Artisans' Hall (D-0409, provisional)

Crafting starts as **one building, the Artisans' Hall**, which hosts the Crafting desk. It is unlocked by Library research (which holds Prestige while on), then built with goods and gold. Build gives the Pieces wing and the first Artisan slot (any craft skill); the Goods and Inspirations wings are upgrade nodes, as are more Artisan slots, shelf size, request board 3 to 4 and reroll supply; every upgrade holds Prestige while on and costs mostly gold (D-0409). The existing skill workshops stay home production. **This structure is provisional:** Claude may change it to three buildings or nine after playtest or bench results by recording a new decision; a wing is a data line. Inspirations skills are Lore, Roguery and Artistry (the renamed Performance, D-0410).

## The Crafting desk (D-0405)

Crafting has its own screen, separate from the Contracts Office. Tabs for Pieces, Goods and Inspirations (a tab appears when its first workshop is built); each shows the week's 3 to 4 client requests, the Materials shelf grouped by element, the bench with Suggest a set, and reroll. Crafters are the Hall's **Artisans** (D-0409); the skill the request needs is the skill tested. **Labour a week = their total work points, one craft each**, shared by the open wings. The hardest request you can take follows the best BASE skill among them (sketch: Tier I from 1, II from 4, III from 7). Materials come from the Market and quest drops; buying them is the gold sink.

## Later, not slice 1

Tier II/III Materials, three-element requests, Alchemy Combine, near-miss bands, pick count 2/3/4, the Chronicle as a source of Inspirations, Roguery's examiner check and Heat. Shelved: D-0398 ratio bench, Fold and Edits-on-a-Piece; D-0399 Motif hand.

Build the Pieces group first: one engine, three data tables (elements, qualities and traits, request types). Every screen has a plain-text form; the reference flow is `experiments/E-0098-*/bench-mock.html`. Open: first-slice tables, the skill's role, how Craftsmanship and qualities become Piece stats, Chronicle feeding Inspirations, the weekly board mix across groups.

## Implementation notes (D-0419; not design changes)

- Code: `v5/src/engine/craft/` (data.ts holds each wing's tables; a wing is one `GroupDef`), text screen `craft` (`v5/src/cli/screens/craft.ts`) and the GUI `Crafting.tsx` (D-0420: requests, bench of three slots, shelf, Market stall, queue; the Week plan shows Artisans as crafting and links to the desk). Both read the same engine helpers (ETA, gate, block reasons, effective stars).
- **Labour:** Craft queues the job (Materials spent, pay stamped); at End week the Artisans' output (WP) finishes the queue oldest first; a craft the week's labour cannot finish carries over weeks. A craft needs points x 0.5 WP. Delivery pays gold. Unused labour is lost. Cancel returns the Materials.
- **Gate:** Tier I/II/III need an Artisan at home with BASE level 1/4/7 in the request's skill.
- **Sources:** the Market's weekly stall (the Market building must stand), the Hall's first shelf, and 2 unidentified Materials per won quest; Identify is one free click that rolls qualities and traits. Orbs are bought at the Market.
- **Requests:** dealt at week start per open wing (3, or 4 with "Fourth request"); one is built from the shelf so it is fillable; the rest are random. Open requests lapse at the next deal.
- Placeholder numbers: `P.craft`. Own gear stays on the forge; D-0396 Piece stats are not built.
- **The auto-player (D-0421, E-0068):** `v5/src/cli/policy.ts` researches, builds and staffs the Hall (the Artisan with the best BASE Pieces skill; a second for a skill the lead lacks), crafts the request with the most net gold per WP of labour at a pay-over-Materials margin, buys stall Materials toward a request, rerolls rarely and opens wings only once the desk is proven. The bench plays it per gold-avenue profile (`bench --profile spread|quest|requests|craft`, BT-009). Implementation notes only; no design change.
