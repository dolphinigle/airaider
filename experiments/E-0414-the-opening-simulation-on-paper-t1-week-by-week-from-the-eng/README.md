---
id: E-0414
title: "The opening simulation on paper: T1 week by week from the engine's rules, the manpower limit +1, the Prestige grace pool"
date: 2026-11-28
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Written week by week from the engine's own rules (three starters and their dealt skills, whole Librarians, Job skills that grow by work, recruits at Lv 1, the reward check's odds, the linen path, the manpower limit +1, the Prestige grace pool), what does a sensible player's T1 look like on paper, and which of the key table's Lv 1-7 rows, the opening stock and gold and the thresholds does it move?
verdict: "On the engine's rules T1 still reaches Lv 7 on the table's week (38 against 39.9), but the company makes about 75-80% of the T1 rows (three starters, a whole Librarian, Lv-1 recruits, the founder's Inn weeks, the common skills' 1★ cap at Lv 5), so the derived opening rises to 39.8 vegetables / 32.8 water / 35.2 wood / 4.55 clay / 260 gold; the reward check at the engine's odds would cost T1 about 570 gold more (section 6 point 7)."
decisions: [D-1144]
commit:
---

## Question

The designer (D-1103 points 610, 612): "yes. paper only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and staff library with work yard, week 2 build inn, week 3 hire and xxx, etc". The old T1 walkthrough (balance.md section 5, `balance:opening`) is one row a level with fractional staff (1.3 Scribes), every hand at the row's merc WP, four mercs at Lv 1-2 against the engine's three starters, and the reward check booked as passed. This pass writes the opening as a plan of weeks read from the engine's rules (pen and paper, principle 4: no played run, no auto-player, no seed run) and re-derives what follows. The squad's week stays as the table has it (R1, D-1100 points 10 and 23, D-1103 point 614): it is production, the Market the player's own gap filler.

## Setup

Paper only: `tools/balance/` in the `/home/irvan/airaider-fix` worktree (branch `paper/opening`), the engine's rules read from code (two read-only fact-finding agents' rule sheets, below), never a played week. The grace pool is built in the engine by a builder agent (branch `build/grace`).

## Running log (for a continuation agent)

- Start: main 57bdc40af, `--check` clean. E-0414 / D-1144 numbered past fix/inline's E-0413 / D-1141-1142 (dropped, never on main).
- Agents: the grace-pool builder (own worktree, `build/grace`); two engine-rule readers (economy; people).

- Rule sheets back (`samples/engine-rules.md`): Survival is specific (D-1080), the Library has one Librarian, no Prestige buy in week 1, Leadership is handed to the founder, the common skills cap at Lv 5, recruits are Lv 1, the reward check rides about 30% of the easy reward.
- `tools/balance/opening.mjs` written, wired in derive.mjs on the converged pass (`SIM`), the `simulation` block; the opening (start.stock, start.gold) and the T1 ledger checks (R24, R104, R105) read it. Tried and dropped: setting the Morale thresholds from the simulation's Morale (the hull moved with the plan's buys and pulled Lv 8 to 22: unstable, a plan choice became a threshold); the thresholds stay the walkthrough's and the simulation checks them. Tried and dropped: hands in proportion to the draw (the opening diverged on the stock's decay); the hands follow the weeks of stock (D-1054's rule).
- Merged: `build/grace` (the grace pool, D-1144 point 4) and `build/wood` (no auto-buy, the T1 costs, points 617/619/622).
- Points 620 (the tier step at the peak rows) and 611 (the limit +1) on the paper; `MANPOWER` Lv 1-2 3.
- The zero-context audit (Opus): 9 misses; fixed in the formula: the T2 steps' price and step materials (stall mix, the simulation at the tree's 36% step share), the Garden's unique bonus, a research and its Build one purchase, rooms counted, R26's flag, three step prices, the grace's refill order, stale texts and cites. Left as questions: T1's rungs on the table's held (section 6 point 33), Lv 1 → 2 in two weeks (point 34), the reward check (point 7). The audit's Inn-week and tile notes are the plan's choices.
- Applied: start.gold, start.stock, base.cost.tierStep, base.dormRooms, base.cells, prestige.ladder.rungs, prizeBoxes, roster.levelWeeks, quest.unknownKinds; the ladder rewards re-run (E-0411 rungs.mjs, E-0406 rewards.mts). WP golden regenerated; the seeded relations ties and the mood count updated with comments; four fixtures that hire a 4th merc buy its room.

## Result

The first 8 weeks (Plains; the `simulation` block in balance.md has every week):

| Week | Lv | The player does | Squad | Morale → next asks | Prestige held / in use | Mercs / limit (rooms) | Gold | Stock: veg / water / wood / herbs / linen / clay |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | build Library (nothing that costs Prestige: held 0 until End week) | F | −1.9 → 0 | 10 / 0 | 3 / 5 (3) | 248 | 37.3 / 31.5 / 35.5 / 0 / 0 / 4.2 |
| 2 | 1 | Mess Hall, Farm, Tavern, the water yield, Bathhouse, Inn (research + build) | F | 9.5 → 0 | 11 / 6 | 3 / 5 (3) | 165 | 35.0 / 30.1 / 34.0 / 0 / 0 / 2.1 |
| 3 | 2 | Inn week: F recruits, no quest | none | 9.5 → 3 | 16 / 6 | 3 / 5 (3) | 159 | 32.7 / 28.8 / 34.2 |
| 4 | 3 | room 4, hire R1 (Farm); Inn week | none | 9.5 → 6 | 21 / 6 | 4 / 5 (4) | 138 | 31.0 / 27.2 / 34.1 |
| 5 | 3 | room 5, hire R2 (Work Yard) | F + B | 9.5 → 6 | 21 / 6 | 5 / 5 (5) | 136 | 30.0 / 25.2 / 35.2 |
| 6 | 3 | the clay yield, Contracts Office | F + B | 9.5 → 6 | 21 / 8 | 5 / 5 (5) | 132 | 28.5 / 23.2 / 32.4 |
| 7 | 3 | Garden (R1 its Gardener), Market; rungs 0-3 (a 4★ recruit, the limit 9) | F + B | 9.5 → 6 | 46 / 10 | 5 / 9 (5) | 128 | 26.0 / 21.2 / 29.7 |
| 8 | 4 | room 6, hire R3 (Farm), tiles; Inn week | none | 9.5 → 9 | 52 / 11 | 6 / 9 (6) | 83 | 23.9 / 21.0 / 28.1 |

- Levels (the leading merc, the week reached): Lv 2 / 3 / 4 / 5 / 6 / 7 at 2 / 3 / 7 / 16 / 27 / 38 against the table's 1 / 3 / 7 / 18 / 28.9 / 39.9. The Survival recruit at week 9 (Medicine), the Tailoring recruit and the 8th merc at week 18 (Clothing); no grace week spent; in use never over held.
- The company makes about 7.3 / 13.3 / 19.9 / 24.5 WP a week at Lv 3-6 against the rows' 10.3 / 15.8 / 22.6 / 30.8; its stock is lowest in the third winter (weeks 31-35), its gold at week 18 (Inn weeks, the Lodge and the Infirmary).
- The opening: 39.82 vegetables, 32.77 water, 35.15 wood, 4.55 clay, 260 gold (was 7.15 / 9.42 / 10.1 / 3.05, 130).
- The reward check at the engine's odds: about 36% at a card of Lv 4; the same plan ends T1 at −257 gold against +312 with it booked passed.

## Verdict

The paper's opening is now the engine's T1 week by week. It reaches T2 on the table's week, but on less production than the rows assume, so the opening holds about four times today's goods and twice the gold; the reward check, booked passed as R101 says, would cost T1 about 570 gold at its odds. Both are section 6 questions (points 7, 27), with the readings of points 611, 612, 619-622 (28-31) and the plan's (32-34).
