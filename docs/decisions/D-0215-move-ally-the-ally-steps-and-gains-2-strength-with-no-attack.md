---
id: D-0215
title: "Move Ally: the ally steps and gains 2 Strength, with no attack rider"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Warfare's Move Ally (E-0007 baseline, translated by E-0017) moved an ally 1 rank either way, gave it 1 Strength forward or 2 Block back, and, as a support card, also made the merc's own best attack at 0.7 power (the support rider, D-0121 → D-0173). The designer, playing v4 (2026-10-25): "move ally is too overloaded. remove the auto attack, just give 2 strength token or something instead."

## Decision

- **Move Ally: the ally steps 1 rank, forward or back (the player picks), and gains 2 💪 Strength.** It carries **no support rider** (no attack); the forward/back token split is gone.
- The support rider rule stands for every other support card.

Working (Claude): "or something" leaves the token open; 2 Strength on the moved ally, as named. Order Fall Back and Order Flank (Warfare's other ally movers) keep their rider until the designer says otherwise.

## Consequences

- An exception to the support rider (D-0121 → D-0173), marked on the card's data.
