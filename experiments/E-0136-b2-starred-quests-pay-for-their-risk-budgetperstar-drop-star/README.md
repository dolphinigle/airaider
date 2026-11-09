---
id: E-0136
title: B2 starred quests pay for their risk: budgetPerStar, drop stars, War Room star odds (quest and spread profiles, seeds 1-4 x 120)
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does making a War Room star a richer quest (budget per star 0.15 to 0.4, drop half-star odds per quest star 0.1 to 0.25 and the second half star 0.05 to 0.1 a star, War Room star odds 0.15 to 0.2 a tier step) make speccing into quests pay at least as well as spreading, and give quest tickets a visible rise over the game, without costing rungs?
verdict: "Partly: package S lifts quest pay for both players (quest 683 to 730 a week, spread 728 to 841) and the quest player's currency line passes (top 68% to 58%), rungs level (spread 164 to 163 over 4 seeds; quest 161 to 157, seed 4 45 to 37), but the quest spec still pays less than spreading (730 against 841): its stars harden the hard card past its take line (easy 47% of quests late); tickets 2-star+ late rise only 0-1% to 2-4%. The star's foe factor is the next lever (E-0138)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0134 (BT-009, P8): the all-in quest player earned 680 quest gold a week against spread 720 and took easy cards 40-47% of the time late: its War Room stars harden every card (foes x1.1 on HP and damage a star, about half a level) for +15% budget, so the hard cards fall under its 60% take line. E-0132 (P4): quest tickets are 94-98% plain 1★ in every band; the only rise the rules allow is the quest star (dropHalfStar), and stars are 3-17% of quests. quests.md: "Board quality means a richer board: higher level, star and budgets", so a star may pay more. Package S: `quest.budgetPerStar=0.4, quest.dropHalfStar.perStar=0.25, quest.dropHalfStar.second=0.1, quest.warRoomStarPerTier=0.2`.

What would change my mind: if the quest profile's quest gold stays under spread's, or its rungs fall, the star's foe factor (P.quest.starFoeFactor 1.1) is the lever instead; if 2★+ tickets stay under 5% late, the drop roll cannot make the rise and P4 becomes the designer question (a stage term in the drop roll is a new rule); if spread's currency line or idle gold worsens (gold over 2000 with the goal not short of gold above 5% of seed-weeks), the extra pay is a pile, not an excitement.

## Setup

Code: E-0135's tree (the Drink rationing habit). E-0132's `diag-bench.ts`, AI off, seeds 1-4 x 120, `--profile quest` and `--profile spread`, each without and with package S. Baselines: the quest profile without S is run here (E-0134 predates E-0135's habit); spread without S is E-0135's normal run (seeds 1-4: the bench is deterministic and spread is the normal player). Key numbers: E-0135's `key.mjs`.

## Result

Seeds 1-4 x 120 each (`raw/*.txt|json`, `node ../E-0135-…/key.mjs raw/X.json`; spread base = `SEEDS=1,2,3,4` on E-0135's run).

| metric | quest base | quest S | spread base | spread S |
|---|---|---|---|---|
| quest pay a week (all seeds) | 683 | 730 | 728 | 841 |
| quest/office gold by seed | 480/33 637/29 849/27 766/12 | 657/19 668/19 930/19 665/19 | 663/6 712/37 802/32 735/16 | 682/31 826/5 889/40 968/22 |
| rungs by week 120 | 36 38 42 45 | 36 40 44 37 | 40 41 41 42 | 38 39 43 43 |
| currency top share | 68 47 55 44% (NO) | 57 50 51 58% (yes) | 60 43 48 58% (NO, 60) | 60 53 50 50% (NO, 60) |
| quest stars 2/3★, wk 91-120 | 22/8% | 26/24% | 15/3% | 24/7% |
| easy share of quests, wk 61-90 / 91-120 | 41 / 52% | 24 / 47% | 35 / 26% | 15 / 26% |
| quest pay p50 / weekly wages, wk 91-120 | 3.1 | 3.7 | 4.5 | 5.1 |
| tickets 1.5★+ / 2★+, wk 91-120 | 6 / 1% | 10 / 4% | 4 / 0% | 7 / 2% |
| paid by quest star 1/2/3★ | 625 / 893 / 1025 | 558 / 1062 / 1193 | 710 / 929 / 926 | 756 / 1294 / 1427 |
| idle gold (>2000, goal not short) | 2% | 1% | 1% | 2% |
| deaths (4 seeds) | 6 | 11 | 10 | 14 |
| starting roster alive | 9/12 | 5/12 | 6/12 | 7/12 |

Board odds, quest base, weeks 81+: hard 39% mean, 52% of hard cards under 30% (spread 55%, 38%). Every other pass line yes in all four runs.

## Verdict

A richer star pays both players more without a gold pile (idle 1-2%) and for the same rungs, and it carries the currency line for the quest player; but it does not make speccing into quests pay: the War Room's stars raise the foes (x1.1 on HP and damage a star, about half a level) on every card, so the all-in player's hard card falls under its 60% take line and it takes the easy card. The fix is the star's risk, not its reward: try `quest.starFoeFactor` 1.05 with a smaller budget step (E-0138). Tickets: the quest star alone moves 2★+ tickets only to 2-4% late (target 15-25%).

## Next

E-0138: S' = budgetPerStar 0.3, starFoeFactor 1.05, the same drop and War Room numbers, on the quest and spread profiles.
