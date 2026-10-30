---
id: D-0296
title: v5 battle skills: v4's weapons and magic as archetypes, a damage type and shapes
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/mercs.md (battle skills and damage types)]
---

## Context

D-0294 ruled that a battle skill starts as an archetype: its damage type and the shapes its abilities take (Two-handed: always Physical, area or a slow hit). The answer shapes are Area, Focus, Fast hits, Slow hit, Sure hit and Wound (D-0294, D-0295); defense is Power, not an answer (D-0294). Claude mapped v4's 31 battle skills onto them. The designer's ruling, 2026-10-30:

"polearm: area. weapon and shield: defensive (eg -x% damage taken to self or -x% damage dealt debuff on enemy on their next hit). dual wield: fast hits, wound. single weapon: sure hit, dodge. unarmed: fast hits, dodge. shooting: sure hit, focus. throwing: fast hits, debuffs. fire: fire damage. Frost magic: ice damage. Lightning: Lightning damage (the magic ones should have varied skills). Holy magic: physical damage (remove holy dmage), buffs. Dark magic: chaos damage. animal companion is good, like before its a bag of mixed stuffs depending what pet the ai assigns. remove berserk, executioner, stealth, alchemy, beast blood, ancient blood for now, we can add them later if we need."

## Decision

**Weapons** (Physical):

| Skill | Archetype |
|---|---|
| Two-handed | area or slow hit |
| Polearm | area |
| Weapon and Shield | defensive: less damage taken by the merc, or a debuff so the foe's next hit deals less |
| Dual Wield | fast hits, wound |
| Single Weapon | sure hit, dodge |
| Unarmed | fast hits, dodge |
| Shooting | sure hit, focus |
| Throwing | fast hits, debuffs |

**Magic:**

| Skill | Archetype |
|---|---|
| Fire Magic | Fire damage |
| Frost Magic | Frost (ice) damage |
| Lightning Magic | Lightning damage |
| Holy Magic | Physical damage, buffs |
| Dark Magic | Chaos damage |

- **A magic skill is its damage type, and its abilities vary in shape** ("the magic ones should have varied skills").
- **Animal Companion stays**, as in v4: a mixed bag that depends on the pet the AI assigns.
- **Removed for now:** Berserk, Executioner, Stealth, Alchemy, Beast Blood and Ancient Blood. They can come back if needed.
- **Damage types: Physical, Fire, Frost, Lightning, Chaos**, v4's five. There is no Holy damage, and Dark Magic deals Chaos. This replaces Claude's draft in D-0293.

Claude's notes, for the designer's ruling:
- **Dodge, defensive and buffs are Power** (D-0294), so Single Weapon, Unarmed, Weapon and Shield and Holy Magic carry fewer answers. Unarmed answers only through fast hits; Weapon and Shield answers nothing, so it is the tank who adds Power to whichever squad needs it most.
- **Debuffs** (Throwing) and **buffs** (Holy Magic) need their own short list, like the mod list.
- **Not yet ruled:** Doctor and Defender (Claude proposed keeping them as support skills that add only Power); and Survivor, Precision, Warfare, Leadership, Performance, Dirty Fighting, Retaliation, Concentration and Carousing (Claude proposed cutting them into traits).

## Consequences

- Five damage types make 15 type battle mods (Weak, Resistant and Immune to each, D-0295), and 4 conversion targets for each ability (D-0294).
- Open: each skill's 3–4 abilities; the magic skills' shapes; the buff and debuff list; the support skills and the cut ones.
