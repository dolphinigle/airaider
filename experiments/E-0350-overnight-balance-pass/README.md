---
id: E-0350
title: Overnight balance pass: goods budgets by making cost, reachability, the waiting list
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which need, dread and toggle draws break the designer's budgeting principle (what an item draws follows how hard its good is to make), what one rule fixes the class, which steps ask goods the base cannot reach by then, and what one bench pass at the end must read and tune?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0789, D-0790, D-0791]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/balance-2026-11-16 (from main c828e8cea)
---

## Question

The designer, 2026-11-16 (D-0789), verbatim: "pls do balancer properly. for example, the "wash day" is way too OP, seems like some budgeting is wonky? ... some goods are also kinda wonky balancing wise, e.g., requiring boots for work yard update is too hard, probably swap to Rope and move boots to Lumber Camp instead (replace iron axes). but yea budgeting, e.g., wash day might be ok if the water consumption is increased, it cant be the same consumption as say boots consumption since boots is way harder to create."

Phase 1 (this part; reading and scripts over the data, no bench): A, the consumption budget audit and a proposed rule; B, the reachability audit and the ruled Work Yard swap; C, the bench plan. Phase 2 (the bench) waits for the coordinator's ruling and for D-0790's decay branch on main.

## Setup

Worktree `/home/irvan/airaider-balance`, branch `code/balance-2026-11-16` from main c828e8cea. Scripts here, run from `v5/` with `npx tsx`:

- `audit.ts [--md]`: every need item, dread item and building toggle as the engine reads them (`needItems`, the building cards' toggles, `goodValue` from `base/tree.ts`), with the draw, the good's value, its making tier and chain, the effect and the WP of goods per point; the last column the proposed rule's draw. Output: `audit-table.md` (full table).
- `rule.ts`: the budget options (frame 1 / 2 / 4 / 8, the tier means, the tier medians), a merc's (thrall's) weekly WP draw per need with every item to tier T on. Output: `rule-table.txt`.
- `demand.ts [b1,b2,b3,b4]`: a typical base's weekly goods demand by good, now and under a budget (wk 20: 10 mercs to T2; wk 60: 17 mercs to T3, 12 thralls to T3; wk 120: 19 mercs to T4, 12 thralls to T4; every item on). Output: `demand-table.txt`.
- `reach.ts [--all]`: for each consumer, its good's cheapest making path: the highest building step on it, the buildings on it, the highest tile skill gate (`P.base.tile.minSkill`), the research depth. Output: `reach-table.txt`.

How the engine draws (read from the code):
- **Need and dread items** (`base/week.ts` `baskets`, `draws`): a unit draws Q = `P.morale.basketQ` 0.15 units a need a week (a thrall's dread 2Q, `dreadFactor`), split evenly over the items it gets; a durable good (`P.base.durableGoods`) at 1/4 (`durableRate`). Each item scores `P.morale.itemPoints[tier]` (1 / 2 / 3 / 4; a dread x 2 as Terror) whatever its good. So an item's draw ignores its good's value: Wash Day (water) and Boots draw the same 0.15 units for the same 2 Morale.
- **Building toggles** (production, Prestige and need-building output toggles; `base/week.ts` step 1, `base/wp.ts`): they already budget by value: units = `toggleInputShare` 0.5 x the extra WP (raw work x `toggleMod` 0.25 x eff) / `goodValue(good)`. Every toggle costs the same WP of goods per % of output. They are not outliers on cost; they are on reach (B).
- **A good's value** (`goodValue`, D-0302): its inputs' value plus its own work (the tier frame `P.base.goodValueWp` 1 / 2 / 4 / 8 less the inputs, at least 0.5). A tile yields eff / own work units, so the value is the WP the base spends to make one unit down the chain.

## Result

### A. Consumption budget audit

Full table: `audit-table.md` (150 rows). Water is 1.0 WP and boots 5.0 (leather 2.5 + rope 2 + 0.5): the same tier-2 Clothing slot costs 0.075 WP of goods per Morale point as Washing and 0.375 as Boots, five times as much.

Outliers, WP of goods per point against the tier's median (half or less, or twice or more):

| tier (median WP a point) | cheap for their effect | dear for their effect |
|---|---|---|
| T2 (0.15) | Washing (water) 0.075 (0.5x, the designer's case); woodenware in Food / Drink 0.037 (a durable) | Soap (Hygiene, Keep) and **Boots** 0.375 (2.5x) |
| T3 (0.20) | **Herbal bath** (herbs) 0.05; **Yard bath** (wood, Keep) 0.05; Keep woodenware 0.025 | Belts and clasps 0.525 (2.6x); Potions 0.775 (3.9x) |
| T4 (0.47) | Keep's Games 0.094, Cheese 0.15, Cloak 0.17, Meal 0.21; pottery, glassware, steel tools (durables) 0.04-0.10 | Spirit essence 0.975 (2.1x) |

The class: a tier's items all give the same points but draw the same units of goods worth 1 to 26 WP. Cheap goods in high tiers (water, herbs, wood, games in Keep) are the strongest items; long-chain goods (boots, soap, belts, potions, essences) the weakest.

**Proposed rule (D-0789 item 2, the fitting Claude's): an item draws its tier's WP budget of its good.** units = Q x (dread factor) x (durable rate) x `B[tier]` / `goodValue(good)`, with `B` = 1 / 2.5 / 5.5 / 14 WP a basket share (today's mean value of each tier's consumed item goods: 1.08 / 2.48 / 5.35 / 13.95). One new table (`P.morale.itemWp`), one line in `draws`; every item of a tier then costs the same WP for the same points, so cheap goods are drawn in bulk. Durables keep their 1/4 (they wear, D-0302's rule). The ration (an unserved basic need's tier-1 good) follows the same line: B[1] = 1, so vegetables, water, wood and herbs are unchanged and linen (1.5 WP) is drawn 0.10 instead of 0.15.

| item (alone in its basket; ÷ n items on) | now | proposed |
|---|---|---|
| **Clothing T2 Washing (water, 1 WP)** | 0.150 water | **0.375** (x2.5) |
| **Clothing T2 Boots (boots, 5 WP)** | 0.150 boots | **0.075** (x0.5) |
| Hygiene T3 Herbal bath (herbs, 1 WP) | 0.150 | 0.825 (x5.5) |
| Keep T3 Yard bath (wood, 1 WP; a thrall) | 0.300 | 1.650 |
| Hygiene / Keep T2 Soap (5 WP) | 0.150 / 0.300 | 0.075 / 0.150 |
| Medicine T3 Potions (15.5 WP) | 0.150 | 0.053 |
| Clothing T4 Fine clothes (23 WP) | 0.150 | 0.091 |
| Clothing T1 Linen (1.5 WP), also the ration | 0.150 | 0.100 |

Effect on a typical base's weekly demand (`demand-table.txt`; every item on, rough):

| base | WP of goods a week now -> proposed | the biggest moves (units a week) |
|---|---|---|
| wk 20 (10 mercs to T2) | 18.9 -> 18.5 | water 0.75 -> 1.31, boots 0.38 -> 0.19, soap 0.38 -> 0.19, linen 0.38 -> 0.25 |
| wk 60 (17 mercs to T3, 12 thralls) | 72.0 -> 74.8 | bandages 1.9 -> 4.3, herbs 1.0 -> 3.1, wood 0.7 -> 2.0, potion 0.36 -> 0.13 |
| wk 120 (19 mercs to T4, 12 thralls) | 157 -> 153 | herbs 0.8 -> 2.4, bandages 1.2 -> 2.6, games 0.9 -> 1.8, fine clothes 1.0 -> 0.6 |

Total demand holds (within 4%); the volume moves onto the cheap gathered goods. Herbs, which already run out (E-0290: 38 seed-weeks), would be drawn about three times as much by week 60: the bench must watch herbs, bandages, wood and water. The budget at the frame (1 / 2 / 4 / 8) instead would cut demand 20-38% at weeks 60-120 (Morale much cheaper late): not proposed.

### B. Reachability

Every consumer's good is makeable by its own tier (no step asks a good of a higher tier), so the offenders are by chain and skill gate (`reach-table.txt`, `!` rows). At tier 4 a deep chain is the point of the tier (essences, feast, fine boots: 4-9 buildings), so these are the tier 2-3 single toggles of production and Prestige buildings (need items have other items at the same tier; a hard one is a choice):

| step | good | path | proposed swap |
|---|---|---|---|
| **Work Yard T2 toggle** | boots | Tailor, Hunter's Lodge, Workshop, Farm; skill 4 | **DONE (ruled): Rope Slings on rope** (Workshop T2 from Farm flax, 2 buildings, skill gates 2 / 3); **boots move to its T3 Lumber Camp toggle (Work Boots)** in place of Iron Axes (4 buildings, skill 4, inside T3); T4 Hobnailed Boots unchanged |
| Hunter's Lodge T3 Gear Belts | belts and clasps | 6 buildings (Tailor, Smithy, Mine, ...) | draw leather (its own hides at the Tailor, 2 buildings) |
| Museum T3 Preserving (Prestige) | spirits | 5 buildings (Alchemy Lab, Kitchen, Farm, Workshop, Mine) | draw soap (Alchemy Lab, made at T2, 3 buildings) |
| Workshop / Tailor / Training Ground T2 (Blueprints, Patterns, Manuals) | parchment | 2 buildings, skill gate 6 | `minSkill.parchment` 6 -> 4 (one number) |
| Mess Hall T2 Fruit, Tavern T2 Juice | fruit | Farm, skill gate 6 | `minSkill.fruit` 6 -> 4 |
| Salon T3 Wine Service, Tavern T3 Wine | wine | 4 buildings, skill 7 | leave (a T3 drink, alternatives at the Tavern) |
| Laundry T2 Boots (item) | boots | 4 buildings, skill 4 | leave: the budget rule halves its draw; or swap tiers with Laundry soap (T3, makeable at T2): asked of the designer already ("the Laundry boots for Clothing, intended?") |
| Infirmary T3 Potions (item) | potion | 8 buildings, skill 8 | leave: Surgery and Spirits are its T3 alternatives; the rule cuts its draw to a third |

Build and step materials (T1-T2 wood, T3 planks or stone, T4 iron or clay) are all reachable a tier early.

### Built after the coordinator's ruling (D-0791)

- The rule: `P.morale.itemWp` 1 / 2.5 / 5.5 / 14 and `itemDrawShare(good, tier)` (`base/tree.ts`; `goodValue`, the chain cost a toggle divides by) in the engine's `draws`, the ration note, and the auto-player's `rationDraws` and `wantedAccess`. Every screen that prints a draw reads the engine (flow lines, `needsShort`, the week preview); the Needs drawer and the item cards print points and who draws, no units. Checked by reading the code, not in a browser.
- Swaps (page, re-ported): Gear Belts draws leather; Preserving draws **soap** (salt opens only at the Workshop's tier 4, so not reachable by a tier-3 base). `minSkill` parchment 6 -> 4, fruit 6 -> 4.
- Drawn goods whose chain value differs from the tier frame by over 1.5x (25, all above it): `value-vs-frame.txt`, for a later look.
- Typecheck clean; the touched tests (rations, base, food, tiles, policy-winter, events, event-screens, plots, roster, boosts, preload) pass after six expectations moved to the rule (B23, B24, D-0531's draw sum, the two ration draws, the Museum's toggle). The golden is not re-based (once, at the end of the bench).

### C. The bench plan

On main after the decay branch (D-0790) and this branch (the Work Yard swap, the budget rule if ruled) merge into the bench tree. Every heavy step under the machine's lock, one at a time. A round is: `bench --seeds 6 --weeks 120 --jobs 3 --dump` (about 5 min; the lines), `bench --seeds 12 --weeks 60 --jobs 3 --dump` (about 5 min; the opening and the Prestige trap on twice the seeds), and E-0290's `games.ts` 6 x 120 (about 17 min; fights, deaths, injuries and bed-weeks, the three paces, roster size by week). About 30 minutes a full round; fix rounds run only the parts their lever touches.

Lines and windows (E-0241's, E-0290's, and the new ones):

| line | window | why now |
|---|---|---|
| won easy / medium / hard | 97-100 / 90-96 / 85-93% | Retreat gone (D-0730), threat easing (D-0750) |
| hard's shown odds, bench wk 41-80 | 50-62% | 49.5% in E-0290 |
| fight seconds normal / boss | 10-18 / 16-26 | |
| first rung; rungs 60 / 120; rungs 60 by seed (12 x 60) | wk 2-3; 25-30 / 37-40; no seed under 20 | the Prestige trap (E-0290 h27: 12 and 10) |
| gold at 120; longest pile | 1,500-2,000; 10 wk or less | decay (D-0790) |
| decay, wk 1-30 | gold lost under 2% of the week's income; goods lost under 2% of goods made | the designer: "not noticable early game" |
| decay, wk 90-120 | gold and goods stocks level off (slope wk 100-120 near 0 on the seeds that hoard) | "you cant hoard too much" |
| decay control | gold and the top goods stocks at weeks 60 / 120 with the three rates at 0, one seed set in the same round | what decay changed, for the morning summary |
| Morale-walled; held by Morale wk 1-20 / later | 10-40%; about 10-15% | D-0771 put it at 9.8%; the budget rule moves Morale goods |
| mercs who left | none | |
| roster size by week 10 / 20 / 40, and the week the first Trader works, by seed | E-0290's medians 8 / 10 / 15 (no slower opening) | D-0788 (no plain Market recruit), D-0780 (Trader at T2) |
| XP pace (a level every N wk by band), held share | E-0290's 3 / 5 / 8 / 12.5 wk, held 11-14% | D-0711 (XP +15% a level from Lv 2) |
| deaths; injuries; bed-weeks a seed-week, share injured | 0.8-2.5 (open); reported | the bed habit |
| goods out, seed-weeks (water / wood / linen / herbs), no-medicine weeks | not worse than E-0290 (7 / 15 / 123 / 38; 30) | the budget rule's herbs, wood, water |
| quest-less weeks | reported (E-0290 1%) | threat easing |
| Wanted notice weeks named, Inn recruit star | reported | D-0712 |

Order (each fix only after the line before it holds, so one change does not hide another):

1. **R0, the whole merged tree as it lands** (decay, the Work Yard swap, the budget rule if ruled, everything unbenched since E-0290): a full round. Read every line.
2. **The Prestige opening** (before anything that moves the paths): if any 12 x 60 seed reads under 20 rungs by week 60 or Prestige-walled over 30%, the auto-player's `HABITS.ladderPushRungs` 3 -> 5 (or it builds the second Prestige building before the push ends); 12 x 60 plus 6 x 120.
3. **Fights**: hard's shown odds under 50%: `P.quest.enemyBudget.hard` 2.8 -> 2.75 (about +3 points), or the heal fee base 15 -> 10; read with Retreat gone and the threat easing in, which may already have moved them.
4. **Habits**: the auto-player beds any injured merc when a bed and the fee are there (read deaths, bed-weeks, injured share).
5. **Economy**: decay rates (gold, goods, perishables; the node's price) to the early / late lines; gold at 120; Morale-walled under 10%: `P.base.needStanding` 1 -> 0.5 is the lever the wrong way (it lowers Morale), so the lever there is the budget `B` or nothing; goods out (herbs, linen): the rule's draws, or a gather number (`minSkill` or a yield).
6. **R-final**: a full round on the final numbers; golden re-based once, the full suite once.

Rounds expected: R0, then 3 to 5 fix rounds (most a part round, 5-10 min; two full), then R-final: 5 to 7 rounds, 3 to 4 hours of machine time, inside the night.

## Verdict

(phase 1 done: the rule and the swaps are proposals awaiting the coordinator's ruling; the bench has not run)
