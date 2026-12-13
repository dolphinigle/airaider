# Weekly events

> **The full design (2026-12-13, D-1261, D-1262):** [event-design.md](event-design.md): AI flavor on authored facts, no choices, unit events, one event on 96% of weeks, each star valued against the Core Balancing Table, every reward and trigger. It supersedes the numbers below where they differ; nothing of it is built yet.

Independent good and bad one-week conditions shown at the start of the week before planning, from about week 3 to 5, in the manner of Darkest Dungeon town events. **Accepted by D-0406; implemented 2026-11-07 (D-0417, `v5/src/engine/events/`, tests `test/events.test.ts`).** Research: E-0099, games list in [reference](../reference/weekly-events-games.md). Every number is a placeholder for the balancer.

## Rules (D-0406, D-0372, D-0368, D-0370)

- An event bends one existing system for one week and re-prices a choice the player already makes; it never adds a task. It never changes order pay. Only a building's goods output changes, not its work output.
- Engine picks type, target, effect and tier; the AI writes only one flavour line (titles below are the fixed fallback). No permanent loss, nothing taken before the player can act, selling always works (D-0301), no raids, disease or betrayal. Every bad event shows an engine-written answer line naming the player's own stock and matching people or buildings.
- Presentation: tag, title, flavour line, effect lines, answer line; optional one-line forecast marked "likely". Plain text first; the GUI banner highlights the matching building or stock.

## Families

| Family | Rule (placeholder) |
|---|---|
| Output down (bad) | One production building's goods output −10% (mild) or −50% (strong) |
| Output up (good) | The same building +10% (mild) or +50% (strong) |
| Need Drain (bad) | One need drains ×2 |
| Need Met Free (good) | One need is met free; every item of that need switches ON automatically this week only, using no stock; the player's own toggles return next week |
| Free Stuff (good) | Wandering Sellsword: a free recruit of a random star (needs a free room; Inn odds). Windfall Cart: a free goods bundle. Found Cache: a free Unknown |
| Quest Danger (bad) | Foul Weather: foes +25%. Blood Moon: foes +40% and one extra foe a fight. Dread Fog: the squad starts at half HP. All end with the week |
| Quest Boon (good) | Favourable Omens: quest gold +25%. Hero's Welcome: foes −15% |
| Regional danger / boon (D-1126) | One region's quests (a biome group: Blizzard, Rockfall Season, Overgrowth, Sandstorm, Floods, Bandit Summer): foes and rewards +25%; its boon (Thaw Roads … Harvest Fair): gold +25%. The week's board always has a card in that region (D-1103 point 1012) |
| Market and Inn | Washed-Out Road (bad): Market stock halves, no premium tickets, selling works. Travelling Merchant (good): a one-week stall. Mercenary Caravan (good): +1 recruit ticket. Quiet Road (bad): none. (The Visiting Surgeon, Infirmary healing ×2, went with the heal work it doubled: D-0671, D-0672.) |

## Names: production buildings

The Icehouse, the Pyre and the Ritual Site and their events went with D-0574 (merged into the Laboratory).

| Building | Down, mild | Down, strong | Up, mild | Up, strong |
|---|---|---|---|---|
| Farm | Scarecrow Toppled | Locust Summer | Kind Rains | Bumper Harvest |
| Pasture | Broken Fence | Stampede | Green Grass | Calving Season |
| Hunter's Lodge | Scarce Game | Empty Woods | Fresh Tracks | Great Migration |
| Work Yard | Rotted Timber | Flooded Yard | Dry Logs | Windfall Grove |
| Mine | Loose Rubble | Shaft Collapse | Shallow Vein | Rich Seam |
| Workshop | Warped Boards | Woodworm Scare | Seasoned Lumber | Master Joiner's Visit |
| Tailor | Moth Season | Dye Spill | Fine Flax | Silk Caravan |
| Smithy | Damp Coal | Cracked Anvil | Good Draught | Forge Fever |
| Alchemy Lab | Cloudy Vials | Volatile Batch | Clear Spring | Inspired Brew |
| Kitchen | Smoky Hearth | Grease Fire Scare | Sharp Knives | Cook's Inspiration |
| Shrine | Quiet Prayers | Doubt Among the Faithful | Pilgrim Visit | Blessed Week |
| Laboratory | Static Haze | Short-Circuited Coils | Charged Air | Storm Overhead |

## Names: needs

Each need has a strong pair and a mild pair (D-1103 point 946, the designer: "add the midler version of goods event, e.g, dinstead of free drink, 50% less drink. similarly to consumption, 50% more and 100%"). The mild pair is 1★ and is drawn twice as often as the strong one (weights 4 and 2, the old 6 split; Claude's numbers). The thralls' three needs (Lean Rations and the rest) have the same four, in `engine/events/data.ts`.

| Need | Drain ×2 | Met free | Mild: used ×1.5 | Mild: used ×0.5 |
|---|---|---|---|---|
| Hygiene | Mud Season | Bath Day | Dusty Week | Soap Sale |
| Food | Hungry Week | Feast Day | Big Appetites | Neighbours' Pot |
| Drink | Heat Wave | Open Cellar | Dry Throats | Cool Spell |
| Clothing | Cold Snap | Clothing Drive | Chilly Week | Mild Weather |
| Entertainment | Dull Week | Festival Week | Restless Week | Street Players |
| Medicine | Cough Season | Healer's Fair | Sniffles | Clean Air |

## Director and weights (placeholders, the balancer's)

Nothing random before week 10; then one roll a week (D-1153, D-1103 point 635): no event on about 20% of the weeks, else one, bad, good or company mood at 0.3 : 0.45 : 0.2. At least 2 weeks between bad events (the calm after a hard week removed, D-1131). Pools are weighted so that **scarier is rarer and later** (mild output change 8, need events 6, Market/Inn 4, strong output change 3, Foul Weather 3, Blood Moon 1.5, Dread Fog 1; strong events from week 8 to 10, Blood Moon from 15, Dread Fog from 20); each weight is multiplied by fit and cut by a cooldown of about 8 weeks, with no repeat on one target within 4 weeks. Open for the balancer: density, the forecast line, how scary Quest Danger gets. Later layers: chains, recurring town characters. **Seasons (D-0426, built):** in a winter week the calendar halts the Farm's, Pasture's and Hunter's Lodge's food, so no output event lands on those three then (no double halt); Hungry Week and Feast Day still may ([base.md](base.md) "Calendar").


## Key events (D-0603)

The designer, 2026-11-14: "a one time event that happens when inn is first opened (free recruits)", "same with market", "(it happens the next week)". A key event fires **once a game**, at the start of the week after its milestone is first reached (the building first stands), **on top of** the week's ordinary draw: it is in force for that week like a dealt event (the banner, the report's events, the text UI and the history line show it) and is remembered as done (`events.keysDone`). Its target keeps the week's draw off that target that week (one event per target a week). It is not in the draw's spacing or cooldowns. The GUI opens it as a reward popup (D-0593) as the week opens, before the week's event card: the title, the flavour, what arrived, and a Go to the screen it is used on when that door is listed there (else a plain close); once per save, week and event. The table (`KEY_EVENTS` in `events/data.ts`; numbers placeholders; the designer names further ones):

| Key event | Milestone | Effect |
|---|---|---|
| The Inn Opens | the Inn first stands | two free recruit Strangers (Wandering Sellsword's free recruit ticket, twice; a recruit still needs a free room to hire) |
| Market Day | the Market first stands | the Travelling Merchant's stall for the week (sells without a Trader, carries the premium tickets) |
| The Warehouse Opens | the Warehouse first stands | one free Uncommon consumable (D-0970; drawn as D-0994's catalogue, its own stream); its line explains the Inventory |
| The Prison Opens | the Prison first stands | one free 1★ captive Unknown (D-1103 point 1218, the designer: "add an event that gives you one 1* captive ticket the week after you build the prison") |

A new key event is one row: `{ id, title, flavor, milestone: { built }, effect, times? }` with an existing effect kind (`freeItem`, D-0970, gives the Warehouse's consumable).

## As built (D-0417)

- **When:** dealt as the week begins, before the board, the Inn and the Market are made; the banner shows on the board and the base, the names on the week's report and its history line. The deal draws only the game's seeded rng, in a fixed order.
- **Type, then target.** The weights above are per type; a type with no fitting target is out, then the target is picked by fit (a bad Output event needs a staffed building, a bad Need Drain a serving need building, Washed-Out Road a Market, Quiet Road an Inn that recruits; a free recruit needs a free room). One event per target a week.
- **Schedule (D-1153, D-1103 point 635):** no random event before week 10 (`P.events.firstWeek`); from it ONE roll a week: no event on 20% of the weeks (`noEventShare`), else one, its side by `P.events.sides` (bad 0.3, good 0.45, company mood 0.2) among the open sides. Bad events at least 2 weeks apart (no calm after a hard week: removed, D-1103 point 502, D-1131). The events the player's own doing causes come on top, uncapped: milestones, the calendar's, threats and their consequences, faction standing, relation and reward events, relationship events, merc moments and the moment of the week; each bad event's rumour comes with it.
- **Effects:** Output events scale only the goods a production building makes, never its work output. Need Drain: baskets draw x2. Need Met Free: the building (built, not dark) counts as serving with every owned item ON, nothing drawn, the player's toggles untouched. Quest Danger and Boon are stamped on each quest card (foes' HP and damage x1.25 / x1.4 with one extra foe at the same strength each / x0.85; gold x1.25), so the shown odds include them; Dread Fog starts the squad at half HP (odds included). Washed-Out Road keeps every other ware and drops the premium tickets; the Travelling Merchant gives a stall even with no Market, no Trader needed; the Caravan and the free-recruit, free-Unknown gifts are Unknown tickets at the Inn's star odds.
- **Banner:** tag, title, flavour line, effect lines (the plain numbers), answer lines (stock, people and buildings of the player's own). Titles and flavour are the fixed fallbacks; no AI call yet.
- **Balancer knobs:** `P.events` (density: noEventShare, firstWeek, sides; spacing; cooldowns; weights and minWeek per type; scarinessWeightCurve; every magnitude).
