---
id: E-0159
title: B5 loop 2 confirm on fresh seeds 201-208 x 120 (normal, ignore, quest spec)
date: 2026-11-10
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On fresh seeds 201-208 at 0b5f824c (D-0483, D-0484), do the progress, survival and economy lines still pass, and where do the four E-0155 failures (currency line, BT-009, BT-011, first rung) stand?
verdict: No regression on 201-208 (rungs 342 vs 340, 0 leaves, deaths 2.4, first rung 6/8, BT-009 +24%); BT-011 and the ignore/quest currency line still fail (designer questions).
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 0b5f824c
---

## Question

B5 loop 2 changed two habits (D-0483: a squad whose absence darkens half the base costs its share; D-0484: idle gold pushes a Prestige building) and rejected starFoeFactor 1.02 (E-0157). E-0153 is the same seed set at the code before them (normal, ignore x 120), so this is paired. Would change my mind (a regression to fix before the re-bench): any Food/Drink leave or opening leave; deaths over 3 per 100 weeks; rungs down more than 2% against E-0153 (340); the currency line failing on a seed where E-0153 passed; first rung in weeks 2-4 on fewer than E-0153's 6 of 8; the quest spec under spread (= normal) on quest gold a week; BT-011 worse than E-0153 (ratio 0.94 / 1.0 on rungs 6-10 / 11-15, ahead or level at week 120 on 2 of 8).

## Setup

0b5f824c, AI off, `run.sh` serial: normal, `--ignore` and `--profile quest`, seeds 201-208 x 120. Readers `key.mjs`, `ratio.mjs` (BT-011), `first.mjs`, `winter.mjs`.

## Result

All three runs: 0 crash, STUCK, NaN or error lines. E-0153 is the same seeds at the code before D-0483/D-0484.

| line | E-0153 (before) | **E-0159** | pass |
|---|---|---|---|
| balance.md progress lines (normal) | yes | yes; currency 50-59% (8/8) | pass |
| rungs by wk 120, normal | 340 (45 39 45 41 49 36 45 40) | 342 (48 39 48 37 48 36 46 40) | pass |
| first rung wk 2-4 | 6/8 (201 wk 6, 208 wk 5) | 6/8, same seeds and weeks | pass (2 outside, the line's limit) |
| Food/Drink leaves; first winter hungry/thirsty merc-wk 9-12 | 0; 0 | 0 in every profile; 0/0 on 8/8 in every profile | pass |
| Medicine no-medicine/unhealed weeks by seed (normal) | — | 1/0 0/0 3/3 4/3 1/0 0/0 3/1 1/0 | pass (max 3 unhealed) |
| deaths per 100 wk | 2.4 | normal 2.4, ignore 2.5, quest 2.9 | pass |
| idle gold (>2000, goal not short) | 5% | normal 4%, quest 7%, ignore 11% | normal pass, ignore fail |
| starters alive wk 120 | 16/24 | normal 16/24, ignore 17/24, quest 16/24 | pass |
| BT-009 quest spec vs spread (quest gold/wk) | — | 1137 vs 917 (+24%), above on 6 of 8, level 1 (203), below 1 (207: 1154 vs 1170); rungs 355 vs 342; easy share wk 91-120 12% | pass |
| quest pay by star (normal) | — | 1★ 744, 2★ 1423 (1.9x), 3★ 1771 (2.4x) | pass |
| currency line, quest / ignore | — | quest fails 1/8 (207 62%); ignore fails 3/8 (202 61%, 205 64%, 206 61%) | fail (designer question) |
| BT-011 ratio rungs 1-5 / 6-10 / 11-15 / 16-20 / 21-30 / 31-40 | 1.0 / 0.94 / 1.0 / 1.05 / 1.14 / — | 1.0 / 0.95 / 0.90 / 0.98 / 1.18 / 1.21 | fail (designer question) |
| BT-011 at week 120 normal/ignore | ahead 1, level 1 | 48/34 39/39 48/40 37/29 48/45 36/38 46/31 40/43: ignore ahead on 206 and 208, level on 202 | fail |
| Opening crashes (normal) | — | 2, both on 206 in weeks 27 and 34 (mid-game) | — |

## Verdict

No regression from D-0483/D-0484 on fresh seeds: every survival and progress line holds as in E-0153, rungs 342 against 340, and BT-009 passes (+24% quest gold for the quest spec, 6 of 8 seeds above). Still failing and outside what numbers settled: BT-011 (the ignoring player earlier on rungs 6-20, ahead at week 120 on 2 of 8, idle gold 11%) and the currency line for the ignore and quest profiles (1-3 seeds at 61-64%). Both stay designer questions (NOW.md). The held-out re-bench reads 101 and 105's first rung, the case D-0483 was built for.

## Next

Optional. The follow-up it suggests.
