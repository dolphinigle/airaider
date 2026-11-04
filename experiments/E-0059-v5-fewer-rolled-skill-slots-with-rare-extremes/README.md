---
id: E-0059
title: v5 fewer rolled skill slots with rare extremes
date: 2026-11-04
status: done
type: sim
question: Do the new weights produce mostly three or four slots, preserve rare extremes and retain valid merc generation?
verdict: Mean 3.383 slots; 91.9% at three or four; rare seven-slot draws and ten requested starter seeds verified.
decisions: [D-0345]
commit: a8a3e8da + D-0345 parameter change
---

## Question

The designer requests roughly one fewer slot on average, mostly 3–4, with 2 rare and 7 extremely rare. Check the exact distribution and the real generator including the battle bucket; default common skills are not rolled. Refresh requested starter seeds after the RNG shift.

Findings cross-check: build on E-0030's distinction between skill count and star quality, and E-0049's requirement to verify selected art as well as traits/stars. Use seeded real draws, following E-0016's lesson against invented representative rolls. This is a narrow count change, not the pending full balance round.

## Setup

D-0345 weights in params.ts. Offline check.ts: exact count math, 100,000 newMerc rolls spanning mercs/captives and all unit star ratings; histogram and invariant checks of rolled work/battle counts. Existing roster/AI tests and typecheck. search.ts and verify-cli.py reuse E-0049's engine and actual CLI seed verification against the updated build. No AI calls, no running designer ports touched.

Rerun from repo root:

```sh
./v5/node_modules/.bin/tsx experiments/E-0059-v5-fewer-rolled-skill-slots-with-rare-extremes/check.ts
./v5/node_modules/.bin/tsx experiments/E-0059-v5-fewer-rolled-skill-slots-with-rare-extremes/search.ts
python3 experiments/E-0059-v5-fewer-rolled-skill-slots-with-rare-extremes/verify-cli.py
```

In `v5/`: `npm test -- test/roster.test.ts test/ai.test.ts`, then `npm run typecheck`.

## Result

Exact mean: **3.3831 slots**, **2.8831 rolled work skills**, **0.9 battle skills**, **3.7831 actual rolled skills**. Former means: 4.3 / 3.8 / 0.9 / 4.7. Two battles share a slot. Actual totals of five can still arise from four slots plus the second battle skill (16.42% overall), although five-slot rolls are only 2.7%.

100,000 seeded real rolls across recruits/captives and 1–5★ units: **3.38347 slots**, **3.7832 actual skills**. Every slot count is 2–7, actual count 2–8, battle count agrees with skills and deal, and weak abilities fill to two. Mean slot count at every unit star stays within 0.03 of target.

| Slots | Exact chance | Observed count |
|---|---|---|
| 2 | 5% | 5006 |
| 3 | 55% | 55101 |
| 4 | 37% | 36771 |
| 5 | 2.7% | 2797 |
| 6 | 0.29% | 312 |
| 7 | 0.01% | 13 |

91,872/100,000 rolls have three or four slots. Seven appears 13 times. Full histograms in `samples/distribution.json`.

**75 existing roster/AI tests pass; typecheck passes.** No GUI changes: GUI and CLI share this generator. No AI spend. No full balance bench claimed.

### Refreshed starter seeds

The earlier E-0049 list is historical; use this list with D-0345. All ten satisfy 4★ founder, Strong, wolfkin male, Two-handed tied or sole highest and selected Two-handed art. The engine and actual offline CLI both verified each.

| Seed | Two-handed stars | STR | Other battle skill | Rolled work skills |
|---|---|---|---|---|
| 31757 | 4.5 | 8 | Polearm | 2 |
| 32388 | 4.5 | 13 | Throwing | 2 |
| 52487 | 4 | 9 | Holy Magic | 2 |
| 53000 | 4.5 | 13 | Berserk | 2 |
| 56458 | 4 | 10 | Unarmed | 2 |
| 57533 | 4 | 10 | Shooting | 3 |
| 91673 | 4.5 | 12 | Dark Magic | 2 |
| 96699 | 5 | 8 | Unarmed | 1 |
| 101370 | 5 | 9 | Holy Magic | 2 |
| 113943 | 4.5 | 10 | Dark Magic | 3 |

The search checked 113,943 seeds. Full stats/traits/companions are in `samples/seeds.json`; CLI transcripts in gitignored `raw/`.


## Verdict

The approved weights match the requested concentration and preserve rare extremes without changing the battle bucket, star-quality rolls or existing mercs. Ship D-0345; use playtest feedback for subsequent tuning.
