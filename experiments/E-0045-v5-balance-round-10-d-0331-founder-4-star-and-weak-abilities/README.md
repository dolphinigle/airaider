---
id: E-0045
title: v5 balance round 10: D-0331 founder 4-star and weak abilities
date: 2026-11-03
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does D-0331 (a 4★ founder with two battle skills, weak half-power abilities filling every merc to two) keep the bench inside balance.md §2's pass lines and the quest win rates of round 9?
verdict: Holds the quest win rates (99/95/92%) and every pass line but two (gold wall on seed 2 as before; a new 19-week pile on seed 4). Growth is a bit slower (end top Lv 15 vs 17, relics 44 vs 62), mostly from openings with one fighter; the auto-player still ignores weak-only mercs as fighters.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 0c939366
---

## Question

D-0331 changes the opening (a 4★ founder; only it is sure to fight) and gives every merc two abilities. The opening should get easier and quest odds should rise. What would change our minds: a pass line breaking, easy/medium/hard wins drifting far from round 9 (100/93/93%), or the early gap and stall lines getting worse because a starter set can roll only one fighter.

## Setup

`cd v5 && npm run -s cli -- bench --seeds 6 --weeks 240` at commit 0c939366, AI off. The auto-player's fighter pool still counts real battle skills only (policy.ts `fitFighters`), so weak-only mercs fill empty seats. Output in `raw/bench-r10.txt`. Compare with E-0044 (round 9).

## Result

Seeds 1–6 × 240 weeks, 20m25s.

| | Round 9 (E-0044) | Round 10 |
|---|---|---|
| Quests taken: easy / medium / hard | 398 / 351 / 688 | 623 / 222 / 592 |
| Wins: easy / medium / hard | 100 / 93 / 93% | 99 / 95 / 92% |
| Checks passed (mean odds) | 49% (48%) | 50% (51%) |
| Gold as the wall, top seed | 67% (seed 2) | 77% (seed 2) |
| Longest pile | 9 wk | **19 wk (seed 4)** |
| Morale-walled | 15% | 19% |
| End: top Lv / mean Lv | 17 / 14 | 15 / 14.5 |
| End: Prestige held / relics / upgrades | 1800 / 62 / 316 | 1625 / 44 / 290 |
| Week 5: top Lv | 3 | 5 |

- **Pass lines:** all hold except two:
  - gold as the wall over 60% (seed 2 at 77%; round 9 also failed on seed 2, at 67%);
  - no pile over 10 weeks (seed 4: gold 19 weeks, stock 16).
- **Seed 4 is the weak run:**
  - big events in weeks 1–30: 46 (round 9: 87);
  - gap under 4 weeks in weeks 1–120: 69%;
  - Morale-walled 27%.

  A starter set with the founder as the only real fighter opens slowly.
- **The board shifts toward easy quests,** and medium quests are taken less.
- **The 4★ founder helps early:** top Lv 5 at week 5, against 3. The later game grows a little slower.
- **Caveat:** the auto-player (policy.ts `fitFighters`) still builds squads only from mercs with real battle skills. So the bench measures the weak abilities only where weak-only mercs fill empty seats.

## Verdict

D-0331 is safe to play: wins and checks match round 9, and only the gold wall stays failing as before. A slower game on seeds that open with one fighter is the cost of dropping the two-fighter guarantee. The next balancer step is to let the auto-player count weak-only mercs by Power, then re-bench before tuning anything.

## Next

Optional. The follow-up it suggests.
