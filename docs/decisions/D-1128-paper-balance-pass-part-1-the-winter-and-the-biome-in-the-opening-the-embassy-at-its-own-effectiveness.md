---
id: D-1128
title: "Paper balance pass, part 1 (tonight's systems): the T1 ledger runs the winters on every base's biome (the opening 6.34 / 7.14 / 11.24), one Embassy worker holds a step at the Embassy's own Effectiveness (the steps 7.5 / 12.75 / 23.65 WP), the T5 upgrade outside the table, Food's rule and the moodlets move nothing"
status: accepted
date: 2026-11-27
decided-by: claude        # derivations on the paper (balance.md principles 1-3); the designer's targets are untouched and the open choices are in balance.md section 6 (points 10-12)
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: after the overnight build, the final balance pass on paper. Part 1 covers every system built tonight but the events' numbers (part 2, after D-1127): D-1121 memories (display only), D-1122 and D-1124 factions, D-1123 relationships and the Morale moodlets, D-1125 the world map, D-1126 events part 1, and D-1103 points 497 / 499 (Food unmet only when the merc got none of its goods). Pen and paper only (balance.md principle 4): `tools/balance/` and `node tools/balance-table.mjs --check / --trace`; no bench, no seed run. The paper has drifted from params.ts in ways parked for the designer's quest-difficulty playthrough (`--check`: R63's four lines and `apply`, 29 keys at the start), so this pass writes only its own keys, with a filtered apply.

## Decision

### 1. The opening under Food's new rule (points 497, 499): nothing moves

The walkthrough charges an unmet penalty only for a basic need whose good the opening holds none of and whose building does not serve yet (`OPENING_OUT`: Clothing −1.9 until the Tailor; Medicine has no penalty). Food serves from Lv 1 (the Mess Hall with the Library), so the old Food rule (unmet while on rations) never entered the paper: a Lv 1 merc gets 3.8 (the Food item) − 1.9 (Clothing) = 1.9 Morale, the first step stays 1, and every threshold after it stands. In the engine a merc's week before the Mess Hall now reads −1.9 instead of −5.7; Lv 2 still waits on the Mess Hall (the designer's "we build library and mess hall, unlocking level 2"). New rule R103 checks the walkthrough's penalties.

### 2. The first winter's gold (principle 5): reproduced, the paper fixed, then it holds

D-1126's seed 7 emptied in its first winter with about 100 gold against Food at ×2. The paper had no calendar at all: its weekly ledger never stopped the Farm. The formula line that missed it is the T1 weekly whole-producer ledger (`derive.mjs` runWeekly), now on the engine's own calendar (`P.calendar`: a 12-week year from its week 2, winters at game weeks 9-11 and 21-23; the halt buildings make no Food-group goods, read from `stock.ts` FOOD_GOODS: on the walkthrough the Farm's vegetables stop, the Hunter's Lodge's herbs go on). Reproduced on it:
- With the old opening (3.16 vegetables) and the hands sent by this week's stock alone, the company is about 3.7 vegetables short by week 11. The winter stall prices a vegetable at ×2 × the T1 markup 1.5 = 30 gold, so about 112 gold, against the 47-51 gold the walkthrough holds in weeks 9-11 (and owes its purchases): **it cannot buy its winter food.**
- A sensible player reads the forecast (`forecastWeeks` 4, from week 5: "stock Food now"): a good the coming winter stops counts as holding the winter's weeks fewer, so hands go to the Farm in weeks 5-8. The company then holds 8.5 vegetables at week 8 and 2.1 after the winter; the second winter (Lv 6) 18.3 → 9.9. **It can stock its winter**, and the dips that stocking moves into water and wood the opening holds (the existing rule: each good's lowest point of the ledger). Without the forecast stocking the lowest-point rule would need 17.5 vegetables at the start, a disguised winter top-up (the one D-1045 removed); with it the opening rises a little.
- So the paper holds with a stocking player; seed 7's empty winter is the auto-player's habit (no autumn stocking on the forecast), not a number. Rule R104.

### 3. The biome (D-1125): the budget holds, the opening reads every biome

The biome's ±10% is on a gatherer's goods, never its work: the table counts WP (R1, R80), so its budget is unchanged. Over the 276 cells a base can settle on (settleBase's candidates, read from the map data), the Farm is ×0.9 on 42% of bases and ×1.1 on 12% (mean ×0.970), the Work Yard ×1.016, the Hunter's Lodge, Pasture and Mine ×1.004-1.005: over T1's makers the goods per WP net about 0. But the base's biome is random and one opening serves every base, so the weekly ledger now runs on every land biome and the opening holds each good's lowest point over them (a Farm-down base needs 6.34 vegetables, Plains 4.80). Rule R105.

**Key written:** `start.stock` { vegetables 3.16, water 4.54, wood 10, herbs 0, linen 0 } → { 6.34, 7.14, 11.24, 0, 0 }. Wood 11.24 is over `START_WOOD` 10 because the fixed point raises it (wood's own lowest point 9.9; a run from 10 dips once the autumn's hands go to the Farm); R26's check now reads the fixed point. The value carries the paper's other drift (about +0.1 vegetables, +0.45 water from the parked quest changes). `start.gold` is untouched (the winter costs no gold on paper; the paper's 100 against params' 85 is the parked drift).

### 4. Factions on today's table

- **A favour point 0.5 WP, the Embassy 2 a WP:** as built (points 377, 379).
- **One Embassy worker holds its value step: it did not.** The page (point 379's reading) set each value step's decay to the row's Merc WP (9 / 18.7 / 38.5 at Lv 11 / 16 / 21), which includes the toggles' share of the row's Effectiveness. The Embassy has no toggles (D-1122: tier steps, relics, gold levels, tiles), so like a Morale building's staff (R12) its worker runs at the row's Effectiveness less the toggles' share: 25 / 50 / 115%, making 7.5 / 12.75 / 23.65 WP. One worker held 83 / 68 / 61% of its step (a step took 1.25 / 1.5 / 1.75 workers; the Embassy's 4 held about 2 factions at the top, not the page's 4). The designer's rule is "one worker exactly" (point 370), so the steps are re-derived to the Embassy worker, the existing R12 formula: a step's decay = (the value lane's WP + 0.1 of a worker at its free step's row) / 0.5; the 10 step's 1 a week stays the designer's (point 425). Every step from 40 now takes 1.05-1.1 workers (point 382's 1.1). The other way out is the designer's (section 6 point 11): toggles on the Embassy, and the old numbers hold.
- **Keys written:** `factions.decay` [1, 0.8, 18.8, 19.8, 39.2, 41.1, 80.7, 84.7] → [1, 0.8, 15.8, 16.5, 27, 28.1, 49.9, 52]; `factions.value` wp 9 / 18.7 / 38.5 → 7.5 / 12.75 / 23.65 (so a value reward, 8 weeks of it, is 60 / 102 / 189 WP = 600 / 1,020 / 1,892 gold, was 72 / 150 / 308).
- **Quest favour on today's table:** 10% / 30% of the budget at Lv 11 (medium 68.4): 6.8 / 20.5 WP (unchanged); Lv 16 (hard 185.3, the page had 218.2 on an older table): 18.5 / 55.6 (was 21.8 / 65.5); Lv 21 (nightmare 656.9): 65.7 / 197 (unchanged). A request 10% of S: 0.6 / 0.9 / 1.6 WP. One faction's share of the faction deals at the cap (1 a week over 9, quests 2 : requests 1) is 1.0 / 2.8 / 9.8 WP a week, still above the free lane's 0.1 worker (0.75 / 1.28 / 2.37). The page's 1.5 / 4.9 / 14.6 counted every deal as a quest. Rule R107.
- **The value lane's odds** (tools/faction-lane-odds.ts, now reading `P.factions.value`): re-run on the smaller pulls; only the "other items" column at 40 moves (Items lean 4.3 → 3.8%, none 1.9 → 1.6%).
- **The Market without a Trader:** no paper line read the Trader, the Market's Effectiveness or the premium tickets; the purchases count follows the engine's tree (T2's toggles 27 → 26). The Market's plain Unknown (now unstaffed: 10% at tier 1, 50 / 75 / 100% at tiers 2-4) is a recruit source outside R63's fit, like the Inn (section 6 point 3).
- **T5 +10%:** the 42 buildings' T5 upgrades were counted as T4 purchases (T4 143 → 184, its weeks a level 94.9 → 272 on today's paper). The upgrade is postgame and behind a blueprint only a faction's 1000 step gives (point 368: "for POSTGAME buildings"), so it is no purchase of the table and no source in R17 (R108). No key written: params' T4 numbers predate it.
- The factions page's math (docs/design/factions.artifact.html "The math", "Who uses it", the lane table and STEP_INFO, its log) is updated to these numbers in the repo copy; the published page waits on a republish.

### 5. Relationships' Morale and pace

- **Moodlets sit outside the table** (R109): Morale with no WP, so production and consumption are untouched, and the thresholds stay the walkthrough's (a merc with no ties reaches every level). Steady state: With a friend +2 points along most weeks for about 1 friend a merc (the page's 4-6 friendships in 10), Beside a rival −2 for about 0.3, a couple's My love about +5 for the 2 in 10 coupled, a wedding's +20 over 24 weeks (about 250 point-weeks) and its mirror: a merc carries about +1 to +2½ points on average, 1-2½% of its level's Morale, positive-leaning, inside the trait band (a trait point 5%). Not counted.
- **Except at T1:** the "at least 1" (Claude's reading of point 444's example) makes the everyday ±2 a ±1 Morale, 100 / 20 / 11 / 8 / 6% of the Morale to reach Lv 2 / 3 / 4 / 5 / 6, while the walkthrough's merc clears its next level by only 0.9 / 0.7 / 0.5 / 0.3 / 2.0 / 0.8 at Lv 1-6: one rival along holds a T1 merc a level. The page already parks it ("a point to tune later"); section 6 point 10 asks the designer (plain rounding would also round the Lv 10 example's 0.46 to 0, against "rounded to 1").
- **Pace** (tools/relationships-pairing-math.py and the opinion's steady state, 12.5 × the interactions a week × 6 (2p − 1)): pairings alone make friends only at chemistry +6 or more (3% of pairs); a pair on the quest every week settles at about 100 × (0.2 + 0.06 × chemistry), a Friend from chemistry 0, a Good friend (40) from about +3.3 (about a fifth of pairs). Only the core squad's 3 pairs meet that often, so a company holds about 0.6 Good-friend pairs and, with the orientation match about half the time, about 0.3 couples in the long run, against the page's one couple in 10 by week 40. D-1123's seed 3 (week 80, 8 mercs: 5 friendships, 1 good friendship, no couple, a notice every 2.6 weeks) agrees: friendships on pace or ahead, couples behind, notices at the Events page's "one every 2-3 weeks". The status flicker (seed 7) is a fresh Friend (20-26) dropping under its hold (10) on two bad interactions in a row (about 10% a fortnight at chemistry +3). Claude-accepted numbers; no formula reason to move them (section 6 point 12 for the couples).

### 6. Rules added to balance.md

R103 (Food's rule on the walkthrough), R104 (the calendar on the T1 ledger), R105 (the biome), R106 (one Embassy worker a step), R107 (quest favour), R108 (the T5 upgrade outside the table), R109 (moodlets outside the table); R24, R26 and R51 re-stated; two new generated blocks ("winter", "factions"); section 6 points 10-12. Each has its `--check` indicator except R109 (none: outside the table). `--check` after the pass: R63's four lines and `apply` (27 keys, was 29), both the parked drift.

### Every number left as the designer's

The ±10% biome, favour's 0.5 WP, the ladder and its 10-step 1 a week, the free lane's 0.1 (point 382's 1.1), quest favour 10 / 30 / 10%, the moodlet points and the 1% a point, `START_WOOD` 10, the calendar (D-0426). No new tunable. Noted, not changed: at step 20 the decay is the free lane's 0.8, under the 10 step's 1 (the page's table; a favour at 25 decays slower than at 15).

### Code

`tools/balance/derive.mjs` (the calendar and the biomes in the weekly ledger; the T5 node out of the purchases; the factions block), `rules.mjs` (R103-R108; R26 reads the fixed point), `writes.mjs` (`factions.decay`, `factions.value`; the opening's cite), `tables.mjs` (the winter and factions blocks), `tree-dump.mts` (FOOD_GOODS, the biomes, the faction count), `tools/faction-lane-odds.ts` (reads the built rows). Keys written by a filtered apply (these three only): `start.stock`, `factions.decay`, `factions.value`.

## For the designer

- **Winter was missing from the paper.** With it, the opening's company can stock its first winter if it farms ahead on the forecast; it can never buy it (about 112 gold against about 50). So seed 7's empty winter is the auto-player not stocking, and the opening now holds a little more food: 6.3 vegetables, 7.1 water, 11.2 wood (was 3.2 / 4.5 / 10), also covering a base whose biome slows the Farm (42% of bases).
- **The Embassy could not hold its own steps:** with no toggles, one worker makes 83 / 68 / 61% of the row's Merc WP. The steps now fit one worker (decay 15.8 / 27 / 49.9 at 40 / 160 / 640), so the value rewards are smaller: 600 / 1,020 / 1,892 gold. Or give the Embassy toggles and keep the old numbers: your call.
- **Food's new rule moves nothing on paper**; the T5 upgrade is postgame and left out of the purchases.
- **Moodlets are slight from Lv 8; at T1 the "at least 1" makes a rival along cost a level-up.** Keep, or round plainly below Lv 8?
- **Couples come about a third as often as the page's pace** (friendships are on pace). Romance from Good friend is the lever, if you want more couples.

## Consequences

- `test/factions.test.ts`: the decay after a week (24.2 / 63.5 / 133 / 291.9 / 590.1 / 948 from the ladder's steps, 29.2 from 45; decayAt(1000) 52), the value lane held at 40 by 15.8 (its gifts 565 gold at week 8, then Ranged XP 2★ + 68 gold), its reward 60 ± 10%, and the saved-reward test at 7.5 / 12.75 a week (need 60), all because the decay and the steps' WP are re-derived.
- The WP golden regenerated: the first change on every seed is week 1 start (the opening stock); its header names it.
- `test/relations.test.ts`'s seed-2 fixture (30 auto-played weeks) moved: with the fuller opening that company's auto-player skips the Market (buys the Tavern, Bathhouse and Garden instead), runs out of water and vegetables by week 9 and empties by week 15 with about 200 gold idle. Seen only while updating the test (one fixture's replay, not a balance run); the fixture now sets the old opening stock so its ties stay readable. On paper the company stocks its winter (R104), so this is the auto-player's habit (no autumn stocking, a basic good out with gold idle and no Market): for the policy's owner before the designer plays.
- balance.md's other generated blocks (the key table, the opening, time, ...) still show the paper before tonight's systems; `--doc` waits on the parked apply (the designer's quest-difficulty playthrough).
- The auto-player's winter (no autumn stocking) is a habit for whoever next owns cli/policy.ts; part 2 (the events' numbers) reads R104 for the winter weeks.
