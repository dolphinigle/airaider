---
id: D-0961
title: Items that raise a merc are always risk-free, the 4★ raise included; the gambling items are their own kinds; limited supply is the only limit
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0960 made the cheap currencies risk-free and put the powerful, gambling ones on tickets (maybe relics). That left the insanely rare "raise a skill to 4★" item (D-0950 budgets about two a run on workers the player owns; D-0953 goal 4 grows the mercs the player chooses) with nowhere to go but a ticket. I proposed:

- Split by what an item does, not by how strong it is.
- **Items that raise a merc are always risk-free**, from the common 2★ raise to the insanely rare 4★ raise, which is the chase's payoff: the favourite the player chose becomes 4★. Goal 3 holds by rarity, not by risk.
- **The gambling items are their own kinds**, used on tickets (maybe relics), for example "this recruit ticket rolls again, maybe a star higher, maybe lower" or "add a skill lean to the ticket at a random strength".
- **Limited supply is the only limit** for goal 4 (as in Fire Emblem Heroes): no cap on how many items one merc takes; rarity limits it.

The designer, 2026-11-17, verbatim:

> conceptually i think good. pls record.

## Decision

1. **Items that raise a merc are always risk-free**, at every rarity, the 4★ raise included.
2. **The gambling items are their own kinds**, used on tickets before their reveal (and maybe relics, D-0960).
3. **Limited supply is the only limit** on growing mercs: no per-merc cap on items; their rarity does the limiting.

## Consequences

- [docs/design/currency.md](../design/currency.md) gains these as rules.
- Next: the item classes, listed against Path of Exile's currency.
