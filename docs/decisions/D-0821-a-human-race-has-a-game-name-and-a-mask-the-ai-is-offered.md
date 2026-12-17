---
id: D-0821
title: A human race has a game name and a mask the AI is offered
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0820 widened the four human races' looks and asked for names "that the AI can understand when we offer the choices to them"; Claude proposed one set of invented names for both the player and the AI (Northfolk and so on). The designer, 2026-11-16, verbatim:

> for example, while we put in game as "eastern human", when we offer to ai we "mask" it to "east asian"

## Decision

**Two names for each human race** (designer): the name the game shows, and a **mask**, the plain real-world phrase the AI is offered in its place wherever a race is sent to the AI (the recruit call's race word, any list of choices). The player never sees the mask; the engine maps an AI answer given in the mask back to the race. This replaces D-0820's proposal of invented names.

| Game name (shown) | Mask (offered to the AI) | Linked Style |
|---|---|---|
| Northern human | Nordic or Slavic | Rustic |
| Western human | European | Medieval |
| Eastern human | East Asian | Japanese |
| Southern human | desert, island or tribal (tanned) | Tropical |

The game names and the eastern mask are the designer's example carried across; the other three masks are Claude's, to be corrected. The southern mask names no real-world region (D-0819, D-0820) and says "tanned" so a model does not darken the skin further; if samples show a model reading it badly, the mask is what changes, not the game name.

## Consequences

- The engine holds one table per race: value, shown name, mask. The mask is used in every prompt and every offered list; the pinned prompt tests show it.
- The same device is available to any other trait whose game name a cheap model misreads; none is changed now.
- Non-human races keep one name (wolfkin, catfolk, elf, dragonkin, orc): a model understands them as they are.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
