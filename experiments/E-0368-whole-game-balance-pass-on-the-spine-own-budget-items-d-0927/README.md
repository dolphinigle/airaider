---
id: E-0368
title: Whole-game balance pass on the spine: own-budget items (D-0927), value frame, home goods, hard 3.0, win-over, late gold
date: 2026-11-17
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With each item drawing its own tier's X (D-0927), every recipe worth its good (D-0915), home goods the norm (D-0916), a harder hard (D-0917) and winning over at the limit (D-0919), and the guide's off-budget places worked on, does the whole game play well enough on both companies for the designer to playtest?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-17, verbatim (via the coordinator): "then you have the leash for balancing so i can playtest agn after its sufficiently balanced." This is the whole-game pass by `docs/design/balance.md` section 3, ending at its done-test ("everything feels playable"). Work items in order: D-0927 (each item its own X; X re-derived on paper), D-0915 (the value-frame patch), D-0916 (home share of the upper Morale goods), D-0917 (hard at 3.0), D-0919 (the win-over patch), the guide's other off-budget places (late quest pay and idle gold, gold levels and boosts, Effectiveness by building, the thrall company's late masters, late linen), then the rest as a normal pass.

The coordinator's working calls on the guide's recommendations: gold gets its own ledger, prices hang off a building's tier, the 2★ reading of the spine's skill stays (skill XP and star caps untouched), tier 4 is the balancer's to judge, and the bench prints two spine reads (a production hand's work against the spine at the mean level, the Effectiveness its workers stand in).

What would change our minds: a step that costs the ladder (rungs at 120 down by more than the seeds' noise of 3-5 on 6 seeds), breaks a pass line, or leaves either company behind is rejected, whatever line it buys.

## Setup

Worktree `/home/irvan/airaider-bal3`, branch `code/balance-2026-11-17b` from main 31817ee21. AI off, no OpenAI key. Every bench runs on a frozen copy (`snap.sh`) under the heavy lock, `--jobs 3`.

- `paper-x.ts` (output `paper-out.md`): every paper table, from P and the data: X per tier and the full baskets, Morale per WP by step, max spending per good, the chain premium and every recipe against its good's value, Morale by level (with the wage, against the spine), Prestige by rung. `cd v5 && npx tsx ../experiments/E-0368-*/paper-x.ts`.
- `sum.mjs` (one line per game and the medians: rungs, walled, Morale, hard's odds, gold, deaths, thralls and masters, home share), `wpmerc.mjs` (per game, a production hand's work and Effectiveness against the Morale and rungs reached: the D-0936 check).
- The bench now prints the guide's spine reads (a production hand's work against the spine at the mean level, the Effectiveness production hands and all workers stand in, their Job skill's star).
- `v5/test/gui/levels.mjs`: the Needs screen's spending bars on port 5199, AI off.
- `r.sh` (one run), `six.sh` (6 x 120, both companies), `confirm.sh` (6 x 120 and 1 x 240, both companies), `snap.sh` (the frozen copy, from a commit or the worktree).
- Baseline: `confirm.sh main 31817ee21`.

## Result

### 1. Paper first (D-0927 to D-0936, D-0915): `paper-x.ts`, full output `paper-out.md`

The brief grew while the pass ran: additive draws (D-0927, D-0928), a spending bar per good (D-0929, D-0931), a rising point cost (D-0932, D-0933), then a flat price with the climb in the requirement (D-0936, superseding D-0932/D-0933), and the chain premium (D-0930). The build follows the last word.

**X per tier (D-0936: a flat price, X[T] = 0.018 x T).** Every need to tier T on, a merc:

| tier | X (WP an item-week) | every need to T (WP) | points | share of the anchor level's spine | main (split basket) | thrall, both dreads to T (WP) |
|---|---|---|---|---|---|---|
| 1 | 0.018 | 0.09 | 6 | 3% | 0.75 | 0.09 |
| 2 | 0.036 | 0.67 | 40 | 14% | 1.26 | 0.34 |
| 3 | 0.054 | 1.53 | 91 | 26% | 2.09 | 0.83 |
| 4 | 0.072 | 2.75 | 163 | 44% | 3.49 | 1.55 |

Morale per WP is 55.6 points at every tier and every step of a good's bar. At max spending (every good of a need raised to tier 4) each good draws 0.072 WP a unit-week and gives 4 points (a dread 8): equal WP and equal Morale for every good (D-0929 point 4; the per-good table is in `paper-out.md`).

**Morale by level (D-0936): the requirement climbs.** `forLevel` from Lv 7 rises about 1.36x a level; WP a merc-week at the flat price, before service points:

| Lv | 3 | 5 | 7 | 9 | 10 | 12 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Morale needed | 1.5 | 3 | 4.1 | 7.6 | 10.3 | 18.9 | 35 | 47.5 | 64.5 | 87.7 | 119 | 162 | 220 |
| main | 1.5 | 3 | 4 | 5 | 18 | 35 | 44 | 60 | 73 | 87 | 95 | 125 | 165 |
| step x the Lv 4-5 step | 3 | 1 | 1.2 | 4 | 5.4 | 10 | 18.6 | 25 | 34 | 46 | 63 | 86 | 116 |
| WP a merc-week | 0.03 | 0.05 | 0.07 | 0.14 | 0.19 | 0.34 | 0.63 | 0.85 | 1.16 | 1.58 | 2.14 | 2.92 | 3.96 |
| of its spine | 2% | 2% | 3% | 4% | 4% | 7% | 13% | 16% | 22% | 27% | 37% | 47% | 64% |

**Prestige by rung (D-0936): a flat price (31 Prestige a WP of a Prestige hand's work), the steps climb.** Ladder 33 + 10k + 0.7k² (+16), was 11k + 0.5k²:

| rung | 1 | 5 | 10 | 20 | 30 | 40 | 50 | 60 |
|---|---|---|---|---|---|---|---|---|
| Prestige held | 60 | 117 | 219 | 529 | 979 | 1,569 | 2,299 | 3,169 |
| the step | 27 | 17 | 23 | 37 | 51 | 65 | 79 | 93 |
| WP a week that holds it | 1.9 | 3.8 | 7.1 | 17.1 | 31.6 | 50.6 | 74.2 | 102.2 |
| Prestige hands at Lv 10 | 0.4 | 0.9 | 1.6 | 4.0 | 7.3 | 11.7 | 17.2 | 23.7 |

**The value frame and the chain premium (D-0915, D-0930).** Every good is worth its tier frame x 1.1 a processing step of its longest chain; every recipe costs its good's frame at frame prices (inputs over the frame drawn at `inputShare`), so the dearest recipe of each of the 75 goods costs at most its value (none over; 7 recipes were dearer than their good before E-0363's fix). Examples:

| good | tier | depth | frame (the work in it) | value | premium |
|---|---|---|---|---|---|
| vegetables, wood, herbs | 1 | 0 | 1 | 1.00 | 0 |
| linen | 1 | 1 | 1 | 1.10 | +10% |
| salt, hides, woodenware | 2-3 | 1 | 2 / 4 | 2.20 / 4.40 | +10% |
| bread, meal, cheese, tea | 3 | 2 | 4 | 4.84 | +21% |
| boots, basic clothes | 2 | 3 | 2 | 2.66 | +33% |
| sweets, feast, fine clothes | 4 | 3 | 8 | 10.65 | +33% |
| medicines, spirit essence | 4 | 4 | 8 | 11.71 | +46% |

### 2. Judging rounds (6 x 120, the default company; `sum.mjs`)

| round | what | rungs 60 / 120 (mean) | Morale-walled | at the gate (bands) | Morale at 120 | hard shown, wk 41-60 | gold at 120 | Morale goods made at home | notes |
|---|---|---|---|---|---|---|---|---|---|
| main 31817ee21 | baseline | 22 / 34 | 17% | 29-47% | 37 | 74% | 2,124 | 45% | unhandled thralls 43 wk; thrall company 15 / 28, unhandled 285 wk |
| x2 1782bfdb4 | additive draws at X 0.019 x T x 1.1^(T-1), the bars, the value frame and premium, main's forLevel | 21 / 41 | 11% | 21-35% | 75 | 73% | 4,455 | 45% | Morale cheap; gold income up with the rungs |
| x3 2024aeaf8 | D-0936: X 0.018 x T, the 1.36x forLevel, ladder 10k + 0.7k², hard 3.0 | 23 / 39 | 8% | 17-22% | 87 | 83% | 5,513 | 33% | Morale did not bind; hard's odds rose with the squads |
| x5 56b35531d | X 0.025 x T, a mid-heavier forLevel, hard 3.0, the stall 5/6/8/10, quest pay 0.035 a level, boosts 100 g, gold levels 60 g, relic 3% | 20 / 35 | 9% | 21-24% | 85 | 83% | 2,899 | 47% | seed 1 stuck at week 96 (plan/building); flax and iron ore went negative: the value frame's patch drew recipe inputs at a whole unit in `applyTiles` |

The x2 to x5 rounds ran with recipe inputs overdrawn (fixed in d5cee321b), so their home-production lines read low.

Later rounds on the merged tree (the Inn's leans and squad 3 by upgrade, D-0939/D-0940, merged at 50fc584fe):

| round | what | rungs 60 / 120 (mean) | Morale-walled | at the gate | hard shown wk 41-60 | gold at 120 | home share | notes |
|---|---|---|---|---|---|---|---|---|
| fin 9691d33ae | x5's numbers in params, hard 3.2, nightmare 3.5, Lv 10-17 Morale +15%, inputs at their share, the habit fixes, the Wanted notice naming a weak Job | 20 / 31 | 11% | 19-42% | 51% | 2,554 | 52% | seed 1 stalled on Prestige (21 rungs at 120, Prestige the wall 71%: the servings nodes held Prestige); seed 2 at 23 rungs, hard's odds 4%, the notice leaning every recruit to a work skill |
| dg 35cd84be3 (seeds 1-2) | servings hold no Prestige | 19 / 32 | 7% | - | 46% | - | 43% | seed 1 22 / 35 (fixed); seed 2 15 / 28, hard 4%, gold -200 at 120 |

The builder's own E-0367 had its branch 3-5 rungs under its base at week 120 (seeds 1-3); the confirm below includes it.

### 3. Confirm

