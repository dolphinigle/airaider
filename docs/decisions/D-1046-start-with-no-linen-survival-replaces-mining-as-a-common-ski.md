---
id: D-1046
title: "Lv 2 in week 2; start with no linen and no herbs; manpower 3-8 in T1 and 8-18 in T2; tier upgrades as T1's gold sink; Survival replaces Mining as a common skill; gems' base value 4; the relic anchors (1★ at Lv 11, two 3★ at Lv 16, two at Lv 21)"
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
- "to smooth out early game, i think i also want to make herbs by default have zero stock."
- "11 merc at lv 6 is a tad too high i think, i think 8 isprobably better. so progression early is nicer, e.g., 3 -> 4 -> 5 -> 6 -> 7 -> 8" and "then from 6 -> 11 you can do 8 -> 10 -> 12 -> 14 -> 16 -> 18 (which is fine since each level is 'longer\" here)"
- "lv 2 from week 4 is too slow? lv 2 should be from week 2?"
- "i think the issue is you probably price all t1 research at the same gold cost. So a key \"barrier\" to reaching level 6 is buying the Tier upgrade (eg upgrading farm from T1 to T2 to increase the effectivenes) -- these should be the \"gold isnks\" for these."
- "410 gold is affordable each week when at level 5 trying to go level 6? reaching level 2 after one quest is fine. for surplus slice, its fine, because in practice player can alternate going to quest / goods making. do not decrease morale share i think. quests can also pay in goods yea." and "lower share is fine. so oversterch only on lv 1 is fine" and "go ahead and balance the rest of the game and tiers then."
- "the values seems fine... maybe id change gems base value to 4 (so that when mining it just produces less per tile)."
- "effectiveness has this 0.000052 number thing worries me? that seems too crazy? wdym 3* is 2* but 5* is 43%??? thats insane? and no 1*??? in level 11 relic share 5* its like 1 star relic. 20% is like TWO three star relics, one in the building, one in the merc, each contributing 10%. same with 45%."

1. **Lv 1 lasts two weeks** for the whole company (`LV1_QUESTS` 2): XP to Lv 2 = two weeks of a home worker's XP (30); a quest's XP is derived from a home worker's week (D-1048), so a quester gets there after two easy quests.
2. **The opening stock has no linen and no herbs** (`OPENING_OUT`): Clothing is unmet and Medicine undrawn until the company makes them (the walkthrough counts them in the early thresholds, D-1045).
2a. **Manpower 3 / 4 / 5 / 6 / 7 / 8 at Lv 1-6, 8 / 10 / 12 / 14 / 16 / 18 at Lv 6-11** (`MANPOWER`).
2b. **Gold always has a use.** The designer first proposed the tier upgrades as T1's gold sinks ("i think the issue is you probably price all t1 research at the same gold cost. So a key "barrier" to reaching level 6 is buying the Tier upgrade ... these should be the "gold isnks" for these."); shown that on paper T1's late gold is T2's early gold, the designer, verbatim: "w/e. the point is there MUST be something player wants to buy with gold, be it resources, upgrades, etc." The walkthrough shows the gold's use every level (purchases, the backlog, the next tier's first buys).
3. **The common skills are Nature, Athletics and Survival;** Mining is a specific skill (the Inn's leans hire for it). The Work Yard, the Farm and the Hunter's Lodge take any merc.
4. **Gems' base value is 4 WP** (`RAW_VALUE`).
5. **The relic anchors** (`RELIC_ANCHORS`): the relics' share at Lv 11 (5%) is one 1★ relic; at Lv 16 (20%) two 3★ relics, one in the building and one in the merc's room, 10% each; at Lv 21 (45%) two relics, 22.5% each (Claude's reading: 5★). A building relic's Effectiveness by star is the smooth curve through them, every star giving something: 5 / 7 / 10 / 15 / 23% (1-5★), replacing 0.000052 × score^5.6. A room relic gives its merc +0.5 working level a star, about 10% at Lv 16 for a 3★.

## Consequences

`COMMON_SKILLS` (data/content.ts), mercs.md; `tools/balance/tunables.mjs` `LV1_QUESTS`, `RAW_VALUE`, `RELIC_ANCHORS`; the engine's `relicMod` reads `base.relicModByStar`. A room relic's 5★ gives about 12% at Lv 21 (its working levels a star are constant while base WP grows); a percentage room effect would need an engine change, flagged in E-0376.
