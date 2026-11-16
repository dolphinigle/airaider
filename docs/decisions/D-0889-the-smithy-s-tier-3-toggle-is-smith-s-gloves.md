---
id: D-0889
title: The Smithy's tier-3 toggle is Smith's Gloves (gloves), replacing Coal Fire (coal)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0888 added gloves (leather + wool, the Tailor, tier 3). Asked for another building to use them, Claude picked the Smithy's tier 3. The designer, 2026-11-17, verbatim:

> smithy is good. so replace coal right

## Decision

The Smithy's tier-3 toggle (a good drawn weekly for more output) is **Smith's Gloves** (gloves), replacing **Coal Fire** (coal). Its tier-4 toggles (Whetstones, stone; Fire Forge, fire essence) stay.

## Consequences

- Coal keeps the Hygiene need's very hot bath, the Alchemy Lab's Coal Burner and the iron, steel, glassware and ink recipes.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
