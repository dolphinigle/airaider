---
id: E-0363
title: "Rebalance round 2: recipes above their value, home production the norm, a harder hard, water to the Discipline, winning over at the limit"
date: 2026-11-17
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With every good worth its tier frame (D-0915, D-0920), water on the Discipline (D-0918), winning over at the limit (D-0919) and a harder hard (D-0917), are the WP-a-week budgets (D-0921) met, is home production the norm (D-0916), and does the game still pass on both playstyles against E-0362's cA?
verdict: Stopped at the designer's wrap-up. Kept and merged-safe - the water move to the Discipline (D-0918) and the bench's Morale-goods-home counters; paper tables for D-0921 built; the goods fix (every good worth its frame, over-frame recipes draw a share of their inputs, D-0915) and the win-over-at-the-limit habit (D-0919) are written and typechecked but not bench-confirmed, so they are handed over as patches; D-0916 and D-0917 not benched
decisions: []
commit: code/rebalance-2026-11-17 (see Result)
---

## Paper budget (D-0921: "balance budgeting principle is WP/week"), before any bench

The designer, 2026-11-17, verbatim: "pls record balance budgeting principle is WP/week. For example, for tier 1 needs, the key thing balancer needs to decides it the number X: how much WP/week/merc needed for that resource. ... These are not hard guidelines but rather guiderails to make all the options roughly equally attractive and "there is no wrong way to play". Production building effectiveness is also roughly budgeted, e.g., at Tier 2, the baseline effectiveness from all sources (upgrades, relics, toggles) is set, Eg.., +10%. then the numbers are adjusted from that. Same principles everywhere." And D-0915, verbatim: "i mean shouldnt balancing fix this? idk make meat value lower or something? why is balancer not doing this?" And D-0920, verbatim: "yes the tiering budgeting thing is a GUIDELINE not hard fact."

The coordinator holds the budget-wide tuning (X per tier, effectiveness, the markup, quest rewards) until a separate agent's spine for `docs/design/balance.md` lands (the expected WP a merc makes a week, by week and tier); the tables below are the budgets as they stand, on the code after this round's goods fix. Scripts: `paper-wp.ts` (these tables, `paper-wp.md`), `paper-goods.ts` (every recipe, `paper-goods-before.txt` / `paper-goods-after.txt`), `paper-budget.ts` and `paper-marginal.ts` (E-0351's audit).

### The goods fix (D-0915): every good is worth its tier frame; a recipe over the frame draws a share of its inputs

Before (E-0362's tree): a good's value was its cheapest recipe's cost (inputs + own work, own work at least 0.5), so 46 of 75 goods overran their frames (bread 6.5 and sweets 25.5 against frames of 4 and 8) and **seven recipes cost more than their good**:

| good (T) | recipe | before: inputs + own = cost, value | loss a WP of work |
|---|---|---|---|
| meal (3) | vegetables+meat+fish, vegetables+meat+mushrooms | 7 + 0.5 = 7.5, value 5.5 | -3 |
| tea (3) | herbs+honey | 5 + 0.5 = 5.5, value 4 | -2 |
| iron (3) | iron ore+coal | 6 + 0.5 = 6.5, value 5.5 | -1 |
| basic clothes (2) | leather | 2.5 + 0.5 = 3, value 2 | -1 |
| hides, milk (2) | grain @ Pasture | 2 + 0.5 = 2.5, value 2 | 0 (no gain for the work) |

After (`v5/src/engine/base/tree.ts`: `goodValue` = the tier frame; `inputShare(good, recipe)`; `tiles.ts` draws each input at that share): a recipe's own work is the frame less its inputs at their frames (at least 0.5, as before), and where the inputs would pass the frame the recipe draws **a share of each input** so the recipe costs exactly the frame. Every recipe of a good now costs its value; **no recipe is dearer than its good** (0 of the 93 recipe rows, from 7); every recipe adds 1 WP of value a WP of work. The value computation's fixed point is gone (one number per tier). Examples (the full table: `paper-goods-after.txt`):

| good (T, value) | recipe | inputs at frame | own work | share of each input | e.g. one unit draws |
|---|---|---|---|---|---|
| meal (3, 4) | vegetables+meat+fish | 7 | 0.5 | 0.50 | 0.5 vegetables, 0.5 meat, 0.5 fish |
| meal (3, 4) | vegetables+mushrooms+fish | 5 | 0.5 | 0.70 | 0.7 of each |
| bread (3, 4) | grain+salt | 6 | 0.5 | 0.58 | 0.58 grain, 0.58 salt |
| tea (3, 4) | herbs+honey / herbs+juice | 5 / 3 | 0.5 / 1 | 0.70 / 1 | |
| linen (1, 1) | flax | 1 | 0.5 | 0.50 | 0.5 flax |
| sweets (4, 8) | honey+bread+cheese+dye | 20 | 0.5 | 0.38 | |
| roast (4, 8) | meat+salt+herbs+mushrooms | 11 | 0.5 | 0.68 | |
| meat (3, 4) | gathered @ Lodge / vegetables @ Pasture / grain @ Pasture | 0 / 1 / 2 | 4 / 3 / 2 | 1 | unchanged (D-0893's dear Lodge meat kept) |

**Where a value leaves its frame (D-0920): nowhere now.** The frame is again what a good is worth; the 0.5 floor is the assembly work of a crafted good, and the share is how a crafted good's dear inputs fit the frame. Meat keeps the tier-3 frame (4) the designer set (D-0893), so no per-good override was needed: the meal's fix is the share, not a cheaper meat. Budget-neutral in WP: an item still draws its tier's WP (`itemWp`), a build cost its WP of materials, the Market its gold a WP; a dear crafted good is now drawn in more units, each taking fewer inputs (sweets 0.27 -> 0.88 units for an item's 7 WP, the inputs per unit 0.38 of each).

**D-0918:** water moves from the Keep's tier 1 to the Discipline's (`docs/production-chains.html`, the D-0877 comment updated, `npm run port-data`): the Keep's tier 1 is vegetables, herbs and linen, the Discipline's wood and water; a thrall's wood in the ration halves (0.30 -> 0.15 a week).

## 1. X per tier (WP a week per unit on one item, alone in its need; units = X / value)

| tier | X merc (Q x itemWp) | X thrall (x dreadFactor) | Morale points (merc / thrall) | points per WP | units a week of a good worth the frame |
|---|---|---|---|---|---|
| T1 | 0.15 | 0.3 | 1 / 2 | 6.67 | 0.15 |
| T2 | 0.225 | 0.45 | 2 / 4 | 8.89 | 0.112 |
| T3 | 0.525 | 1.05 | 3 / 6 | 5.71 | 0.131 |
| T4 | 1.05 | 2.1 | 4 / 8 | 3.81 | 0.131 |

Every row of a tier draws X / value of its good, so every option of a tier costs the same WP (durables at P.base.durableRate of it). Rows by need:

| need | tier | rows (good: units a week per unit alone) | full basket of the need to this tier (WP a week, points) |
|---|---|---|---|
| Food | T1 | vegetables 0.15 | 0.15 WP, 1 pts |
| Food | T2 | fish 0.112 · fruit 0.112 · mushrooms 0.112 | 0.206 WP, 7 pts |
| Food | T3 | meal 0.131 · bread 0.131 · cheese 0.131 | 0.343 WP, 16 pts |
| Food | T4 | sweets 0.131 · feast 0.131 · roast 0.131 | 0.555 WP, 28 pts |
| Drink | T1 | water 0.15 | 0.15 WP, 1 pts |
| Drink | T2 | milk 0.112 · juice 0.112 · woodenware 0.112 | 0.206 WP, 7 pts |
| Drink | T3 | beer 0.131 · wine 0.131 · tea 0.131 | 0.343 WP, 16 pts |
| Drink | T4 | liqueur 0.131 · glassware 0.263 · frost essence 0.131 | 0.555 WP, 28 pts |
| Hygiene | T1 | wood 0.15 | 0.15 WP, 1 pts |
| Hygiene | T2 | soap 0.112 · coal 0.112 · oil 0.112 | 0.206 WP, 7 pts |
| Hygiene | T3 | wool 0.131 · salt 0.131 · pottery 0.131 | 0.343 WP, 16 pts |
| Hygiene | T4 | fire essence 0.131 · dye 0.131 · fragrance 0.131 | 0.555 WP, 28 pts |
| Clothing | T1 | linen 0.15 | 0.15 WP, 1 pts |
| Clothing | T2 | basic clothes 0.112 · boots 0.112 · leather 0.112 | 0.206 WP, 7 pts |
| Clothing | T3 | belts and clasps 0.131 · cloak 0.131 · gloves 0.131 | 0.343 WP, 16 pts |
| Clothing | T4 | fine clothes 0.131 · jewelry 0.131 · fine boots 0.131 | 0.555 WP, 28 pts |
| Medicine | T1 | herbs 0.15 | 0.15 WP, 1 pts |
| Medicine | T2 | bandages 0.112 · salve 0.112 · planks 0.112 | 0.206 WP, 7 pts |
| Medicine | T3 | potion 0.131 · iron tools 0.131 · spirits 0.131 | 0.343 WP, 16 pts |
| Medicine | T4 | medicines 0.131 · spirit essence 0.131 · steel tools 0.263 | 0.555 WP, 28 pts |
| Entertainment | T1 | Common Room (no goods) | 0 WP, 1 pts |
| Entertainment | T2 | Den (no goods) · games 0.112 | 0.225 WP, 5 pts |
| Entertainment | T3 | Brawling Cage (no goods) · parchment 0.131 | 0.375 WP, 11 pts |
| Entertainment | T4 | Theatre (no goods) · lightning essence 0.131 · ink 0.131 | 0.713 WP, 23 pts |
| Keep | T1 | vegetables 0.3 · herbs 0.3 · linen 0.3 | 0.3 WP, 6 pts |
| Keep | T2 | gruel 0.225 · basic clothes 0.225 · soap 0.225 · bandages 0.225 | 0.386 WP, 22 pts |
| Keep | T3 | bread 0.263 · juice 0.525 · boots 0.525 · woodenware 0.525 · wood 1.05 | 0.663 WP, 52 pts |
| Keep | T4 | meal 0.525 · cloak 0.525 · cheese 0.525 · potion 0.525 · beer 0.525 · games 1.05 | 1.142 WP, 100 pts |
| Discipline | T1 | wood 0.3 · water 0.3 | 0.3 WP, 4 pts |
| Discipline | T2 | rope 0.225 · leather 0.225 · stone 0.225 | 0.39 WP, 16 pts |
| Discipline | T3 | meat 0.263 · iron tools 0.263 · practice weapons 0.263 · cages 0.263 | 0.683 WP, 40 pts |
| Discipline | T4 | dark essence 0.263 · steel tools 0.525 · beasts 0.263 · roast 0.263 | 1.119 WP, 72 pts |

## 2. Production Effectiveness by building tier (sources available to that tier, cumulative)

Sources: tier steps +5% each (T2-T4), each running output toggle +25% (draws half its extra output in goods), a building relic up to +15%, output boosts +5% a copy (gold, endless). Budget (proposed): +30% a tier past the first from steps and toggles (T2 30%, T3 60%, T4 90%), the relic and boosts on top.

| building | T2: steps + toggles | T3 | T4 | off the budget |
|---|---|---|---|---|
| Farm | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Pasture | 30% (1 toggle) | 35% (1 toggle) | 90% (3 toggles) | T3 35 vs 60 |
| Hunter's Lodge | 30% (1 toggle) | 85% (3 toggles) | 90% (3 toggles) | T3 85 vs 60 |
| Work Yard | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Mine | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Workshop | 5% (0 toggles) | 60% (2 toggles) | 90% (3 toggles) | T2 5 vs 30 |
| Tailor | 5% (0 toggles) | 60% (2 toggles) | 90% (3 toggles) | T2 5 vs 30 |
| Smithy | 5% (0 toggles) | 35% (1 toggle) | 90% (3 toggles) | T2 5 vs 30; T3 35 vs 60 |
| Alchemy Lab | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Kitchen | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Shrine | 5% (0 toggles) | 10% (0 toggles) | 15% (0 toggles) | T2 5 vs 30; T3 10 vs 60; T4 15 vs 90 |
| Laboratory | 5% (0 toggles) | 10% (0 toggles) | 15% (0 toggles) | T2 5 vs 30; T3 10 vs 60; T4 15 vs 90 |

## 3. Other systems in WP a week (1 WP = P.base.wpToGold = 10 gold)

| what | tier 1 | tier 2 | tier 3 | tier 4 |
|---|---|---|---|---|
| a worker's work (skill 1 / 5 / 9 / 14) | 1 | 2.4 | 3.8 | 5.55 |
| first bought tile (gold; weeks of that tile at 1 WP a week) | 25 (2.5 wk) | 80 (8 wk) | 200 (20 wk) | 400 (40 wk) |
| a yield node (Prestige / gold; weeks of one tile) | - | 2 / 60 + 1.5 WP (7.5 wk) | 4 / 200 + 6 WP (26 wk) | 6 / 600 + 18 WP (78 wk) |
| a tier step (Prestige; T2-T4) | - | 3 | 6 | 10 |

Quest pay per merc-week in WP (budget = size x difficulty x W(level) x level and star terms; per merc: difficulty x W): easy 2.5 W, medium 4.5 W, hard 7.5 W, nightmare 11 W, against 1 W for the same merc at home; the auto-player counts 0.7 of it as gold. The Market sells goods at 2 x value (2 WP of gold a WP of goods); Supply buyers pay 1.5 x, at most 1.9 x.

**Readings (guiderails, D-0920):**
- **X per tier is the same for every option of a tier** by construction (each row draws X over its good's value): no option is a wrong one. Morale points per WP run 6.67 / 8.89 / 5.71 / 3.81 (tier 2 the cheapest point, then rising cost per point, D-0806). The split basket makes a full tier cheap: a merc's whole tier-4 basket of one need is 0.555 WP a week, six needs about 3.3 WP, against a skill-9 worker's 3.8 WP.
- **Production Effectiveness:** with +5% a tier step and +25% a running toggle, most buildings sit on +30% a tier (30 / 60 / 90%). Off: Workshop, Tailor and Smithy have no tier-2 toggle (5% at tier 2), the Pasture and the Smithy one at tier 3 (35%), the Hunter's Lodge two at tier 3 (85%), the Shrine and the Laboratory none. Fitting them is the toggle placement on the goods page (a toggle's tier) or a per-building number; held for the spine (the coordinator).
- **Prices in weeks of a tile:** a tile pays back in 2.5 / 8 / 20 / 40 weeks by tier, a yield node 7.5 / 26 / 78 weeks of one tile; quests pay 2.5 to 11 x a merc's home work a week. Held for the spine.

## Result (stopped at the designer's wrap-up, 2026-11-17)

The coordinator, relaying the designer: wrap up now; a new balancer runs on the budget guide (the WP-a-merc-a-week spine for `docs/design/balance.md`) once it lands; keep only changes that are trusted and tested.

**Kept on the branch (safe to merge):**
- **D-0918, the water move** (data): `docs/production-chains.html` (the Keep's tier 1 vegetables, herbs, linen; the Discipline's tier 1 "Hauling wood" and "Hauling water"; the D-0877 comment), `npm run port-data`, tests that named the old rows (`test/base.test.ts` B26, `test/rations.test.ts` D-0903). A thrall's wood ration halves (0.30 -> 0.15 a week), its water rises 0.075 -> 0.15.
- **The bench's D-0916 counters** (tooling, `v5/src/cli/bench.ts`): each week's upper Morale goods (tier-2+ need and dread items) made at home and bought at the Market, in WP (`hm`, `bm` in the dump; `sum.mjs` prints the home share per game).
- **The paper tables above** (D-0915 before and after, D-0921 X per tier, effectiveness by building tier, prices in WP a week).

**Written, typechecked, not bench-confirmed: handed over as patches, reverted from the branch:**
- `handover-value-frame.patch` (D-0915): `goodValue` = the tier frame and `inputShare` (a recipe over its frame draws a share of each input); `tiles.ts`, `week/research.ts` and the tile views read the share. It fixes all seven recipes that cost more than their good (the paper table above) and puts every value on its frame. One round only (q1, seeds 1-2 x 60, against q0 = main with the same bench counters): rungs at 60 22 / 20 against 21 / 23; Morale-walled 19% / 15% against 17% / 13%; upper Morale goods made at home 20% / 47% against 51% / 46%; seed 1's Hunter's Lodge and Mine builds waited 3-5 weeks on goods (herbs out 3 weeks). The gross "home WP" figure falls by construction (a crafted good counts fewer inputs), so it no longer compares across the change. Needs the spine's budgets and a 6 x 120 before it merges; the tests that assert old values (`goods.test.ts`, `tiles.test.ts`) were not yet updated.
- `handover-win-over.patch` (D-0919): at the limit (or the rooms full) a captive is won over when its star beats the weakest merc's and its score beats the weakest merc's keep score by `HABITS.winOverMargin` 4; when the conversion waits for a room the auto-player buys one within the limit, else dismisses that merc. Typechecked; never benched.

**Not done:** D-0916 (home production the norm: the markup or the yields, held for the spine), D-0917 (hard at 3.0 on 6 x 120: queued, stopped before it ran), the still-off items (the thrall company's late masters, idle gold after week 120, late linen in thrall games), the confirmation.

**Checks on the kept tree:** typecheck clean; WP golden re-based for D-0918 (first changes seed 1 week 39 done, 2 week 37 end, 3 week 42 done, 6 week 30 done, the first thralls' weeks; seeds 4 and 5 unchanged; none stuck); full suite 927 of 927 (74 files); text UI: `cli new --seed 7`, `cli auto --weeks 4`, `cli do q1` (the easy card picked, the plan line shown).


## Verdict

The goods data and the budgets are laid out per D-0921 for the next balancer: X per tier is equal across every option of a tier, effectiveness sits on +30% a tier for most buildings (Workshop, Tailor and Smithy short at tier 2; Pasture and Smithy at tier 3; Lodge over at tier 3; Shrine and Laboratory have no toggles), and the goods fix that removes every recipe dearer than its good is ready as a patch. Only the designer's water move and the bench tooling merge now.

## Next

For the next balancer, on the spine: (1) apply `handover-value-frame.patch`, update `goods.test.ts` / `tiles.test.ts`, bench 6 x 120 against main; (2) D-0916's lever, judged by the home share the bench now prints; (3) D-0917 hard 3.0 on 6 x 120; (4) `handover-win-over.patch` and win-overs per game; (5) E-0362's still-off items.
