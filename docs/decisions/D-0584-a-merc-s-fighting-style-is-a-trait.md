---
id: D-0584
title: A merc's fighting style is a trait
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A merc's fighting style (Polearm, Bow, Fire, Holy and the rest: D-0576, D-0580) was a field on its combat skill, with the exact weapon the AI names beside it: flavour and the art key, shown as text on the class line. The designer asked how styles were stored, then ruled, 2026-11-13, verbatim:

> how are the styles put btw? as traits?

> styles should be a trait. each merc can only have one of these combat skills right?

Yes: a merc holds 0 or 1 combat skill (D-0556), so it has at most one style.

## Decision

**A merc's fighting style is a trait** (designer). mercs.md already says everything about a merc that is not a skill or an attribute is a trait.

The details are Claude's reading (build):

- A new trait kind `style`. Its name is the style ("Polearm"); its skin is the exact weapon or school the AI names ("halberd"), as a background's skin. A merc with no combat skill has no style trait.
- Dealt and picked as before: the engine deals styles from the class's list (race rules, D-0580), its pick stands until the fight call lands, the AI's pick then replaces the trait.
- The fields `style` and `weapon` leave the combat skill. The art key, the fight call, the cards and the prompts read the trait.
- Shown with the merc's other traits in both UIs, and still on the class line where the fight is described.
- **No rule of its own yet.** The class passive by place in the squad (D-0583) stays on the class. Open with the designer: whether each style trait gets its own mild effect, as other traits have; that would be a drafted table first.

## Consequences

- Anything that reads a merc's traits as a set now sees the style (prompts, the Morale list's trait rows, a captive buyer's trait ask): the builder lists each reader and what it does with a style trait.
- `v5/src/engine/types/roster.ts`, `roster/index.ts`, `text/ai.ts`, `fight/index.ts`, both UIs' merc card; `docs/design/mercs.md` and `combat.md`.
- The golden changes if any trait reader draws from the rng.
