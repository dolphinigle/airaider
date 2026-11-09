---
id: E-0129
title: X1 tickets as leans: bench and auto-runs before and after, skill-worth calibration, W1 opening scan
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does X1 (tickets as leans, the fixed curve with floors, the unit star as a readout; D-0464, D-0466) keep the bench's win rate within 3 points and the opening free of Drink and Food leaves?
verdict: Yes. Bench seeds 1-4 x 40 weeks win 94% (151/160) against 93% (149/160) before; no merc leaves over Food or Drink on the bench or seeds 1-30 by week 10, once the auto-player keeps a needed Prestige building above the ration makers.
decisions: [D-0472]       # decisions it led to or proposed, e.g. [D-0005]
commit: X1 on code/night-2026-11-07 (parent e9e523d1)
---

## Question

X1 replaces the star tilt and the units' pull ladder with leans (D-0466) and one fixed curve (D-0464). Recruits roll from q = 0.4 for every free slot, the founder holds one Guaranteed 4★ battle skill instead of a 4★ tilt on every slot, and every rng stream after a ticket changes. The acceptance asks for the bench's win rate within 3 points and the 40-week auto-runs complete. What would change our minds: a win-rate drop past 3 points, or the opening losing mercs over Food or Drink (players hate replacing units, D-0468).

## Setup

- Before: the tree at e9e523d1, `npx tsx src/cli/main.ts bench --seeds 4 --weeks 40`. After: the X1 tree, the same command (twice: before and after the policy fixes of D-0472 item 11).
- `worth.ts` (this folder): 4,000 free-rolled captives on seed 11, the mean of R(★)/R(1★) − 1 summed over their starred skills against the old plain unit's mean value (the ladder from 1★), to set `P.tickets.skillWorth`.
- `w1scan.ts 1 30` (this folder): seeds 1 to 30 to week 10 with the auto-player, the W1 test's checks (a bare Work Yard week before the water yield, wood under 1, the yield's week) and the Food and Drink leaves.
- 40-week CLI auto-runs, seeds 1 to 4 (`cli new --seed N --save <scratch>`, `cli auto --weeks 40`).

## Result

- **Bench, seeds 1-4 x 40 weeks.** Before: quests won 93% (149/160); easy / medium / hard 100% / 92% / 92%; left over Food 0, Drink 0; week-40 median star 1.9 (the old merc star). After, first run (no policy change): 93% (148/159), seed 3 lost 3 mercs over Drink. After, with D-0472 item 11: **94% (151/160)**; easy / medium / hard 100% (8) / 92% (49) / 95% (103); left over Food 0, Drink 0; deaths 3; week-40 median star 2.7 (now the best skill star, a readout).
- **New bench columns (after, all seeds):** 183 Unknowns, 0.2 leans each (the board's quality is mostly 1★ in weeks 1 to 40, a plain ticket); hit rates Guaranteed 22/22, Probably 8/11 (73%), Maybe 3/11 (27%); peak skill star at hire: 68 hired, median 2.5★, mean 2.6★, 3★+ 35%, 4★+ 9%.
- **Skill worth:** the free-rolled captive's summed worth is 6.27; the old plain unit's mean value 1.708 R(1★); 0.11 gives 1.690. Units holding a 3★+ skill 25.5%, 4★+ 3.3%, 5★ 0.3% (D-0464 item 1 estimated 20%, 3%, 0.3%: the common skills can be starred too).
- **W1 scan, seeds 1-30 to week 10:** before the policy change 3 Drink leaves (seed 3: two home hands went to the Farm and the Work Yard at the ration slots, the Library stood empty, held fell to 1, the water yield went dark at 0%); bare Work Yard weeks on seeds 5 and 29 (week 2, with 6.5 wood in stock). After (`prestigeHoldSlot` above the ration makers): 0 leaves; seeds 5 and 29 keep their one bare week with wood to spare.
- **Auto-runs:** seeds 1 to 4 complete 40 weeks (week 41 gold 985, 1160, 997, 1343; Prestige 428, 341, 450, 393).
- Floor check (tickets.test.ts): a Guaranteed 4★ lean rolls 4★ 64.1%, 4½★ 25.6%, 5★ 10.3% (20,000 draws within a point).

## Verdict

X1 holds the win rate (94% against 93%) and, with two auto-player fixes (a needed Prestige building first; a free ration's good is no Market use), the opening loses no merc. The numbers stay placeholders for the balance pass: leans are rare in weeks 1 to 40 because the board's quality rows rarely leave 1★.

## Next

The balancer: lean budgets by tier and how fast the board's quality rises (BT); the GUI stage: E-0127's icons and strength badges.
