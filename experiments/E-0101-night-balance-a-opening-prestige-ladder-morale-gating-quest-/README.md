---
id: E-0101
title: Night balance A: opening Prestige ladder, Morale gating, quest odds spread, XP pacing (balancer stream A)
date: 2026-11-07
status: done
type: sim
question: After the blanket building Prestige goes (D-0363), can the opening carry a ladder (first 3★ ticket early, frequent small rewards), can Morale gate from Lv 3, can the quest board show an easy / medium / hard spread, and does the XP bar cap (D-0390) need an early retune, with the balance.md pass lines still holding on 4 seeds x 120 weeks?
verdict: Yes on the ladder, the Morale step and the board spread (D-0422, D-0423); every pass line holds except the largest wall share (61% goods on one seed, was 67% in the baseline) and the Morale-walled share (9%, the line is 10%); the XP bar cap is not an XP-number problem, nothing retuned.
decisions: [D-0422, D-0423]
commit: code/night-2026-11-07 (the commit that adds this record)
---

## Question

D-0363 removes the blanket 3 held Prestige per standing building; D-0366/D-0367 ask for a ladder with a 3★ recruit ticket around weeks 2 to 3 and frequent small rewards; BT-002 asks for Morale to gate from Lv 3; BT-003 asks for an easy / medium / hard spread (the designer saw "98%" everywhere); job 2 noted mean level at week 10 fell 2.9 to 2.3 under D-0390's XP bar. Would the pass lines (no 3 no-progress weeks in a row, under 1 in 10 without progress, no drought over 8, gap under 4 weeks in 80% of weeks 1 to 120, Morale-walled 10 to 40%, no pile over 10 weeks, no currency the wall over 60%) still hold?

## Setup

Code: v5 on `code/night-2026-11-07`, AI off. Bench `npm run -s cli -- bench --seeds 4 --weeks 120` (seeds 1 to 4, profile spread), baseline at ef611af0 (before this stream), final at the commit of this record. Ablations by `--set` (rows below) on 12 seeds x 30 weeks with `scripts/ladder.ts` (rung weeks, mean level, Morale-walled share) and `scripts/odds.ts` (shown odds per card by week band and squad size, 6 seeds x 45 weeks); `scripts/cal.ts` plays a seed to a week, heals the squad and deals 8 to 10 boards per variant to read the odds of one fixed state; `scripts/cards.ts` lists cards. New bench output (E-0101): per-week board odds by difficulty (`boardOdds` in policy.ts) next to the taken quests, and the squad size of each week.

## Result

**What was wrong when the blanket was removed alone** (3 variants, all auto-player): (1) a roster with no Lore (the Library's Scribe skill) earned no Prestige; (2) the one Cook-Scribe went to the Mess Hall (Food 96 against the Library 94), the Library emptied, held fell to 0 and a seed sat 60 weeks at Prestige 0, Lv 1, 2,700 gold; (3) held level with in use: a seed 91% Prestige-walled for 100 weeks with 79,929 gold. Fixes: Lore among the starters (and held by a starter who stays home), a Prestige building that holds up what is in use ranks 98, Prestige yields 10/20 to 13/26 (see D-0422).

**Baseline vs final, 4 seeds x 120 weeks (medians over seeds):**

| | baseline | final |
|---|---|---|
| held at wk 5 / 10 / 20 / 30 / 60 / 120 | 60 / 85 / 156 / 276 / 630 / 1,073 | 71 / 109 / 164 / 277 / 722 / 1,332 |
| mean merc level at wk 10 / 20 / 30 | 1.8 / 3.6 / 5.0 | 1.3 / 2.8 / 3.6 |
| Prestige share of blocked weeks, by seed | 37 / 8 / 18 / 13% | 9 / 8 / 6 / 13% |
| top wall share by seed (the line is 60%) | 40 / 67 / 50 / 57% | 61 / 47 / 58 / 56% |
| gap < 4 weeks, wk 1-120 | 84 / 80 / 87 / 91% | 99 / 86 / 95 / 85% |
| Morale-walled share of mercs (line 10 to 40%) | 7% | 9% |
| no-progress weeks / longest stall | 0 / 0 | 2 / 1 |
| quests taken easy / medium / hard, win | 166 / 76 / 236, 99 / 97 / 94% | 124 / 100 / 249, 98 / 92 / 96% |
| deaths in 480 seed-weeks | 4 | 6 |
| quest gold a week by seed (mean over 120 weeks) | 946 / 517 / 467 / 474 | 1,350 / 403 / 807 / 389 |

**Board odds** (shown odds of the squad a player would send, mean over cards; weeks 1-10 / 11-25 / 26-40 / 41-80 / 81+): baseline (weeks 1-10 / 11-25 / 26-45) easy 96 / 96 / 91, medium 90 / 76 / 64, hard 81 / 72 / 57 (by squad size 1 / 2 / 3: easy 96 / 96 / 88, medium 91 / 75 / 59, hard 88 / 65 / 54); final easy 96 / 95 / 90 / 95 / 91, medium 77 / 79 / 61 / 69 / 62, hard 35 / 56 / 53 / 57 / 52. Hard cards are bimodal (a sure win or out of reach more often than in between: 49% at 90%+ and 39% under 30% in weeks 41-80).

**Ablations (12 seeds x 30 weeks):** quest changes alone cost 3.05 to 2.22 mean level at week 20 and Morale 5.0 to 1.6 when the opening got harder (squad 1 x1.4); the Library fix and Prestige yields brought the opening back (final: 1.3 / 1.7 / 2.8 at weeks 5 / 10 / 20). XP: `roster.xpBank=100` (the old no-cap bank) 1.23 / 1.79 / 3.48 against the cap's 1.23 / 1.64 / 2.81; workXp x1.3 and questXp x1.3 changed the cap's week 20 level by 0.0 (2.80 to 2.83); merc bars cut 30% gave 2.89. The gap is the XP a Morale-walled merc gained while waiting: it is the point of D-0390 and cannot be bought back with XP numbers. Mean Morale at week 10 is -0.3 to 0.6: the Mess Hall (research, build and a Cook) is the opening's gate to Lv 2.

**Ladder timing (12 seeds, 30 weeks, final rungs):** median weeks 1, 3, 3, 3, 3, 7, 12, 15 for rungs 0 to 7.

## Verdict

The opening works without the blanket once the Library is kept staffed and Prestige yields carry the load; Prestige is no longer a wall. The quest board shows a ladder: easy about 90 to 96%, medium 61 to 79%, hard 35 to 57% on the shown odds. The taken win rates stay 92 to 98% because the auto-player takes the best card it likely wins. Still failing: the Morale-walled share 9% (line 10%; Lv 10 to 13 at 11 / 18 / 26 / 36 was the last push, the limit is late XP not the gates), and one seed's goods wall at 61% (the baseline's was 67%; BT-006/008 gold and goods sinks are the other streams'). The opening's level pace is slower than before (week 20: 2.8 against 3.6) by D-0390 and by the harder first quests; XP numbers do not buy it back.

## Next

Designer: the first rung lands at week 1 (a staffed Library is worth 26 to 28 Prestige); `P.prestige.ladder.first` about 30 moves it to week 2 to 3. Hard in weeks 1 to 10 reads 35% (a squad of 1 with sizeThreat 1.4): ease to 1.3 if it feels hard. Level pace under D-0390 is a question for the designer (NOW.md, Questions).
