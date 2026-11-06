# Weekly events

Independent good and bad one-week conditions shown at the start of the week before planning, from about week 3 to 5, in the manner of Darkest Dungeon town events. **Accepted by D-0406; not implemented.** Research: E-0099, games list in [reference](../reference/weekly-events-games.md). Every number is a placeholder for the balancer.

## Rules (D-0406, D-0372, D-0368, D-0370)

- An event bends one existing system for one week and re-prices a choice the player already makes; it never adds a task. It never changes order pay or craft requests. **Crafts are exempt** from output events until tested: only a building's goods output changes, not the Crafting desk's labour.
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
| Market and Inn | Washed-Out Road (bad): Market stock halves, no premium tickets, selling works. Travelling Merchant (good): a one-week stall. Mercenary Caravan (good): +1 recruit ticket. Quiet Road (bad): none. Visiting Surgeon (good): Infirmary healing ×2 |

## Names: production buildings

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
| Icehouse | Thin Ice | Meltwater Week | Cold Nights | Deep Frost |
| Shrine | Quiet Prayers | Doubt Among the Faithful | Pilgrim Visit | Blessed Week |
| Ritual Site | Muffled Chants | Stars Turn Away | Candles Burn Steady | Black Moon |
| Pyre | Damp Embers | Smothered Pyre | Dry Kindling | Roaring Pyre |
| Laboratory | Static Haze | Short-Circuited Coils | Charged Air | Storm Overhead |

## Names: needs

| Need | Drain ×2 | Met free |
|---|---|---|
| Hygiene | Mud Season | Bath Day |
| Food | Hungry Week | Feast Day |
| Drink | Heat Wave | Open Cellar |
| Clothing | Cold Snap | Clothing Drive |
| Entertainment | Dull Week | Festival Week |
| Medicine | Cough Season | Healer's Fair |

## Director and weights (placeholders, the balancer's)

Nothing in weeks 1 and 2; a scripted good event in week 3 and a scripted bad one in week 5; then two independent rolls a week (bad about 30%, good about 45%) each with a none weight. At least 2 weeks between bad events; at least one event every 3 weeks; the week after a lost quest, an injury or debt skips the bad slot. Pools are weighted so that **scarier is rarer and later** (mild output change 8, need events 6, Market/Inn 4, strong output change 3, Foul Weather 3, Blood Moon 1.5, Dread Fog 1; strong events from week 8 to 10, Blood Moon from 15, Dread Fog from 20); each weight is multiplied by fit and cut by a cooldown of about 8 weeks, with no repeat on one target within 4 weeks. Open for the balancer: density, the forecast line, how scary Quest Danger gets. Later layers: seasons, chains, recurring town characters.
