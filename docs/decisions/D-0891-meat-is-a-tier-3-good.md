---
id: D-0891
title: Meat is a tier-3 good; it moves to the Food need's tier 3
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Meat was a tier-2 good (the Pasture, fed vegetables or grain; the Hunter's Lodge), a Food need row at tier 2. The designer, 2026-11-17, verbatim:

> upgrade meat to T3 i think, then move it to T3 in food too.

## Decision

1. **Meat is tier 3.** Its yield upgrade opens at tier 3 at both the Pasture and the Hunter's Lodge.
2. **The Food need:** tier 2 is fish, fruit and mushrooms; tier 3 is meat, meal, bread and cheese.
3. **The thralls' Discipline** (Claude's, to keep the rule that a tier's rows use goods of that tier or lower): its meat row moves from tier 2 to tier 3. Tier 2 is rope, leather and stone; tier 3 is meat, iron tools, practice weapons and cages.

## Consequences

- The meal (tier 3) still takes meat; the Zoo's Feeding (tier 3) and beasts (tier 4) are unchanged.
- A company eats no meat until tier 3; early food is vegetables, then fish, fruit and mushrooms.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
