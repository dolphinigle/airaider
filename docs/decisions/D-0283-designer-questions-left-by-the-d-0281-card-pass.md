---
id: D-0283
title: Designer questions left by the D-0281 card pass
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Building D-0281 left a few cases where its rules clash with older rulings, or where an ask could be read two ways. The build keeps the old behaviour (or the reading noted) until the designer rules.

## Decision

The designer, 2026-10-26: "1. eh just make it 1 turn without damage penalty. 2) just reduce the 80%. 3) sure 100%. 4) up to u."
1. **The Marking mod gives Marked for 1 turn, free** (no damage paid back).
2. **Exploiting keeps a small bonus** (+15% against a foe with any status): the one exception to D-0281's +80%, since "any status" is on almost every foe.
3. **Ice Bolt stays at 100%.**
4. **Pounce keeps no Marked bonus** (Claude's call, given to Claude): Rake the Marked Prey carries it, so Pounce stays a two-part card.

## Consequences

Each answer is a small data change (abilityMods.ts or baseline.ts) plus a re-score.
