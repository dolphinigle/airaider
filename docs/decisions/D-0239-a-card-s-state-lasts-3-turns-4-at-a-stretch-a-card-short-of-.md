---
id: D-0239
title: A card's state lasts 3 turns, 4 at a stretch; a card short of budget adds a second status
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The retune to the ability budget (D-0221 → D-0223) stretched some single-state cards to reach 100 points: Marked 7–9 turns, Leech 10, Steeled 5–8. The designer, 2026-10-25: "balancing pass: "mark for 7 turns" is just too much lol. i think cap at 4 turns. if you need more to get it balanced, add a second stauts, e.g., mark and vulnerable." · "3 should be "max", 4 if stretchingi t".

## Decision

- **A state on a card lasts 3 turns at most; 4 only at a stretch.**
- **A card that can't reach its budget within that adds one second status** that fits its idea (Marked with Vulnerable), sized by copies, rather than stretching the turns.

## Consequences

- design/ability-budget.md carries it; the six cards over the cap are reworked.
