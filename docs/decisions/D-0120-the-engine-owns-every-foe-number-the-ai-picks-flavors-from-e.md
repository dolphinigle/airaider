---
id: D-0120
title: The engine owns every foe number; the AI picks flavors from equal-price menus and names the foe
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-23: "for ai composed foes can you make the engine picks the threat budget, the ai just picks the flavors (eg fire xxx, the "numbers" are not left to the ai, engine decides it?)"

Two writer labs used Sonnet as a stand-in for the cheap game model, with one blind Opus judge:
- **Round 2** (`exp/r5-skin.md`): when the AI composed foes freely from parts, they read best. But it broke the threat budget by up to 1.6×, piled on raw power and converged on one template.
- **Round 3** (`exp/q4-skin.md`): the engine fixed the pack and offered each ability slot a menu of 3 equal-price flavors:
  - 80 of 80 picks were legal, and the AI never set a number;
  - threat stayed within 0.3 HP points of the plain kit;
  - name lies dropped from 4 to 1;
  - every bullshit flag traced to the engine's pack composition, none to a writer choice.

This matches findings.md (E-0003): fixed skills with an AI skin work; AI-made mechanics don't.

## Decision

**The engine owns:**
- the threat budget and the fight type;
- the family, or its price;
- the body count, roles, stars, mods and slots;
- each design's kit and every number;
- the flavor prices;
- what each menu offers.

**The AI picks:**
- one flavor per ability slot, from an engine-dealt menu of options at equal price (a damage type and its matching status rider: Fire with Burn, Poison, Bleed);
- names and looks for the group, the foes and their abilities, in the premise's voice.

**Rules that keep the menus honest:**
- **When the premise names an element, every damage slot's menu offers it**, so the AI never has to name a "Cinder Wolf" with no fire.
- A name uses a damage-type, status or area word only when the ability has that effect.
- Flavors are re-priced from measured threat: debuff riders priced lower, damage-over-time riders priced by how lethal they are, not by HP alone.

## Consequences

- Prompts stay short for cheap models: a dealt menu plus a naming rule (CLAUDE.md, prompts for cheap models).
- A fixed core design (D-0119) carries its flavor per quest. A "Cutthroat" stays the same Cutthroat, with a Fire option where the premise has fire.
- The AI picks flavors from strong premise cues only (10 of 59 slots changed), so variety across quests comes from the dealt inputs (family, premise, roster), not from the writer.
