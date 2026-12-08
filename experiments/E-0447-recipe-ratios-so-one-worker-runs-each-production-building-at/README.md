---
id: E-0447
title: Recipe ratios so one worker runs each production building at T4
date: 2026-12-04
status: done
type: research
question: Can recipe ratios be set so that at T4 (max Effectiveness, every toggle on) each production building needs one worker, two at most, and everything fits?
verdict: Applied (round 2): need goods sized by consumption, other goods by their chain's window, a quarter-set input split, no chain bonus, the servings a tier later and Lavish at T5; at Lv 21 every production building sits 0.45-1.35 workers and the Tailor about 2; two fresh audits, both laws checked in the paper.
decisions: []
commit: 8b42b3f00
---

## Question

The designer (2026-12-04): "i think in general you should balance the productions. specifically, right now most production is like 1 hide -> 1 leather. you can change it to things like 1 hide -> 2 leather right? the goal is that at maximum efficiency at T4, one worker per production building is sufficient (maybe 2 on some very high demand places). I.e., it minimize micro management required of moving worker between places all the itme. pls propose via an artifact with the math too." Then: "if you do 1 hide -> 2 leather recipe for example it just reduces the WP of the product, meaning one tile produces less, so more worker is required on the tailor. but it can be balanced in such a way that all production buildings have one worker (two at most, the variance is depending on scenario in partcie), all toggles activated, and everything fits, yea?"

## Setup

This is paper only (balance.md section 1): no game run and no bench. A fresh Opus agent read balance.md (sections 1-3, 5), `tools/balance/` (derive, tunables, content), the engine's goods data and `docs/production-chains.html`. `calc.mjs` and `model.mjs` in this folder rebuild every table from the repo; `index.html` is the page. Published as the artifact "Recipe ratios: one worker per building" (https://claude.ai/artifact/ERskykL2S6H2u1EuhvXxvD).

## Result

**Today at Lv 21** (250% Effectiveness, every production and Prestige toggle on): the goods need 16.2 workers for 16 goods buildings, so the total already fits about one each. The spread doesn't:
- Over one worker: Work Yard 2.7, Farm 2.6, Hunter's Lodge 1.8, Tailor 1.5, Mine 1.4, Pasture 1.4.
- Under half a worker: seven makers, down to the Laboratory at 0.05.

The five gatherers carry 61% of the work, and 77% of that goes into other buildings' inputs. The cause: every recipe is "1 of each input → 1 unit, 1 WP of work", so a maker adds only 1 WP to a good.

**The rule:** every recipe makes 4 units from one set of inputs, at 1 WP of work a unit. That is one new number (Claude's pick), and R80's value formula keeps its form with the inputs ÷ 4. The engine already reads inputs and work per unit from `balance.json`, so the engine itself doesn't change.

**Under the rule:**
- **Lv 21:** every building needs between 0.37 and 1.36 workers, and the Tailor needs 1.98 (17 staffed). The gatherers' share falls from 61% to 34%.
- **Lv 11 and Lv 16:** the busiest building needs 1.55 workers (was 2.34) and 2.01 (was 2.73).
- **Total work:** rises 0.7-2.6%, because the 5% chain bonus applies to less of each good's value.
- **Why 4:** it is the whole number nearest the best value (about 3.5). With 2, the Farm, Work Yard and Tailor still need about 2 workers each.

**Found on the way:**
- **Fit:** 17 staffed workers fit only if the squad's week counts as home work (R1; the squeeze is question 42, E-0445).
- **Unpaid toggles:** the quest buildings' toggles (War Room, Contracts Office, Inn, Reliquary, Training Ground, Embassy) draw 12 / 51 / 144 WP of goods a week at Lv 11 / 16 / 21, and no table row makes those goods.
- **Worker count:** the paper's worker-place count (R10, derive.mjs around lines 587-606) leaves out the Prestige toggles' goods. That looks like a missing formula line.
- **Stale table:** the doc's R17 table is stale (157.5 / 22.5 against the tunables' 135 / 45).

## Verdict

One recipe yield of 4 gets every production building to one worker at T4, with the Tailor as the one two-worker building. Questions for the designer, from the page:
1. Is 4 right?
2. Made goods' units get small (a T4 good drops from about 15 WP a unit to about 2.3). Is that fine, or should units stay today's size with 4 WP of work a unit?
3. Is the Tailor fine as the one two-worker building?
4. The Laboratory and Scriptorium stay under half a worker. Is that acceptable?
5. Should the quest buildings' toggle goods be counted in the table?

Nothing is applied until the designer answers.

**The designer's answers so far (2026-12-04):** the Morale WP required is unchanged (asked and confirmed: only the workers move). The 5% chain bonus: "actually with this change i think you can ditch the 5%" (D-1103 point 972), so `PRODUCTION_BONUS` goes to 0 with the yields.

## Round 2 (applied, D-1103 points 972-982)

The designer's rulings, in order:
- The 5% chain bonus is gone (972).
- Leather is T1 and recipes are re-proposed for believability (973).
- Units are sized by consumption, the servings lifts open a tier later and Morale is re-derived on that (974).
- Hard draws 95% (975).
- Rugs move to the Atelier (976).
- Claude's picks (977).
- Purchases are 2 / 2 / 1.5 / 1 a week; the resulting 49 / 76 / 134 / 209 weeks were accepted (979).
- "1/4 input to work split is NOT a law". The laws are: "(1) morale should still take the same amt of WP to fulfill, (2) we want roughly even workers at the production buildings at T4". The work moves downstream, hidden by bigger product units (980).
- Lavish servings is a T5 upgrade (981).
- One own Quarters pick a tier. The Dormitory gets toggles: candles, books, mail. Clothing's T4 item is jewelry, and jewelry moves to the Atelier (982).

Paper: tools/balance with R79, R80 and R123-R125. Two zero-context audits found the R10 worker-places gaps:
- the Prestige toggles' goods;
- R123's mix;
- the production buildings' own toggle goods.

All three were fixed in the formula. Applied with `balance-apply --except=start.` to a fixed point. The temporary opening stock was converted to the new units at the same WP (34 vegetables, 24 water, 32 wood, 8 clay).

**Lv 21 workers per building:** Tailor 2.05; Atelier 1.35; Work Yard 1.31; Smithy 1.30; Pasture 1.28; Mine 1.19; Workshop 1.13; Kitchen 1.09; Brewery 1.07; Apothecary 1.04; Farm 1.02; Laboratory 0.96; Alchemy Lab 0.93; Shrine 0.92; Hunter's Lodge 0.91; Scriptorium 0.45. These are worked out by `calc.mjs`/`model.mjs` here, and the paper's own count is in balance.md R125.

**Checks:**
- The paper's `--check`: only R38 and R87 (both from before) and the parked start.* are left.
- The unit suite passes (1,396).
- The browser checks pass: difficulty, market, map-board, pay.

## Folded into the Production Chains page (2026-12-06)

The designer, verbatim: "can you combine both artifacts to just the production chains one and retire the other". The workers table now lives on the Production Chains page's Workers tab (docs/production-chains.html, https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq#workers), computed by `tomes.mjs` (the live book: round 2's N units a recipe, no bonus; one run per checkout through BAL_V5) and `glass.mjs` (glassware's candidate makers). The page "Recipe ratios: one worker per building" (https://claude.ai/artifact/ERskykL2S6H2u1EuhvXxvD) is retired to a pointer. `calc.mjs` is kept as round 1 was published: its value check fails on today's book by design (round 2 changed the yields). The goods shuffle under review (D-1103 point 1128) is kept as `goods-shuffle.patch` (and its rule test) until the designer approves it.

## The Prestige rework (2026-12-08, D-1103 point 1268)

`rework.mjs` gives the Workers tab's two companies: a merc company with the Colosseum left out and a thrall company with the Guild Hall left out, today against the rework (the Armory, the Port, the Museum's Runestone Hall), core demand only. `model.mjs` changes: the Prestige staff spread evenly over the company's Prestige buildings (it had put a second Gladiator place at the Colosseum at Lv 21, a place D-1134 removed); `workers(B, L, { company: 'thrall' })`, the paper's peg (masters = (m - squad) / (1 + k h), k thralls each): mercs eat the row's Morale goods, thralls their dread goods, the masters' Torture Chamber toggles draw base x net. A toggle pick moves work between buildings, never the total: 12 / 16 / 18 workers at Lv 11 / 16 / 21 for the merc company (the row's producers + the squad).

`mix.mjs` (D-1103 point 1269's spot check): a company with a share f of its non-squad manpower in masters with 4 thralls each (the model's `thrallShare`), at z = 0.7 and the weighted service, f = 0 / ¼ / ½ / ¾ / 1 at Lv 11 / 16 / 21. Every mix has the producers it needs; the lead over a merc company grows smoothly to 5.5% / 3.3% / 3.8% of production at f = 1; every goods budget positive. The Tailor climbs from about 2 to 3.2 workers with the thralls; housing gold (the slots' rising prices) is a check for the re-derive.
