---
id: D-1249
title: Nature is a CON skill
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-09
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0298, D-0325, D-0334]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0298 paired Nature with INT (the designer, 2026-10-30: "Nature is INT"), and D-0325 and D-0334 restated the pairs. Nature is the Farm's skill (the vegetables, grain and the other crops), and in play it reads as field work, not learning. The designer asked for the attribute-to-skill table, then ruled (D-1103 point 1304).

## Decision

The designer, verbatim: "move Nature to CON since its essentially farming." and "this is a major change so make sure all releevant docs are updated".

- `SKILL_ATTR.Nature` is **CON** (was INT). Through D-0325's rule a Nature level works at × (1 + 0.05 × (CON − 10)).
- INT's own small effect (D-0334: +1% a point on every non-battle skill) still reaches Nature, as it reaches every work skill.
- The table now: STR Melee, Mining, Intimidation, Smithing; DEX Ranged, Crafting, Tailoring, Survival, Roguery; INT Magic, Lore, Doctor, Alchemy; CHA Spirit, Artistry, Negotiation, Leadership, Animal Handling; CON Athletics, Cooking, Nature (and HP).

## Consequences

- CON goes from two work skills to three, INT from five skills to four. The three common skills every merc holds (D-1046) are now Nature and Athletics on CON and Survival on DEX, so CON weighs more for any merc in the early producers (the Farm, the Work Yard).
- A merc with no combat skill whose best skill is Nature improvises from CON's class, Melee (was INT's, Magic; mercs.md "No combat skill").
- Balance: nothing on paper moves; the tables price a skill at attribute 10. In play a high-CON race farms a little better and a high-INT one (elves) a little worse than before.
- The UIs read `SKILL_ATTR` (a skill's attribute chip, its tip, the attribute's skill list), so they follow with no change. Pages touched: design/mercs.md (the skill lists), ui-mock.html's skill table. D-0298, D-0325 and D-0334 keep their text; this record amends them.
