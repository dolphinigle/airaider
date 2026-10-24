---
id: D-0142
title: "Material trait names, and the AI picks a material's traits from a dealt menu"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]
sources: [archive/v3/GENERATION_FLOW.md W13]   # v3 relic traits sturdy, heavy, light
---

## Context

D-0138 grouped the mods into 21 concepts; a material's traits are concepts. The designer asked how traits get onto a material: "it should be the same as how AI handles merc" (D-0114: the engine deals, the AI picks). So the names are what a cheap model reads to match a ticket line, and each must describe an object. Claude proposed names; the designer changed nine.

## Decision

**How a material gets its traits** (the merc way, D-0114)
1. On the quest, the ticket line says where and how the squad got it (D-0132).
2. At the pull, the engine rolls the star and level and deals about 4 random concepts (Claude, working); the AI picks the 1–2 that fit the line and names the material.
3. At the forge, the engine rolls the mods; the traits raise their mods' odds (D-0139).

Free AI picks collapse onto a few favorites (E-0013 B); the dealt menu keeps variety with the engine. The Mine's and merchant's materials get the same pull with a plain source line.

**The trait names** (designer)

| Concept | Trait |
|---|---|
| STR | Heavy |
| DEX | Light |
| INT | Arcane |
| CHA | Ornate |
| CON | Sturdy |
| LUK | Lucky |
| Physical | Sharp |
| Fire | Fiery |
| Lightning | Shocking |
| Frost | Frozen |
| Chaos | Tainted |
| Damage | Solid |
| Coin | Masterwork |
| Healing | Healing |
| Shield | Protective |
| Stress | Serene |
| Non-combat | Soft |
| Tempo | Flexible |
| Dodge | Translucent |
| Defense | Hardened |
| Debuff | Warded |

A kit shows the traits of the material it was forged from ("Knucklebone Harness · Heavy · Sturdy"). Mods have no names of their own; the effect line is the name.

## Consequences

- design/equipment.md shows the trait names.
- If v4's switch (AI-picked vs engine-picked recruit skills, NOW step 7) favors engine picks, materials follow the same way.
