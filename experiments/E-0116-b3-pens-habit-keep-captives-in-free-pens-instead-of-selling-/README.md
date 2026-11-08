---
id: E-0116
title: B3 pens habit: keep captives in free pens instead of selling below 2 stars (keepCaptiveStar 2 to 0)
date: 2026-11-08
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "Does a player who keeps captives in free pens (selling only to make room) hold pen stock between weeks, run Pit lessons and fill more Captive buyers, without losing rungs?"
verdict: "Kept (D-0448): pens end most weeks with captives (26-108 of ~100, was 0-48), Pit XP 519 to 5247 on 8 of 8 seeds, buyers filled 49 to 109, captive gold 5.1 to 30.7 a week, office 27 to 66 a week, the pile line now passes; rungs by week 120 median 45 to 43 (within the 2 allowed), ignore ratio at rungs 30-40 up to 1.2; early rungs unchanged (ignore still ahead to rung 20)."
decisions: [D-0448]             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64
---

## Question

B1/B2 found the pens empty at a week's end on 6 of 8 seeds: `pensAct` sells every captive under `HABITS.keepCaptiveStar` (2) that no open Captive buyer wants, the same week it arrives, and upgrades the best of the rest into any free cell. Pens are free (D-0428: no upkeep, a cap), and a Captive buyer pays about 5 times a floor sale (E-0107: 313 against 59 gold), so a sensible player keeps its captives until the pens are full and a better one needs the room (the `captiveReplace` habit already does that swap). The habit test: `keepCaptiveStar` 0. It would be kept if, against E-0115 on seeds 1-8 x 120: weeks ending with captives in the pens (after the Yard) rise from the baseline to most weeks, Pit lesson XP and buyer fills rise, and rungs by week 120 stay within 2 of the baseline median with no new failed pass line and no Food leave. It would be dropped if rungs fall by more than 2 on the median or gold from captives falls.

## Setup

From v5/, AI off, 58d23e64: `DIAG_OUT=../$E/raw/normal-8x120.json npx tsx ../E-0115-b3-baseline-progression-ladder-cadence-morale-and-optional-c/b3-bench.ts --seeds 8 --weeks 120 --habits keepCaptiveStar=0`; summary `node ../E-0115-b3-baseline-progression-ladder-cadence-morale-and-optional-c/b3.mjs raw/normal-8x120.json ../E-0113-…/raw/ignore-8x120.json`. Seeds 1-8 (tuning); the ignoring player is unaffected by a pens habit (E-0113's ignore stands).

## Result

Against E-0115 (`b3.mjs`, same seeds and code but the habit):

| | E-0115 | E-0116 |
|---|---|---|
| weeks ending with captives in the pens, after the Yard, by seed | 13 0 1 30 44 0 48 33 | 108 87 70 86 26 99 67 91 |
| mean captives held | 0-1.1 | 0.6-10.1 |
| Pit lesson XP by seed | 164 0 0 265 90 0 0 0 | 910 366 3219 322 68 208 90 64 |
| sold at the floor / to a Captive buyer / upgraded | 203 / 49 / 98 | 36 / 109 / 110 |
| gold from captives net of captive tickets, a week | 5.1 | 30.7 |
| Contracts Office gold a week | 26.9 | 66.0 |
| rungs by week 120 (median) | 52 47 45 41 46 48 36 40 (45) | 50 48 42 40 43 43 44 46 (43) |
| ignore/normal per rung, rungs 5/10/15/20/25/30/35/40 | 0.8 0.8 0.9 1.0 1.0 1.2 1.0 1.1 | 0.8 0.8 0.9 0.9 1.0 1.2 1.2 1.2 |
| forges (first week) | 30 (30-90) | 25 (26-79; seed 5 none) |
| pile line (longest) | NO: 11, 12 (stock) | yes: 6 |
| currency line, top share | 39-52% | 37-51% |
| deaths per 100 weeks | 2.5 | 2.6 |
| quests easy share weeks 91-120 | 21% | 33% |

Every other pass line holds; no Food leave.

## Verdict

Free pens are worth filling: kept, the pens train captives, buyers get fills and the office earns more, for at most 2 rungs on the median (seed 7 +8, seed 8 +6, seed 6 -5). It does not move the early BT-011 gap (ignore still ahead to rung 20). Decision D-0448.

D-0448 replaces D-0438 item (2) only (the pens sell habit, `keepCaptiveStar` 2); the rest of D-0438 stands, and D-0438 carries `superseded-by: D-0448`. D-0438 rejected keeping captives because the pens would fill with 1★ stock no buyer prices above its floor. This run answers that: with captives kept, buyers find fills (49 to 109) and the Pit trains the kept stock toward them (Pit XP 519 to 5247), so floor sales fall from 203 to 36 instead of rising. A full pen still makes room through `captiveReplace`.

## Next

The early gap: E-0117 (Smithy pull), E-0120 (captive drop weight).