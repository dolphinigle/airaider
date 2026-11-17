---
id: E-0370
title: Quest rework build bench: battle items, the board ladder, new goods, consumable drops
date: 2026-11-18
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the quest rework build (battle items, the Arsenal, the War Room's board ladder, the new goods, consumable drops) keep the game playable, and how far are quest odds by difficulty, empty and packed, from the Quest Rework artifact's balance targets?
verdict: Playable, no stall; the quests are harder and pay later, but the auto-player almost never packs (2 of 167 medium and hard quests): every item needs a T3 good the base does not make before about week 100, and where goods are stocked the right pack adds 10-15 points, short of the targets' swing
decisions: [D-0997]
commit: 8dc7a14d3
---

## Question

The builder's one quick bench for an economy change (AGENTS.md "Briefing builders"), plus a calibration of the pack's power. The artifact's
targets (section 8, D-0987): easy ~95% empty; medium ~10% empty, ~50% wrong items, ~85% right items, ~92% matched; hard ~10 / 30 / 70 / 85%;
nightmare ~0 / 15 / 45 / 75%. A result that shows a stall, a broken wall or quests the auto-player never packs for changes the build;
a gap to the targets goes to the balancer with its lever.

## Setup

- Branch `code/quests` (from main b55fa5bb2). Bench: `npm run -s cli -- bench --seeds 2 --weeks 120 --jobs 2` and the same with
  `--baseline b55fa5bb2`, under the shared heavy lock.
- Calibration: `v5/scripts/item-calib.ts` on six auto-played states (seeds 1 and 2 at weeks 30, 60, 100, played on this branch), every
  Arsenal upgrade unlocked and every item good stocked, the War Room's ladder open; 10 boards a state; for each medium, hard and
  nightmare card the auto-player's squad (`bestSquad`) read empty, with a wrong pack (each merc a T1 item that answers nothing on
  the card) and with the auto-player's right pack (`packFor`, its price gate off), the shown odds (64 sims).

## Result

**Bench, seeds 1-2 x 120 weeks, this branch (8dc7a14d3) against main (b55fa5bb2).** Raw: `raw/bench-new.txt`, `raw/bench-base.txt` (gitignored).

| | this branch | main |
|---|---|---|
| quests taken easy / medium / hard / nightmare | 73 / 87 / 77 / 3 | 9 / 113 / 105 / 13 |
| won easy / medium / hard / nightmare | 100 / 95 / 90 / 100% | 100 / 98 / 96 / 100% |
| packed: medium / hard / nightmare quests sent with items | 2 of 87 (won 2) / 0 of 77 / 0 of 3 | - |
| board odds wk 41-80 (shown, the squad sent), medium / hard / nightmare | 76 / 66 / 34% (empty: the same, nothing packed) | 94 / 71 / 0% (not open) |
| board odds wk 81-120 | 61 / 46 / 14% | 95 / 84 / 65% |
| Hard quests bought (week, by seed) / Nightmare quests | 45, 44 / 110, 78 | 9, 7 / -, 84 |
| quest gold a week, wk 1-30 / 31-60 / 61-90 / 91-120 | 142 / 604 / 1056 / 1388 | 386 / 752 / 1179 / 1351 |
| Prestige rungs at week 120 (by seed) | 26, 31 | 21, 36 |
| consumables won (by seed) | 26, 35 (hard and nightmare drops on top of the ladder) | 15, 27 |
| deaths, Morale-walled | 1, 15% | 0, 12% |
| pass lines | all but "gap<4 in 80% of wk 1-120" (62%, 82% by seed; main 74%, 91%) | all |

No stall, no no-progress run, no big drought; gold walls deeper (deeper than 3 weeks in 20% / 11% of gold-walled weeks, main 4% / 0%).

**Calibration** (`v5/scripts/item-calib.ts`, six states, 10 boards each, every item unlocked and stocked; the auto-player's squad; the odds the
ring shows). At the build's budgets (medium 3.0, hard 3.4, nightmare 3.0) by interpolation, and measured at three settings:

| enemy budget medium / hard / nightmare | medium empty / wrong / right | hard empty / wrong / right | nightmare empty / wrong / right |
|---|---|---|---|
| 2.3 / 3.2 / 3.5 (main's) | 92 / 96 / 96% | 52 / 58 / 64% | 5 / 6 / 24% |
| 2.7 / 3.7 / 3.5 | 80 / 87 / 91% | 39 / 46 / 51% | 5 / 6 / 24% |
| 3.0 / 4.0 / 3.0 | 72 / 79 / 83% | 33 / 40 / 46% | 15 / 23 / 35% |
| targets (the artifact section 8) | 10 / 50 / 85% | 10 / 30 / 70% | 0 / 15 / 45% |

- A quest's odds for a given squad sit near 2% or near 98% (most runs settle at 24 sims); an item moves the cards near the edge only, so the
  right pack adds 10-15 points on average. Single cards show the swing the design wants (a hard Lv 10 card, Thorns + Regenerating: empty
  25%, a general pack 87%, the right pack 98%), but the spread between cards (family Weak and Resist, the mods, the squad's matchups) is
  wider than an item's lift.
- Wrong items (a T1 general buff each) already lift as much as most right packs: the Whetstone and the Charms are strong.
- The nightmare's greedy pack finds the softener but rarely the rest (no single item moves a settled 2% card).

## Verdict

The build plays: no stall, every pass line but one (the gap line on seed 1). Quests are harder and the board opens later (Hard quests at
week 45 against 9), so early quest gold falls by about two thirds in weeks 1-30 and catches up by weeks 91-120. The pack barely runs in play:
the base makes almost none of the T3 goods the items take before week 100 (production buildings stay at tier 1-2), so the auto-player sends
medium and hard quests empty-handed. Where goods are there, the right pack adds 10-15 points, short of the targets' 10% -> 85%. Both are the
balancer's and the designer's (D-0997 Consequences): the goods ladder against the board's early medium card, and item size against the
spread between cards.

## Next

- The balancer (D-0993 item 6): values of the new goods, the quest pay and foes, and the item sizes against the spread (E-0370's calibration
  script is the quick instrument: `npx tsx scripts/item-calib.ts <saves> --set medium=3,hard=3.4 --p items.coating=0.5`).
- For the designer: whether T1 and T2 items should take lower-tier goods, the medium card open later, or the Market stock the unlocked items'
  goods (the artifact's "gold can still pack a quest"; the auto-player would then buy them).
