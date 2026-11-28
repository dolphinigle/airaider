---
id: D-1144
title: "The opening simulation on paper, the manpower limit +1, the Prestige grace pool, the early buys in wood"
status: proposed
date: 2026-11-28
decided-by: designer
supersedes: []
amends: [D-1081, D-1076, D-1136, D-1073, D-1139]
superseded-by:
evidence: [E-0414]
sources: []
---

## Context

The designer, verbatim (D-1103 points 610-612, 614, 617, 619-622; the full words are there): "yes. paper only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and staff library with work yard, week 2 build inn, week 3 hire and xxx, etc"; "also i recommend increasing manpower limit, first one from 8 -> 9, susequent ones just +1 to everything"; "pls fix so not having enough prestige causing manpower issues have a grace period. the grace period is 3 weeks, and 1 week of grace period is refilled every 12 weeks to prevent abuse." / "actually its for prestige overall, not just pretigse -> manpower"; "again didnt i tell u already to handle squad week as progress, player can manually convert gold to goods via market?"; "(1) upgrades dont autobuy, correct." / "your reading bad. i think just upt wood on everything is fine" / "you can make the upgrade that BUYS the T2 +10% eff to cost a bit more and cost other resources"; "in general, the T1->T2, T2->T3 etc upgrade that gives 10% ef should be priced between the two tier prices" / "it should be the final upgrade purchased for that"; "i took back part of my design. asking some starting ubilding to cost clay also fine since clay is easy to produce".

The pass is paper only (E-0414): two read-only agents read the engine's rules from the code (E-0414 `samples/engine-rules.md`); no week was played, no auto-player or seed run.

## Decision

1. **The opening simulation (balance.md R118, `tools/balance/opening.mjs`, the `simulation` block; Claude's plan):** T1 written week by week from the engine's rules: the three starters as dealt, whole people, Job skills growing by the engine's XP (star caps, Morale's support, the bank), purchases at the tree's rate with the need buildings and the Inn ahead of it, Prestige gating research and nodes (none in week 1), the Librarian always and the Garden once Prestige binds, the founder (the starters' one Leadership merc) recruiting at the Inn while the company is under the next level's manpower row, the ladder's recruit prizes, recruits at Lv 1, specific skills by the expected recruit, the reward check at the engine's odds, tiles, rooms, wages, decay, winters, biomes. The squad's week is the table's (R1, D-1100 points 10 and 23, point 614). It sets the written opening (each good's and the gold's lowest point over T1 on every biome) and checks R40's gate and the T2 week.
2. **Three starters at Lv 1-2** (`MANPOWER` Lv 1-2 4 → 3, R8): the engine's `start.starters` 3; D-1073's 4 was also the starting limit, which `MANPOWER_LIMIT` is since D-1081. The rooms at build follow (4 → 3).
3. **The manpower limit +1** (point 611; Claude's reading, to confirm): `MANPOWER_LIMIT` { 1: 5, 2: 6, 3: 7, 4: 9 } and past Lv 4 the row + `MANPOWER_LIMIT_OVER` 1 (R77); the rungs re-derived (rung 1 +1 → +2; the limit ends at 35).
4. **The Prestige grace pool** (point 612, the designer's numbers; R119): `P.prestige.grace` { weeks: 3, refillWeeks: 12 }, built in `base/week.ts recountPrestige` (`graceWeek`): a short week (in use over held, or the held reading under a paid rung) spends one week and nothing dims and no manpower falls; starts full, one back on weeks 12, 24, ..., capped at 3; read once a resolved week, previews never spend. Both UIs: "grace n/3", "Prestige short: grace 2 of 3 weeks left". Test `v5/test/prestige-grace.test.ts`.
5. **No auto-buy** (point 617): a short seed is a goods shortfall the player fills first (`base/rules.ts seedShort`, `shortOf`, `pay`; both UIs "short of 3 grain (the seed)"); the auto-player buys the seed at the stall first (`cli/policy.ts seedBuy`).
6. **The T1 costs** (points 619, 622; Claude's reading, to confirm): Yard and Halls wood + clay, Works wood only; the T1 tier step wood + stone (Works, Yard) or wood + hides (Halls) (`materialLines[].step1` on the Production Chains page, ported; `data costMaterials(building, tier, step)`).
7. **Every tier step at its tier's peak row's price** (point 620; Claude's reading, to confirm; R49, R17): `base.cost.tierStep` [[0.7, 14], [6.1, 121], [24, 479], [117.5, 2349]] → [[1.3, 26], [8.1, 162], [30.7, 613]] (Lv 6 / 11 / 16 rows; tier nodes run t2-t4, the postgame T5 upgrade is priced at `cost.other`).

## Consequences

Keys moved (old → new), `node tools/balance-apply.mjs`: `start.gold` 130 → 260; `start.stock` vegetables 7.15 → 39.82, water 9.42 → 32.77, wood 10.1 → 35.15, clay 3.05 → 4.55, stone 0 → (none: no T1 cost takes stone but the step's, bought at the stall); `base.cost.tierStep` as above; `base.dormRooms` / `base.cells` [4, 8, 18, 27, 34] → [3, 8, 18, 27, 34]; `prestige.ladder.rungs` (manpower re-derived, prices 77 / 88 / 99 / 110 ... from rung 9); `prestige.ladder.prizeBoxes`; `roster.levelWeeks` Lv 4-6 10.82 → 10.95; `quest.unknownKinds` material 77.03 → 77.02; `prestige.ladder.rewards` re-run (E-0406 `rewards.mts` on E-0411's `rungs.mjs`, 41,965 gold over the game). `morale.forLevel` unchanged (the simulation reaches every level with them).

The zero-context audit's misses (E-0414) are fixed in the formula (the T2 steps' price and materials on the stall mix and the simulation, the Garden's bonus, the purchase count, R26's flag, three step prices, the grace's order). The simulation's findings and questions are balance.md section 6 points 7 (the reward check at its odds: about 36% at Lv 4, the quest's surplus gold about half), 27 (the engine's T1 company makes about 75-80% of the T1 rows; the opening pays it), 28-32 (the readings above, the rooms, the plan), 33 (T1's rungs on the table's smoothed held), 34 (Lv 1 → 2 in two weeks: no Prestige buy in week 1). Tests: four fixtures that hire a 4th merc buy its room (3 rooms at build); the seeded mood count, relations ties and card, and the events test's raid line updated with comments; WP golden regenerated. Rules: R8, R17, R24, R49, R77 rewritten; R118, R119 new.
