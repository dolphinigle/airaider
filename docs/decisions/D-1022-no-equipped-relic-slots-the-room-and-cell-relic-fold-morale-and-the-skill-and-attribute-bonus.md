---
id: D-1022
title: No equipped relic slots; the room and cell relic fold both bonuses, Morale (Terror) and the skill and attribute bonus
status: accepted
date: 2026-11-18
decided-by: designer
supersedes: [D-1021]
amends: [D-0427, D-0428, D-0431, D-0457, D-0799]
superseded-by:
evidence: []
sources: []
---

## Context

During the Effectiveness design (balance.md section 3 step 3), the designer counted the relic slots, then added a thrall equipped slot and removed the equipped relic's cap (D-1021). Moments later they took the slot back out. The slot kinds before this: building, merc room (Morale), thrall cell (Terror), merc equipped (skill and attribute).

## Decision

The designer, verbatim, in order:
- "having each merc equip two relics is too much actually"
- "i think you should remove the merc equip / thrall equip relics."
- "and CONVERT the room relic, from previously granteing morale/terror, to now granting the attribute/skill bonus"
- "and ALSO give morale"
- "so basically fold them together"
- Earlier, kept: "remove the cap on merc equip relic, that makes no sense?"; "so this effectivenss from relic comes from two places: building relic and merc equip relic."

1. **No equipped relic slot**, for a merc or a thrall. A unit has one relic: its room's, or its cell's for a thrall.
2. **The room relic (a thrall's cell relic) folds both bonuses together.** It keeps its Morale (a cell's Terror), slot score ÷ 3 as today, and also gives the old equipped bonus. A Skill quality raises that skill's working level by +0.4 a star, on a skill the unit holds. An Attribute quality raises that attribute by +0.5 a star. Both are kept in tenths, with no cap, as D-1021 ruled for the equipped relic.
3. **The slots keep their Types and wants.** A room asks Furniture, Decor, Literature, Baubles or Provision, and a cell asks Restraint, Furniture or Decor. Its Style and its one random want are as before, and they open as before, with the housing upgrade. A matched slot score still raises the bonus (Claude's reading, KISS).
4. **The relic's Effectiveness** has two sources: the building's relic, and the worker's room or cell relic through its Job skill. This carries the designer's "building relic and merc equip relic" over to the slot that now holds the bonus (Claude's reading).
5. **The Prestige ladder's first relic prize** opens no slot. It still pays a relic, dealt a Type some room or cell asks for (Claude's reading; the D-0799 slot opening goes).

## Consequences

- forge.md (rule 10 and the Open notes), mercs.md (slots, rules 11 and 15-16), base.md (slots), prestige.md (the first prize; the Armory now reads the average Craftsmanship of the mercs' room relics), and ui-ai.md (barks) are rewritten to this.
- Morale and Terror keep the room and cell relic as a source, unchanged.
- Engine and both UIs, a builder change outside the balance pass:
  - drop the equip slot kind (`P.slots.askTypes.equip` and the merc's equipped relic);
  - move the skill and attribute effect onto the room and cell slots;
  - drop `skillCapTenths` and `attrCapTenths` (`roomRelicPerPoint` stays);
  - drop the locked-slot line on the merc card.
- D-1021 (the thrall's equipped slot) is superseded. Its no-cap ruling is carried here.
