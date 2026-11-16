---
id: E-0351
title: Budget audit: every need item, dread item and toggle against its tier's WP budget
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: After D-0791, does every item and goods-drawing toggle draw its tier's WP budget, and does anything still read the old draw?
verdict: Nothing is off budget (every need item, dread item and all 66 toggles follow D-0791 exactly); one display bug (the End-week shortage warning understated an unstaffed Morale building's draw, fixed) and four auto-player or bench estimates for the balancer.
decisions: [D-0796]       # decisions it led to or proposed, e.g. [D-0005]
commit: a9f359b65         # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-16, on the Morale items after the overnight balance pass (D-0796 point 4), verbatim: "fine. just make sure the budgeting are all correct." D-0791 says an item draws its tier's WP budget of its good (`P.morale.itemWp` 1 / 2.5 / 5.5 / 14 over `goodValue`, durables at `P.base.durableRate`). An item off that budget, or a UI or auto-player number that disagrees with what the engine draws, would need a fix.

## Setup

A fresh Opus agent, read-only, with no part in the balance pass. It walked the engine's data on main (a9f359b65; no engine code changed since) with three scripts kept here, run with `npx tsx` from `v5/`: `budget.ts` (every need item, dread item and toggle: units, WP, benefit, ratio), `marginal.ts` (what switching one item on adds in a full basket), `short.ts` (the End-week shortage warning against the engine's demand). Full per-row output: `out.txt`. Skill 4 workers (W = 2.05) for the toggle figures. No bench, no tests.

## Result

**Off budget: none.**

- **Need and dread items.** Every row's WP equals Q x (dread: 2) x `itemWp[tier]` x the durable rate to 1e-9. Consumables give 1 / 2 / 3 / 4 points for 0.150 / 0.375 / 0.825 / 2.100 WP a merc-week (6.67 / 5.33 / 3.64 / 1.90 points per WP). Durables cost a quarter (0.094 / 0.206 / 0.525 WP at T2 to T4), so 4x their tier's points per WP. The ration-only path draws the tier-1 budget (vegetables, water, wood, herbs 0.150; linen 0.100). Wash Day: water 0.375. Sturdy Boots: 0.075. Herbal bath: herbs 0.825.
- **Toggles (66).** A toggle draws 0.125 x the workers' raw work in WP (0.256 / 0.512 / 1.025 WP a week at 1 / 2 / 4 workers) and adds 0.25 x base (0.51 / 1.02 / 2.05 WP): gain over cost is exactly 2.00 for every toggle at every staffing. None never pays, none pays hugely, in WP terms. On a Prestige building at 2 workers a toggle adds about 31.8 Prestige held for 0.51 WP a week.
- **`itemWp` against the points.** Cost 1 : 2.5 : 5.5 : 14 for points 1 : 2 : 3 : 4; Morale per WP falls to 0.80 / 0.55 / 0.29 of tier 1. The mean value of the consumed item goods (needs and dreads) is 1.08 / 2.48 / 5.35 / 13.95, which is how D-0791 set it; over the mercs' needs alone tier 4 is 17.04. No design page sets a target ratio.

**On budget, for the balancer's eye:**

1. Durables give 4x the Morale per WP at every tier; switching one on lowers the basket's goods WP (Woodenware -0.045 Food / -0.052 Drink, Pottery -0.025, Glassware -0.033, Barber and Surgery -0.040, Prosthetics -0.029, Discipline Iron tools -0.116, Steel tools -0.083). Toggles pay full value for the same durables.
2. The split basket makes an extra item cheap at the margin: in a full basket every T2 Clothing item adds +0.019 WP a merc-week for +2 Morale; T3 +0.05 to 0.06; T4 +0.12 to 0.15. Entertainment's Games pays its full 0.375 (its only goods item).
3. `goodValue` reads the first recipe, which can be dearer than the cheapest path: meat 2 against 1 hunted, hides 2 against 1, parchment 2.5 against 1.5, leather 2.5 against 1.5, games 2.5 against 2.0, boots 5 against 4, meal 5.5 against 4.5, feast 14 against 13, fine boots 24 against 22, fine clothes 23 against 22, belts and clasps and beasts 10.5 against 9.5, dark essence 19 against 18. Items and toggles on those goods are cheaper in real WP than the budget says (Zoo Feeding's real ratio 4.0, the parchment toggles and Gear Belts 3.3).
4. A production toggle's cost is on raw work but its gain only on the work the tiles take: it loses below 50% tile use. How often tiles cap work in play was not measured.
5. Bulk draws of cheap goods, on budget: Herbal bath 0.825 herbs, Brawling Cage 0.412 bandages, Yard bath 1.65 wood a thrall, Keep Games 1.68 a thrall, Keep Herbs 0.75 a thrall.

**Disagreements with the engine's draw:**

1. `needsShort` (`v5/src/engine/base/week.ts`), the End-week shortage warning of both UIs, still asked for a worker home before counting a Morale building as serving; since D-0495 the engine serves it unstaffed. An unstaffed tier-2 Laundry with Wash Day on: warned 0.45 water, drawn 1.01. **Fixed 2026-11-16** (the warning reads the building as `needServing` does; a dread's building keeps its staffed gate).
2. `rationDraws` (`v5/src/cli/policy.ts`): a Food or Drink good with no stock is skipped but still counted in the split, so the auto-player underestimates the stocked goods' draw (the engine moves the share onto them, D-0531).
3. `rationItems` (`week.ts`) returns the served items for a building built but dark; the engine draws only the tier-1 ration then, so the auto-player's `rationDraws` and `needDraw` estimate the wrong goods in that case.
4. `goodValueOf` (`policy.ts`) values materials at the tier frame while the engine pays at `goodValue`: iron 5.5 against 4, so the auto-player overestimates the iron a cost needs by 1.375x. `wpOf` (`v5/src/cli/bench.ts`) uses the frame for the bench's goods-in-WP readouts: 40 of 71 goods differ (potion 4 against 15.5). E-0350's own scripts use `goodValue`.
5. Cosmetic: the ration note (`v5/src/engine/week/index.ts`) says "until built" for a building built but dark, and prints the base draw without Fat / Skinny and Need Drain (the text UI states those separately).
6. Tests that use raw Q where the D-0791 draw happens to equal it (goods worth 1): `rations.test.ts` clock helper (linen), `playtest.test.ts`, `base.test.ts`, `roster.test.ts`. They pass; they would mislead if a value moved.

**Not determined:** what Prestige held, Inn recruit rows, training XP and the Trader's output are worth in WP (no exchange rate in the code), so those toggles are "worth it" at 2:1 in output WP only; how often tiles cap production work.

## Verdict

The budgeting is correct: no item or toggle is off its tier's budget. The shortage warning's understated draw is fixed. Items 2 to 4 of the disagreements make the auto-player's and the bench's estimates wrong in corner cases and go to the balancer with the three structural points (durables at a quarter, the first-recipe `goodValue`, the cheap marginal item); none is a number the designer needs to rule on now.

## Next

The balancer's next bench: fix `rationDraws`, `goodValueOf` and `wpOf`; judge whether durables at a quarter and the first-recipe value need a number.
