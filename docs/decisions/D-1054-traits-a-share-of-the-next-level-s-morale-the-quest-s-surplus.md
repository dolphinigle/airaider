---
id: D-1054
title: "Traits are a share of the next level's Morale; the quest's surplus pays the purchases' goods part in build materials (prices at the whole progress); the opening on a weekly whole-producer ledger"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1044, D-1045, D-1048, D-1049, D-1053]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The coordinator's gate review of round 5 (E-0376, D-1053) found three things:

1. **Traits against thresholds.** A trait was its old points × half a T1 item, a constant sized at T1. A Pessimist's −2 then equalled Lv 2's whole threshold of 2, so a gloomy merc was blocked for good. D-0298's ±1 / ±2 old points were set on a scale where a level's step was about 10 points: about ±10% / ±20%.
2. **The Morale share past T1.** D-1053 named the purchases' goods part out of the producers' goods, and the share fell (Lv 7 79 → 65%). The designer's two rulings must both hold, verbatim: "do not decrease morale share i think" and "the price should INCLUDe material cost (eg 33 gold can be 20 gold + 1 wood)".
3. **The final confirming run** (seed 3) stalled from week 3.
   - The opening's water and wood ran out, and the unmet Drink and Hygiene held Morale under Lv 2's support, so the XP froze.
   - Wood at 0 blocked every purchase while gold piled up (35 → 69).
   - The paper's level ledger averages a producer over the makers. The game has whole producers, one maker a week, and a researched maker stands only from week 2: research needs the Prestige the Library holds at the end of week 1.

## Decision

Each item is a formula (`node tools/balance-table.mjs --trace`):

1. **A trait's Morale** = its old points (D-0298, `morale.traitMorale` ±1 / ±2) × `TRAIT_SHARE` (0.1) × the Morale to reach the merc's next level (`morale.forLevel`; at the cap, its own). A gloomy merc lags a level's item and never stops for good. The walkthrough shows it as is and with the next need building bought early. At Lv 1-5 a −1 / −2 merc is short as is and reaches the next level with the next building. At Lv 6 it waits for T2 items. The unmet penalties were checked: they are the lost item's own Morale and are counted in the walkthrough's thresholds, so they block nobody for good. Late in the game they are small against the thresholds (Food −4.1 against 195 at Lv 21): a note for the designer. A Blessed relic stays at one old point at T1 size: it is a bonus and blocks nobody.
2. **The quest's pay**, three parts:
   - its 1x part in Morale goods (D-1049);
   - of its surplus over 1x, `quest.materialShare` in its level's tier's build materials (`base.costMaterials`). The share is the written price's goods share × (1 + `SIDE_PEG`): side incomes are gold, so the quest's surplus, 1 / (1 + `SIDE_PEG`) of the progress, carries the whole goods part. It is 0.35 / 0.49 / 0.5 / 0.5 by tier;
   - the rest in gold.

   A purchase's price = the progress ÷ purchases a week, gold and goods together (D-1048 point 5 amended). It is 2.1 / 9.2 / 56.6 / 325.8 WP: T1 16 gold + 0.5 wood. The producers make only Morale and Prestige goods, so past T1 Morale + Prestige = 100% again: 79 / 74 / 68 / 59% at Lv 7 / 11 / 16 / 21. The T1 rows keep a surplus column, stock carried: under 0 the opening pays.
3. **The opening** holds each good's lowest point of the level ledger or a weekly ledger with whole producers.
   - Each week every producer works the standing maker whose goods hold the fewest weeks of their net draw. Herbs and linen go first until their week is covered, since they have no opening stock (D-1046).
   - Researched makers stand from week 2.

   The result: 100 gold, 5.4 vegetables, 3 water, 3.3 wood, no herbs, no linen. `--check` flags herbs or linen short with no stock.

## Consequences

- Morale to reach Lv 2-7 is 2 / 6 / 10 / 14 / 20 / 24 (unchanged); Lv 11 / 16 / 21 is 60 / 112 / 195 (the full row past T1).
- `TRAIT_SHARE` is a new tunable, flagged to the designer.
- The engine reads `morale.traitShare` (`base/week.ts` `traitPointOf`) and `quest.materialShare` and `quest.tierStart` (`quest/run.ts` `bankRun`).
- The test fixtures that pin the gold pay run with both shares at 0. `quest.test`'s D-1049 test pins the three-part split.
