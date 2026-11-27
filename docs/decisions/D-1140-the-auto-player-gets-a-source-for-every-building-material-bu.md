---
id: D-1140
title: "The auto-player gets a source for every building material, buys at the stall what it needs, feeds this week first and gets its Prestige buildings back after a dip; no game number moves"
status: accepted
date: 2026-11-28
decided-by: claude        # auto-player habits (cli/policy.ts): how the sensible player plays; no engine rule, tunable or balance number changes
supersedes: []
amends: []
superseded-by:
evidence: [E-0412]
sources: []
---

## Context

D-1139 (the goods paper pass) left the auto-player failing: on the WP golden seeds 2 and 3 emptied by week 20 with 230-360 gold idle, and at week 60 the companies held 0-7 mercs at Lv 5-7 against the paper's Lv 8 and 12 manpower. balance.md section 1 step 7: "The auto-player stands for a sensible player: a run that fails on a habit no person would have fixes the habit, never the numbers." E-0412 traced the six golden seeds and six held-out ones week by week beside the paper's walkthrough (balance.md section 5: the Library, the Mess Hall, the Farm and the clay yield at Lv 1; the Tavern, the water yield, the Contracts Office and the Market at Lv 2).

## Decision

Three habit settings in `v5/src/cli/policy.ts` (each `false` replays the play before D-1140, which reproduces the old golden exactly). No game number, tunable, `params.ts` value, `tools/balance/` line or game rule moves.

### `HABITS.materialSource`: every building material has a source, and the stall sells what is needed

1. **The company's own price tier's materials are wanted** (`wantedGoods`; was the next tier's only), the tier read from its best merc's level (`costTier`, `levelTier`: T1 to Lv 6). Its makers' research and yields score as wanted goods'.
2. **A material no standing building makes** (clay before the Work Yard's clay yield) **has its yield as a top buy** (`unmade`, the yield at `starvedNeed`), the stall or not: the walkthrough buys the clay yield at Lv 1, a stall unit is 15 gold.
3. **A material that is also not on the stall** (`unsourced`) **has its source bought first and kept for:** its yield at a standing building, else the Market's research and build (stone: no standing building yields it). Every other buy leaves that source its materials (`keepsGoods`), its Prestige and its gold (`buyAct`, `materialNext`). Before, seeds 2 and 3 spent the opening's 2.7 clay on seven buildings in week 2, never bought the yield, could build nothing after it (the Market included), and lost every merc over Drink and Food.
4. **The stall buys the units needed, whole** (the stall sells any amount, D-1138): a goal's lacking material by its own units (`marketAct`), a ration by what the ration rule wants (its weeks of the draw less the stock and this week's making, `rationAct`). The winter's lack stays in lots (D-1130's `winterBundles`). Before, every buy was a lot of five, 75 gold at T1, the week's quest pay for the 0.35 wood a purchase needs.

### `HABITS.prestigeRevive`: after a dip, the Prestige buildings come back first

1. **Re-enabling a standing Prestige building's research is freed for** as a Prestige research is (`prestigeAct`), and for it a need building's upgrade may be switched off too (the Mess Hall's and the Infirmary's included; never a research or a Food or Drink maker's entry): a tier step's Morale for a week against the building's Prestige from the next. Seed 5 sat at held 12 of 12 from week 37 to 60 with its Garden and Guild Hall staffed and dark.
2. **A building worked while the base was dimmed is staffed** (`unstaffedPrestige` reads the week's work lines, not its output): the dip had switched off those staffed buildings' research as unstaffed.
3. **A researched Prestige building a dip switched off still waits to be staffed** (`prestigeOpenBlocked`): seed 6 researched seven, two a winter, and the seven held every other research 315 down to week 60.
4. **The Prestige the staffing holds counts a building whose workers go on this week's quest at one new hand's** (`neededPrestige`): seed 4's squad took the Library's Scribe (53 of held 115) while the staffing, counting the Library, moved the other Prestige buildings' hands away; held fell to 19 of 45 and every building dimmed.

### `HABITS.feedFirst`: this week's Food and Drink first

The stall's price of what this week's draw of each Food and Drink ration good lacks past its stock and last week's making is kept from every other buy (`feedKeep` in `goldReserve`; `rationAct` spends it): D-1130's rule ("the food that keeps the company fed comes before every buy that leaves it unfed") for this week. Seed 7 built the Laundry, the Common Room, the Infirmary, its beds and a room in weeks 13-16 while its water was out and its mercs Thirsty, and emptied by week 20.

### Tried and reverted (E-0412)

The five basic needs' makers wanted at once (BT-002's Food rule for every basic need: seed 4 emptied at week 44); a need building's build held until its good is held or made (seed 2 emptied at week 57); this tier's materials as make-until targets (the Work Yard painted clay over water while Drink ran short). Each spread the few hands thinner; the hands are the limit the engine-vs-paper list below sets.

## Results (E-0412; weeks 20 / 40 / 60: the mercs' mean level, mercs, gold)

| Seed | Before | After |
|---|---|---|
| 1 | 4.3, 4, 75 / 4.8, 4, 73 / 5.5, 4, −1 | 3.8, 5, 124 / 4.9, 8, 136 / 5.8, 8, 169 |
| 2 | empty week 18 on: 0, 252 / 0, 213 / 0, 143 | 3.4, 5, 27 / 4.8, 6, 109 / 5.7, 6, 175 |
| 3 | empty weeks 16-30: 0, 355 / 3.5, 2, 232 / 4.3, 4, 114 | 4.4, 5, 128 / 4.7, 6, 132 / 5.3, 8, 123 |
| 4 | 4.3, 4, 143 / 5.5, 4, 91 / 5.1, 7, 133 | 3.8, 5, 154 / 4.4, 8, 89 / 5.5, 8, 140 |
| 5 | 4.0, 4, 94 / 5.3, 4, 6 / 5.8, 4, 74 | 4.0, 5, 132 / 4.7, 6, 66 / 4.9, 8, 108 |
| 6 | 3.8, 4, 99 / 4.6, 5, 99 / 5.2, 5, 118 | 3.0, 5, 105 / 4.0, 5, 164 / 5.0, 6, 96 |

On the golden's own measure (the Morale-supported level, D-1139's "Lv 5-7"), week 60: before 0 / 4.5 / 5.5 / 6.0 / 6.7 / 7.0 (seeds 2, 3, 1, 5, 4, 6), after 6.0-7.8 on every seed. Purchases owned at weeks 20 / 40 / 60 on the six: 26-32 / 27-47 / 27-49 before, 35-40 / 48-66 / 53-72 after (the paper about 42 by week 20, 80 at the T1 peak, week 39.5, about 107 by week 60). The mean level falls a little at weeks 20-40 because the companies now hire (5-8 mercs, every recruit at Lv 1); the best merc reaches Lv 6-7 by week 60 on every seed (5-7 before). Held-out seeds 7-12: seeds 8 (empty weeks 13-58) and 9 (−825 gold) recover; seed 11 still empties weeks 13-33 (E-0412 "Next": its last clay spent while the clay yield had no hand, a habit left). Mercs who left over the twelve seeds' 60 weeks 30 → 11; weeks with over 150 gold 201 → 120.

**Lag per seed at week 60 against the paper (Lv 7-8, 10-12 mercs):** seeds 1, 2, 4: the best merc Lv 7, mean 5.5-5.8, 6-8 mercs; seed 3 Lv 7 / 5.3 / 8; seed 5 Lv 7 / 4.9 / 8; seed 6 Lv 6 / 5.0 / 6. About 1-2 levels and 4 mercs behind.

## For the coordinator: not habits (engine vs paper), matching E-0409's list

- **The squad's week as goods** (balance.md R1, D-1100 point 23) against the engine paying the quest in gold (E-0412: easy quests at Lv 2-5 bring 26-128 gold and 0-2 units of random goods), so the goods are bought at the stall's 1.5x: E-0409 point 1.
- **Recruits at Lv 1** (R68, "Check: not on paper"): the walkthrough's hands work at the row's level (3.2 WP each at Lv 5), a new recruit about 1 WP; with three starting mercs and two questing, one hand stays home (the paper's Lv 1 row has four): E-0409 points 2 and 5.
- **The Tailor needs stone and linen waits on the Cloth stall upgrade**: no seed builds the Tailor by week 60, so Clothing stays unmet (wanting the maker at once made it worse, above): E-0409 point 6.
- **A Prestige dip dims every worker to about 1 WP** (seeds 4, 5, 6 around weeks 35-60), which the paper never models; with D-1076's limit following held it spirals: E-0409 point 3.
- No engine bug found.

## Consequences

- `v5/src/cli/policy.ts` only (and the tests and snapshots that replay it). The WP golden and the seeded snapshots are regenerated; each seed's first differing week is the week 2 build order (the clay yield bought, fewer buildings on the opening clay).
- The remaining lag waits on E-0409's engine and paper fixes; re-run E-0412's `summary.ts` after them.
