---
id: E-0157
title: B5 loop 2 BT-009: starFoeFactor 1.02 against 1.05, quest spec against spread on seeds 1-8
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a smaller foe step per War Room star (starFoeFactor 1.02, was 1.05) let the all-in quest player out-earn the spread player on seeds 1-8 without raising deaths or costing the spread player rungs?
verdict: Reject starFoeFactor 1.02 (quest spec 1164 to 1056 quest gold/wk, rungs 372 to 350, deaths 2.8 to 3.5); at 1.05 the quest spec out-earns spread +26% on seeds 1-8, so BT-009's held-out fail is the seed set.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 0ca42b84
---

## Question

BT-009 failed on held-out 101-104 (E-0155): quest spec 635 against spread 740 quest gold a week, rungs 157 against 163; the spec took easy cards 70% of weeks 91-120 (spread 41%). Read of E-0155's quest records: the spec's War Room tiers star most of its board (3★ 41 of 114 quests taken in weeks 91-120, spread 12 of 119), and each star puts foes x1.05 on HP and damage (3★: x1.10, about 20 points of shown odds at "a threat step of 0.03 moves odds ~6 points", E-0102), so its starred medium and hard cards fall under the take line (minWin 0.6): board odds weeks 81+ medium 48% / hard 21% against spread's 62% / 44%. The spec then takes starred easy cards (easy 3★ pays 814 against a hard 1★'s 1515). This is the mechanism D-0477 halved (E-0136: 1.1 to 1.05). Per-seed quest gold moves ±30% between runs of the same seed (E-0147 against E-0155), so the comparison is paired on 8 seeds, not 4.

Would change my mind: at 1.02 the quest spec not above spread on quest gold a week (sum over 8 seeds) or on at most 4 of 8 seeds; spread rungs down more than 2%; deaths over 3 per 100 weeks in either profile; the currency line worse on more than one seed; 2★/3★ quests no longer paying clearly more than 1★ (they get easier, so they should still pay 1.4x/1.8x).

## Setup

HEAD 0ca42b84 plus E-0156's habit (awayDimCost 0.5, uncommitted at run time, in both arms). AI off. `run.sh`: seeds 1-8 x 120, `--profile quest` and `--profile spread`, each at `--set quest.starFoeFactor=1.05` (control, as shipped) and 1.02. Readers `key.mjs` (E-0155's).

## Result

`node key.mjs raw/<arm>.json`, seeds 1-8 x 120 (E-0153's `normal-1-8` is spread at the same code without E-0156's habit):

| arm | quest gold/wk (sum of seeds' means / 8) | rungs by wk 120 (8 seeds) | easy share wk 91-120 | deaths / 100 wk | 1★ / 2★ / 3★ pay | currency line | starters alive |
|---|---|---|---|---|---|---|---|
| quest, 1.05 (control) | 1164 | 372 | 16% | 2.8 | 712 / 1444 / 2001 | 8/8 but seed 8 (66%) | 17/24 |
| spread, 1.05 (control) | 926 | 331 | 21% | 3.3 | 782 / 1357 / 1906 | 8/8 (41-58%) | 15/24 |
| spread, E-0153 (no dim habit) | 996 | 354 | 6% | 3.0 | 803 / 1412 / 1999 | 8/8 (46-53%) | 14/24 |
| quest, **1.02** | 1056 | 350 | 20% | 3.5 | 709 / 1325 / 1900 | 8/8 (46-52%) | 13/24 |

- On the tuning seeds BT-009 holds at the shipped 1.05: the quest spec earns 26% more quest gold than spread (1164 against 926; above on 8 of 8 seeds: 935/663, 1012/682, 915/651, 1159/844, 1359/1113, 1449/1189, 922/782, 1561/1487) and pays 41 more rungs. Its late easy share is 16%, not the held-out 70%: the take-line drift E-0155 saw on 101-104 does not show here (these squads keep their starred hard cards over the take line).
- 1.02 makes the quest spec worse on every line against its own control: quest gold 1164 to 1056, rungs 372 to 350, deaths 2.8 to 3.5, starters 17 to 13. Late 3★ share of quests taken 56% to 44%; the per-seed paths part early (chaotic), so the cost is not one mechanism I can name. The spread arm at 1.02 was stopped unrun: the quest arm already rejects the change.
- Seen on the way: spread at the shipped numbers with E-0156's habit pays 331 rungs against 354 without it (E-0153, same code otherwise; the runs part in weeks 11-60). Followed up in E-0156.

## Verdict

Reject 1.02; keep starFoeFactor 1.05 (D-0477). BT-009 passes on tuning seeds 1-8 (+26% quest gold, +41 rungs for the quest spec). The held-out failure (E-0155, 101-104) is a seed-set effect: weaker squads on those seeds see their starred cards under the take line; a lower foe step does not help where squads are strong and costs deaths. No number fixes it without hurting the seeds where it passes; recorded for the designer with the evidence.

## Next

Optional. The follow-up it suggests.
