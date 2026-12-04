---
id: E-0447
title: Recipe ratios so one worker runs each production building at T4
date: 2026-12-04
status: done
type: research
question: Can recipe ratios be set so that at T4 (max Effectiveness, every toggle on) each production building needs one worker, two at most, and everything fits?
verdict: Yes on paper. One number does it: every recipe makes 4 units from one set of inputs at 1 WP of work a unit. Lv 21 then needs 0.37-1.36 workers a building, with the Tailor at 1.98 (17 staffed, down from 20). Proposed; waiting on the designer.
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
