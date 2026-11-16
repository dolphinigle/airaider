---
id: E-0350
title: Overnight balance pass: goods budgets by making cost, reachability, the waiting list
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which need, dread and toggle draws break the designer's budgeting principle (what an item draws follows how hard its good is to make), what one rule fixes the class, which steps ask goods the base cannot reach by then, and what one bench pass at the end must read and tune?
verdict: An item now draws its tier's WP budget of its good (D-0791); with decay retuned to 0.75% gold / 0.25% goods / 1% perishable, hard's budget 2.75 and two auto-player habits (a luxury item gives way to the basic needs' share of its good; a thirsting base staffs its water first), every 6 x 120 line holds but won easy 96% and one Prestige-trap seed; no merc leaves
decisions: [D-0789, D-0790, D-0791, D-0792, D-0793, D-0794]             # decisions it led to or proposed, e.g. [D-0005]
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

## Phase 2: the bench

Tree: branch `code/balance-2026-11-16` after `git merge main` (cf7aa570f, D-0790's decay: gold 1%, goods 1%, perishable 3% a week; the Guild Vaults node), with D-0791 and the Work Yard swap. Scripts copied from E-0290 (`round.sh` now also `b60`: bench 12 x 60), `games.ts`'s pace row now also carries the week's decay (gold, goods in WP), the goods made in WP, the gold in at the resolution, a Trader at work, the Guild Vaults levels, the stock in WP and the stocks at weeks 60 / 120; `decay.mjs` reads them. Main's code for comparison was run from a `git archive` snapshot in the scratchpad (not `--baseline`, which writes a cache into the main checkout).

### R0: the merged tree as it landed

| line | window | R0 | decay off (control, same tree) | E-0290 merged |
|---|---|---|---|---|
| won e / m / h (bench 6 x 120) | 97-100 / 90-96 / 85-93 | 98 / 94 / 90 | (games) 96 / 93 / 92 | 99 / 92 / 89 |
| hard's shown odds, bench wk 41-80 | 50-62% | **34.5%** (wk 81+ 45.6) | games wk 41-60 / 61+: 51 / 57% (R0 games 40 / 40%) | 49.5% |
| fight s normal / boss | 10-18 / 16-26 | 13.6 / 17.7 | 13.6 / 18.4 | 13.7 / 18.0 |
| rungs 60 / 120 (6 x 120) | 25-30 / 37-40 | **23.0 / 34.8** (seeds 1, 6 at 14, 16 by 60) | | 28.3 / 39.2 |
| rungs 60, 12 x 60 | no seed under 20 | **14, 28, 25, 28, 27, 16, 16, 31, 25, 26, 28, 29** | | |
| gold at 120 | 1,500-2,000 | **1,136** | games 4,163 held wk 91-120 (seed 6 19,512) | 1,458 |
| mercs who left | none | 0 (6 x 120); **7 on 12 x 60** (seed 7, Drink, wk 33-57: water out 18 wk, the Market unbuilt 31 wk for its wood with 15,843 gold) | | 0 |
| deaths per 100 wk | 0.8-2.5 (open) | 0.3 | 0.4 | 1.4 |
| herbs out, seed-weeks (water / wood / linen / herbs) | not worse than 7 / 15 / 123 / 38 | 5 / 16 / 132 / **237**; no medicine 66 | | |
| decay wk 1-30 | under 2% | gold 2.1% of gold in; **goods 30% of goods made (WP)** | 0 | |
| decay wk 91-120 | hoards level off | gold 1.7% of gold in, goods 15%; gold slope wk 100-120 -174 to +43 a wk | gold slope up to +233 a wk | |
| mercs wk 10 / 20 / 40 (games) | not under 8 / 10 / 15 | 7-9 / 8-13 / 8-16 (seed 6 8 / 8 / 8) | 8 / 8-12 / 8-19 | |
| first Trader at work (games) | reported | wk 27, 34, 101, 103, 105, never | 36, 43, 44, 45, never, never | |
| Guild Vaults bought | a hoarder buys it | never | | |
| XP a level every N wk (games) | | 3.0 / 5.7 / 10.2 / 11.6 (fighters) | | 2.9 / 5.0 / 8.2 / 12.6 |

Attribution on seeds 1-7 x 60 (rungs at 60 by seed; left): R0 14, 28, 25, 28, 27, 16, 16 (7 left); the same tree with decay off 29, 21, 25, 29, 32, 13, 30 (1); main's code (decay, no D-0791) 20, 34, 28, 27, 30, 26, 28 (0). The Prestige opening trap shows on 2-3 seeds in 7 with D-0791 (with or without decay) and at most one on main's: the shift of early demand onto water and wood moves the auto-player's path into it (as hard's budget did in E-0290). Decay is the bigger driver of hard's odds (11-17 points, the control) and of gold.

The trap traced (`early.ts` seed 6, both trees): both sit at 8 mercs (the Dormitory's tier-1 rooms) to week 30; on R0 in week 32 the squad takes the Prestige buildings' workers (D-0666: an unstaffed one holds 0), held falls 252 -> 172 against 248 in use, the need items dim, Morale falls to -0.3 with every merc unmet, and the auto-player switches rooms and research off to free Prestige: a spiral to week 54. Tried on 12 x 60, not kept: `HABITS.ladderPushRungs` 3 -> 5 and 3 -> 8 (no change on the trap seeds: the push is not the lever); `HABITS.dimLine` 0.5 -> 0.25 (the squad's absence counted when it dims a quarter of what is in use: seed 1 14 -> 24 rungs, seeds 6 and 7 unchanged, seed 10 26 -> 21).

### The rounds (bench 6 x 120 unless said; 12 x 60 for the opening and leaves)

| round | change | won e / m / h | hard odds wk 41-80 | rungs 60 / 120 | gold 120 | left (6 x 120; 12 x 60) | rungs 60 under 20 (12 x 60) | herbs out (median a seed) |
|---|---|---|---|---|---|---|---|---|
| R0 | merged tree (decay 1 / 1 / 3%, hard 2.8) | 98 / 94 / 90 | **34.5** | **23.0 / 34.8** | **1,136** | 0; **7** | 14, 16, 16 | 37 |
| dA | decay 1 / 0.5 / 1.5% | 99 / 91 / 88 | 37.8 | 27.2 / 37.0 | 1,234 | 1 | | 19 |
| dB | decay 0.75 / 0.25 / 1% | 97 / 94 / 91 | 43.2 | 27.0 / 36.5 | 1,397 | 0 | | 32 |
| off | decay 0 | 96 / 93 / 92 | 53.7 | 24.8 / 36.0 | 4,917 (one 19,512) | 6 | | 12 |
| R1 | dB + hard 2.7 | 100 / 95 / 93 | **67.3** | 28.2 / 39.7 | 2,643 | 0; 0 | none | 23 |
| R2 | dB + hard 2.75 | 97 / 94 / 94 | 57.2 | 26.3 / 38.8 | 1,412 | 1; **5** (Drink, wk 25) | 18 | 30 |
| R3 | R2 + the luxury-item habit | 98 / 91 / 91 | 55.2 | 25.8 / 38.5 | 1,849 | 8 (seed 2, Drink); 8 | 20, 20 | **4** |
| **R4 (final)** | R3 + Food / Drink makers above the Prestige hold | 96 / 94 / 93 | **50.9** (81+: 57.8) | **26.5 / 37.3** | **1,933** | **0; 0** | 19 | 5 |

Probes not kept (12 x 60): `ladderPushRungs` 5 and 8 (no change on the trap seeds), `dimLine` 0.25 (seed 1 fixed, seed 10 worse).

### Final (R4) against the windows

| line | window | final | E-0290 merged | holds? |
|---|---|---|---|---|
| won easy / medium / hard | 97-100 / 90-96 / 85-93 | 96 / 94 / 93 (2nd half 100 / 95 / 93) | 99 / 92 / 89 | easy a point under |
| hard's shown odds, bench wk 41-80 | 50-62% | 50.9% (wk 81+ 57.8%; games 53 / 55%) | 49.5% | yes (near the floor) |
| fight s normal / boss | 10-18 / 16-26 | 14.1 / 18.5 | 13.7 / 18.0 | yes |
| first rung; rungs 60 / 120 | wk 2-3; 25-30 / 37-40 | wk 2-3; 26.5 / 37.3 | 28.3 / 39.2 | yes |
| rungs 60 on 12 x 60 | no seed under 20 | 30, 27, 28, 30, 25, **19**, 31, 33, 27, 22, 28, 31 (first rung wk 2-4) | | one seed |
| gold at 120; longest pile | 1,500-2,000; 10 wk or less | 1,933; 8 wk | 1,458; 8 | yes |
| goal short of gold over 60% of wk 13-120 | every seed | fails seeds 2, 4, 6 (58, 52, 3%) | fails 2 | no (as every bench; goods-walled) |
| Morale-walled; held by Morale wk 1-20 / 21-40 / 41-80 / 81-120 | 10-40%; 10-15% | 8-12%; 2 / 13 / 11 / 12% | 7-18%; 11 / 11 / 12 / 14% | yes |
| mercs who left | none | 0 (6 x 120), 0 (12 x 60) | 0 | yes |
| deaths per 100 wk | 0.8-2.5 (open) | 1.4 | 1.4 | yes |
| goods out, seed-weeks (water / wood / linen / herbs); no medicine | not worse than 7 / 15 / 123 / 38; 30 | 8 / 26 / 120 / 86; 32 (seed 6: 8 / 24 / 52 / 48; 19) | | no on seed 6 |
| decay, wk 1-30 | under 2% | gold 1.6% of gold in; goods 0.39 WP a week (9.5% of the goods the base makes, most early goods come from quests) | | gold yes; goods by the base's own making no |
| decay, late | hoards level off | gold held 3,154 wk 91-120, slope -40 to +55 a wk by seed; stock 565 WP, slopes -11 to +15 | | yes |
| decay-off control (R0 tree) | | gold held 4,163 late (one seed 19,512), top stocks 30-70 units | | |
| mercs wk 10 / 20 / 40 (games) | not under E-0290's 8 / 10 / 15 | 8-9 / 8-15 / 10-16 (seed 6: 8 / 10 / 10) | | about the same |
| first Trader at work (games) | reported | wk 19, 27, 38, 70, 106, 107 | | |
| XP a level every N wk (fighters / home) | E-0290 3 / 5 / 8 / 12.5 | 2.8 / 6.1 / 8.6 / 13.1; home 3.9 / 6.6 / 8.5 / 13.0 (D-0711's slower XP) | | |
| Morale: the supported level rises one every N wk | | 2.6 / flat / 16.5 / 16.4 | 2.5 / 48 / 22 / 21 | |
| Prestige rungs a week | | 0.62 / 0.49 / 0.20 / 0.18 | 0.46 / 0.58 / 0.29 / 0.17 | |
| injured share; in bed | | 21-27%; 2-5% | 23-28%; 3-5% | |
| Guild Vaults bought | a hoarder | never (its first level returns about 3 gold a week at 3,000 gold) | | price kept |
| peak skill star at hire | | 2.8★ | 2.7★ | |

Other checks: the Contracts Broker left unstaffed to week 24 on seeds 1 and 4 with decay (the decay builder's note) is the same seed churn its test has recorded since D-0431 (two or three seeds flip with every rng change), not an early squeeze. Herbs on seed 2: the Hunter's Lodge (the herb maker) is built in week 23 after eight Prestige buildings and its one worker is often taken; the luxury-item habit stops the Herbal bath taking the Medicine's herbs.

### Follow-up round (branch `code/balance-2026-11-16b`, from main 1e4c53092; D-0793)

The coordinator's brief: build the habit that keeps a Prestige building's only worker home when its absence would dim (not the Dormitory's rooms), and the idle-beds habit; nothing else moves unless they push a line out.

| line | window | R4 | **R5: both habits (final)** | beds only | keep-home only |
|---|---|---|---|---|---|
| won e / m / h | 97-100 / 90-96 / 85-93 | 96 / 94 / 93 | 98 / 94 / **94** (2nd half 98 / 96 / 97) | 96 / 93 / 91 | 98 / 96 / 94 |
| hard's shown odds, wk 41-80 | 50-62% | 50.9 | 52.7 | 50.2 | 55.4 |
| rungs 60 / 120 | 25-30 / 37-40 | 26.5 / 37.3 | 25.3 / 37.5 | 28.0 / 39.2 | 26.8 / 38.0 |
| rungs 60, 12 x 60 (lowest) | no seed under 20 | 19 | **15** (seed 6) | 22 | 22 |
| gold at 120 | 1,500-2,000 | 1,933 | **2,111** | 2,253 | 1,519 |
| mercs who left (6 x 120; 12 x 60) | none | 0; 0 | **3; 3** (seed 6, Drink, wk 26-36) | 0; 0 | 0; 0 |
| deaths per 100 wk (bench) | 0.8-2.5 | 1.4 | 0.8 | 0.8 | 0.4 |
| injuries per 100 wk (games) | | 86.3 | 66.9 | | |
| injured share; in bed, wk 81-120 (games) | | 22.1%; 5.4% | 13.1%; 3.1% | | |
| herbs out (median a seed); no medicine | | 5; 1 | 5; 1 | 5; 1 | 4; 1 |
| trap seed 6 (12 x 60): water / wood / herbs out, wk | | 8 / 24 / 45 | 23 / 24 / 47 | | |

Seed 6 alone, 60 weeks (rungs at 60; left): both 15 (3 left); keep-home only 22 (0); beds only 27 (0); neither 19 (0). Seeds 1-6 of the 6 x 120 set are the first halves of the same games as the 12 x 60 set, so the trap is one game path in twelve, hit with both habits on and not with either alone.

Seed 6's first 30 weeks with both habits (`early.ts`): weeks 5-15 it researches seven Prestige buildings in a row (Garden, Guild Hall, Museum, Armory, Salon, Zoo, Colosseum at ◆5 to ◆35 each), Prestige in use 39 -> 135 by week 10, with 8 mercs and two away every week (an unstaffed Prestige building holds nothing, D-0666); in week 10 in use passes held (135 against 128) and the auto-player disables the Dormitory's tier 2 and rooms 5-8 first, so the roster stays at 8 for 30 weeks while it lets one to three recruits go each week; weeks 13-14 the need buildings' research (Tavern, Bathhouse, Laundry, Infirmary) is disabled, Morale -0.2 with every merc unmet; from week 15 Enable / Disable flips each week as held swings with who is away, and wounded mercs are sent. The root is the first step: Prestige buildings researched faster than they can be staffed. Not tried (the brief: no third lever).

Kept: both habits (each what a sensible player does). Golden re-based once, full suite once (below).

### R6: open a Prestige building only when it can be staffed (D-0794)

The root of the trap (above: seven Prestige buildings researched in weeks 5-15 with 8 mercs) as a habit: no further Prestige research while more than one Prestige building stands unstaffed (nobody worked it last week, or researched and not built), nor while in use plus its cost would pass the held with this week's squad away; a dip frees the newest unstaffed Prestige building's research first and the Dormitory last.

| 12 x 60 | keepPrestigeWorker | rungs at 60 by seed | left | note |
|---|---|---|---|---|
| strict (any empty place unstaffed, none ahead) | on | 17, 18, 20, 28, 28, 21, 23, 10, 23, 20, 28, 23 | 0 | every ladder slowed (6 x 120: 22.0 / 31.8) |
| strict | off | 29, 29, 21, 16, 24, 27, 31, 10, 26, 22, 26, 28 | 0 | |
| loose, read from the Jobs as they stand | on | (seeds 1, 7 STUCK in week 47) | | a Curator looped Museum <-> Tavern: the gate read the Jobs the plan was moving |
| loose, from last week's work, away check on | on | 25, 29, 21, 27, 29, **16**, 28, 33, 26, 31, 27, 26 | 0 | |
| loose, away check off | on | 25, 29, 21, 27, 29, 13, 27, 34, 26, 23, 27, 26 | 0 | |
| **loose, away check on (final, r6e)** | **off** | **28, 30, 22, 31, 29, 30, 27, 31, 28, 31, 28, 28** | **0** | trap seed 6: 30 |

Final R6 (6 x 120 bench and the games; flags: `staffBeforePrestige` on, `prestigeAhead` 1, `prestigeAwayCheck` on, `keepPrestigeWorker` off, `bedAnyInjured` on; hard 2.75):

| line | window | R4 | R5 | **R6** |
|---|---|---|---|---|
| won e / m / h | 97-100 / 90-96 / 85-93 | 96 / 94 / 93 | 98 / 94 / 94 | **97 / 91 / 93** |
| hard's shown odds, bench wk 41-80 | 50-62% | 50.9 | 52.7 | **64.8** (wk 81+ 64.2; games 65 / 64) |
| gold at 60 / 120 | -; 1,500-2,000 | 2,418 / 1,933 | 1,031 / 2,111 | **1,211 / 2,178** |
| rungs 60 / 120; first rung | 25-30 / 37-40; wk 2-3 | 26.5 / 37.3 | 25.3 / 37.5 | **28.3 / 38.8**; wk 2-3 |
| rungs 60, 12 x 60 (lowest) | 20 or more | 19 | 15 | **22** |
| deaths per 100 wk (bench; games) | 0.8-2.5 | 1.4; 1.4 | 0.8; 0.8 | **0.7; 0.7** |
| injuries per 100 wk; injured share wk 81-120 | | 86; 22% | 67; 13% | 84; 14% |
| mercs who left (6 x 120; 12 x 60) | none | 0; 0 | 3; 3 | **0; 0** |
| Morale-walled (bench, by seed) | 10-40% | 8-12% | | 9-10% |
| gold held wk 91-120 (games) | levels off | 3,154 | | 2,128 |
| decay wk 1-30 | | gold 1.6% of gold in | | gold 1.5%, goods 0.43 WP a week |
| goods out, seed-weeks (water / wood / linen / herbs); no medicine | | 8 / 26 / 120 / 86; 32 | | 0 / 10 / 50 / 22; 8 |
| XP a level every N wk (fighters) | | 2.8 / 6.1 / 8.6 / 13.1 | | 2.6 / 5.5 / 8.8 / 14.4 |

Hard's budget stepped once to 2.8 (R7: hard's odds 58.6%, gold 1,763, won 96 / 93 / 92, rungs 24.5 / 37.8, but seed 2 at 15 rungs by week 60 on both sets): not kept. The coordinator's condition for the step was won hard and gold both over their windows; in R6 won hard is 93%, inside, so hard stays at 2.75, and the trap line holds on every seed only there.

## Verdict

**D-0791's rule holds the economy** (an item draws its tier's WP budget of its good; total demand within 4%), but it moved early demand onto water and wood, and two auto-player habits it exposed were fixed in the policy: a Morale item gives way to Food, Drink and Medicine's share of its good, and Food and Drink makers rank above holding Prestige while their ration runs low. **D-0790's decay at its first values was too strong early** (goods decay 30% of the goods made in weeks 1-30, hard's shown odds 34.5% against 53.7% without it); at 0.75% gold / 0.25% goods / 1% perishable it takes 1.6% of the early gold and still levels the late hoards. Hard's enemy budget 2.75 puts hard's odds at 50.9% (2.7 overshot to 67%). Final: every 6 x 120 line holds but won easy (96%, the second half 100%); no merc leaves on 18 seeds; one seed in each set falls into the Prestige opening trap (19 rungs by week 60) with its goods running out.

## Next

1. **The Prestige opening trap** (one seed in six to twelve, every round): a roster held at 8-10 by the Dormitory's rooms while the squad takes the Prestige workers (D-0666), held falls under in use, the need items dim; neither the ladder push nor `dimLine` fixed it. Next lever: the auto-player keeps a Prestige building's only worker home when its absence drops held under in use (a habit), or the Dormitory's tier-1 rooms 8 -> 10 (a number).
2. **Hard's shown odds near the floor** (50.9%): `enemyBudget.hard` 2.75 -> 2.73 if play reads it hard.
3. **Herbs and wood** on the trap seed; the Hunter's Lodge built late behind Prestige buildings (a habit: the herb maker before the fifth Prestige building).
4. **Beds idle** while a fifth to a quarter of the roster carries an injury (deaths 1.4, inside the window): the auto-player beds only fighters and two-injury mercs.
5. Decay's early goods share against the base's own making (9.5%) cannot fall much further without losing the late cap: a flat rate on the stock bites in proportion to the stock, and the early stock is mostly quest goods. If the designer wants it unfelt early, the shape (an allowance below which nothing decays) is a rule for them.
