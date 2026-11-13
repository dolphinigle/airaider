---
id: D-0562
title: A Magic merc's damage element is picked by the AI from an engine deal, not rolled
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0556 item 14 proposed that the engine rolls a Magic merc's damage type; the designer had not answered it, so D-0561 item 5 built it as a roll. Told so, the designer answered (2026-11-13, verbatim):

> for most attacks just make it so you ASK the ai to pick the damage element or something.

## Decision

**The AI picks the damage element; the engine does not roll it.** This replaces D-0556 item 14 and the roll in D-0561 item 5.

How it is built (Claude's reading of "or something"; details are Claude's):

1. **Magic.** When a Magic merc is rolled the engine deals two of the four elements (Fire, Frost, Lightning, Dark). The style deal is those two elements' own styles plus one of Elemental, Blood, Ancient blood, Unorthodox. The fight call asks for the style and for the element (one of the two dealt). A style that is an element sets the element; with another style the AI's element stands. With the AI off the engine takes the first element dealt. The element is kept for life and shown as a chip.
2. **Melee and Ranged** stay Physical unless the AI takes a conversion mod from the mod offer, which is already the AI picking the element.
3. **Spirit** hits keep no type, and a merc with no combat skill hits Physical (D-0561 item 5).

The deal of two keeps the roster's elements spread (a cheap model given all four picks the same one for everyone).

## Consequences

- The recruit roll and the fight call change; the golden test is regenerated.
- If the designer meant every class's attack (Melee and Ranged asked for an element outright), the conversion mod would go and the same field would be asked of them: a small follow-up.

## Options considered

- **All four elements offered:** the cheap model's favourite would fill the roster. Lost to a deal of two.
- **An element field for Melee and Ranged too:** the conversion mod already does it, and Physical should stay the common type for weapons.
