---
id: D-1070
title: "The Apothecary: a Doctor workshop (bandages, salve, potion, poison, medicines, tea; toggles woodenware / spirits / spirit essence) split from the Alchemy Lab, the Tailor and the Kitchen; manpower +1 at Lv 16 and 21 (27, 34); the Torture Chamber's T4 toggle is Shock Collars (lightning essence)"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1063, D-1046]
superseded-by:
evidence: []
sources: []
---

## Context

The Doctor skill had no production Job: two single places (the Infirmary's Doctor, the Bathhouse's Attendant), the Forge's Provision Type and quest checks. The Alchemy Lab and the Kitchen made 11 goods each, the most of any building. On the table's producers rule (D-1069: the row's Morale goods spread over the need options, each good's work traced to its maker, over a merc's WP) the five medicine goods need 0.29 / 0.26 / 0.27 of a producer at the T2 / T3 / T4 peaks: one Doctor covers the building at every tier.

## Decision

The designer, verbatim, in order (2026-11-19):
- "can i split alchemy lab two alchemy lab and medicine lab? is that a good or bad idea?"
- "Doctor background is kinda underused right now isnt it? or is it actually enough uses?"
- "doctor can produce: bandages, potion, medicine, salve, tea. too thin or no?"
- "my question is whether according ot the balancing table we will have enough staff for it"
- "ok i think +1 manpower at 16 and 21 with this change. then propose the building as well as if there are any other stuff apothecary should produce." and "and propose its toggles"
- "yes add poison. definitely want spirits as the T3 (alcohol). (btw swap torture chamber T4 to lightning essence, basically "shock collar"). T2 should be woodenware. T4 spirit essence is good."

1. **The Apothecary** (designer): a workshop, an unlimited Job on the Doctor skill, built at T2. It makes bandages (from the Tailor), salve, potion, poison, medicines (from the Alchemy Lab) and tea (from the Kitchen), each on its old recipe and tier. Its toggles: woodenware (T2), spirits (T3), spirit essence (T4).
2. **Manpower** (designer): 27 at Lv 16 and 34 at Lv 21 (were 26, 33); the extra merc is a producer (13, 15). Lv 11 stays 18 (the Apothecary needs 0.29 of a producer there, inside the row's 10).
3. **The Torture Chamber's T4 toggle** (designer): lightning essence, Shock Collars, for Binding Rites (spirit essence). Amends D-1063.
4. **Claude's choices** (for the designer to review in play): the names (the Apothecary and its Job, Wooden Mortars, Tinctures, Blessed Remedies, Shock Collars; the building's steps and events); bandages its starting good (only T1 inputs, so it makes something the moment it stands); its research node under the Tailor (the tree's rule: a building follows the one that makes its first input; linen); its tile pictures are the ones drawn where its goods were made; the Alchemy Lab's first step renamed Still Room (it was "Apothecary").

## Consequences

- The Alchemy Lab keeps oil, soap, spirits, dye, fragrance, liqueur and ink (7); the Tailor 9, the Kitchen 10.
- Re-derived and applied (balance-numbers.md): Lv 16's Morale share 69% → 71%, Lv 21 at week 672 (was 663), rooms and cells 4 / 8 / 18 / 27 / 34, Morale and Terror to reach rise from Lv 13; `--check` clean, WP golden regenerated, 974 tests pass.
- Sources: docs/production-chains.html, docs/research-mock.html (ported), names.ts, look.ts (TILE_FROM), events/data.ts, building-subjects.json, base.md.
