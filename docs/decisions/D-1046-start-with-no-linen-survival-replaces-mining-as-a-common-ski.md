---
id: D-1046
title: "Lv 2 after two quests; start with no linen; Survival replaces Mining as a common skill; gems' base value 4; the relic anchors (1★ at Lv 11, two 3★ at Lv 16, two at Lv 21)"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-0298, D-1022]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The designer's rulings during balance pass 1's second round (E-0376), on the playtest and the paper walkthrough of the opening.

## Decision

The designer, verbatim:
- "(3) XP gain balance: level 2 should be achieved after two quests not three. probably the root of why you keep getting winter problems?"
- "(1) start with 0 linen and make it \"normal\" for when starting out to be missing out of linen needs."
- "(2) change survival into a \"global\" skill like athletics that everyone always have, to smooth out ealry game (early game is about having work yard, farm, and hunter lodge to produce basic needs)." Asked whether Survival replaces Mining or is a fourth: replace Mining. Then: "\"agent checks the mine can be..\" ???? why is this needed? isnt inn there with the leans for this?"
- "the values seems fine... maybe id change gems base value to 4 (so that when mining it just produces less per tile)."
- "effectiveness has this 0.000052 number thing worries me? that seems too crazy? wdym 3* is 2* but 5* is 43%??? thats insane? and no 1*??? in level 11 relic share 5* its like 1 star relic. 20% is like TWO three star relics, one in the building, one in the merc, each contributing 10%. same with 45%."

1. **Lv 1 → 2 takes two quests' XP** (`LV1_QUESTS` 2: 60 XP, two easy quests).
2. **The opening stock has no linen;** Clothing is unmet until the company makes linen (the walkthrough counts its penalty in the early thresholds, D-1045).
3. **The common skills are Nature, Athletics and Survival;** Mining is a specific skill (the Inn's leans hire for it). The Work Yard, the Farm and the Hunter's Lodge take any merc.
4. **Gems' base value is 4 WP** (`RAW_VALUE`).
5. **The relic anchors** (`RELIC_ANCHORS`): the relics' share at Lv 11 (5%) is one 1★ relic; at Lv 16 (20%) two 3★ relics, one in the building and one in the merc's room, 10% each; at Lv 21 (45%) two relics, 22.5% each (Claude's reading: 5★). A building relic's Effectiveness by star is the smooth curve through them, every star giving something: 5 / 7 / 10 / 15 / 23% (1-5★), replacing 0.000052 × score^5.6. A room relic gives its merc +0.5 working level a star, about 10% at Lv 16 for a 3★.

## Consequences

`COMMON_SKILLS` (data/content.ts), mercs.md; `tools/balance/tunables.mjs` `LV1_QUESTS`, `RAW_VALUE`, `RELIC_ANCHORS`; the engine's `relicMod` reads `base.relicModByStar`. A room relic's 5★ gives about 12% at Lv 21 (its working levels a star are constant while base WP grows); a percentage room effect would need an engine change, flagged in E-0376.
