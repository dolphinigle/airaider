---
id: D-0633
title: Spirit is a proper sixth damage type; there is no untyped damage
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0561 item 5: Melee, Ranged and no-skill hits are Physical; a Magic merc's type is one of Fire, Frost, Lightning, Chaos (shown as Dark); a Spirit hit has no type (never weak, resisted or immune), and the game printed "no type" where an attack's type is shown. D-0561 had rejected "Spirit's hit as a new damage type with its own family rows". Since D-0631, unskilled mercs with a charisma skill fight as Spirit, so the label shows more. The designer, 2026-11-15, verbatim:

> theres a "no type" damage type????

> no damage type should just be the 5: physical, frost, lightning, fire, and dark. if you want you can add a 6 one: spirit. so physical, spirit, forst, lightning, fire, and dark.

> but is hould be a proper damage type.

## Decision

(designer) **There is no "no type". The damage types are Physical, Spirit, Frost, Lightning, Fire and Dark, and Spirit is a proper damage type.** (Replaces D-0561 item 5's "a Spirit hit has no type".)

Claude's build, the designer may overrule:

- `Spirit` joins the engine's damage types: a Spirit-class hit is of type Spirit; it has its name and icon wherever a type is shown (the attack card, tips, quest posters, the text UI); "no type" is deleted.
- **Weak and resist:** a type like the others. An Unknown-family quest's dealt weak / resist pair may be Spirit. The five fixed families keep their one weak and one resist each (Undead: Fire / Frost; Eldritch: Physical / Dark; Construct: Lightning / Physical; Beast: Frost / Lightning; Humanoid: Dark / Fire), so against them Spirit is neither. (Open for the designer: a fixed family weak to Spirit and one that resists it, e.g. Undead weak and Construct resisting; the table holds one of each a family today.)
- **Conversions:** the "to <type>" mod may be "to Spirit" where conversions are dealt (Melee, Ranged), as for the other types; a Spirit merc's own hit is already Spirit.
- A foe's attack stays untyped inside the engine (it is never shown as a type and nothing resists it); that is not a damage type the player reads.
- Check: suite, the golden re-based (the type list feeds two deals), typecheck. No bench (Spirit hits are a small share of damage); it rides on the balance check owed for D-0631.

## Consequences

- Six types everywhere the player reads one.
- Quest boards and mod deals change with the longer list: new game advised.
