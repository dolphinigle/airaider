---
id: D-0145
title: "Merc traits restated: kinds, race is a stat shift only, body axes and marks, ten personality pairs"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0038]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

NOW step 6b: character traits, Darkest Dungeon quirk-like (designer, 2026-10-24). Claude drafted a system; the designer cut and reshaped it over several rounds, drawing on Fort of Chains (personality as opposite pairs) and Crusader Kings III (every personality trait has an opposite).

The designer, 2026-10-24:
- "remove age band."
- "'ai never picks traits' i think eventually this will be revisited since we want the traits to make sense from when they are recruited. but for v4 good enough."
- "lets not care about acquired for now."
- "body: strong and weak (damage). tough and frail (max hp). tall and short (-speed but add damage and +speed but less damage). the others like sharp-eyed (crit), scarred (no effect)." · "just have those two marcs for now." · "for body i think we want fat/skinny" · "fat/skinny is healing taken vs speed i think"
- "race passives hould just be +1 stat -1 another stat."
- "yes each trait should have an icon. later its iamge, now emoji is fine"
- "lets do the PAIR first for personality, effect comes after." · "i like: brave/craven, calm/wrathful, humble/proud, patient/reckless, gregarious/quiet, kind/cruel, temperate/greedy, stubborn/fickle, chaste/lustful, zealous/cynical."

## Decision

**Kinds:** gender (flavor only, D-0110), race, body, personality, injuries (D-0131). No age band. No acquired traits for now.

**The engine rolls every trait in v4**; the AI writes around them. To be revisited later so traits fit how the merc was found.

**Every trait has an icon:** an emoji in v4, an image later.

**Race is its +1 / −1 stat shift only** (D-0110, D-0108, D-0109). Race carries no passive; this supersedes D-0038.

**Body: four axes**, each rolled as one end or neither. Body traits are visible.

| Axis | One end | Other end |
|---|---|---|
| Damage | Strong: increased damage | Weak: reduced damage |
| Max HP | Tough: increased max HP | Frail: reduced max HP |
| Height | Tall: increased damage, fewer speed coins | Short: more speed coins, reduced damage |
| Build | Fat: increased healing received, fewer speed coins | Skinny: more speed coins, reduced healing received |

**Marks (two for now):** Sharp-eyed (crit chance) and Scarred (no effect).

**Personality: ten opposite pairs.** A merc never holds both ends of a pair. Effects come in a later decision.
1. Brave / Craven
2. Calm / Wrathful
3. Humble / Proud
4. Patient / Reckless
5. Gregarious / Quiet
6. Kind / Cruel
7. Temperate / Greedy
8. Stubborn / Fickle
9. Chaste / Lustful
10. Zealous / Cynical

## Consequences

- D-0038 is superseded. D-0039's kinds stand (gender, race, personality, body). D-0040 and D-0068 stand.
- Still open: personality effects and sizes, body sizes and roll odds, personality count per merc (D-0036 says one or two), whether background is a trait, the description line and image line.
- design/mercs.md §Abilities "Passives are traits" and §Stars follow this record.
