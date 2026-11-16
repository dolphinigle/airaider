---
id: D-0843
title: A thrall counts half a merc of manpower: one Thrall master and four thralls take three mercs' worth
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0841]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0841 recorded the anchor "1 handler and 4 thrall is like 4 mercs", which the thrall's 0.75 already gave. Told so, the designer corrected the anchor, 2026-11-16, verbatim:

> thrall multiplier: wait im wrong. 1 merc + 4 thrall should be equal to 3 merc worth of manwpower. Reason: the merc is "tied" there and cannot be moved so its not counted

## Decision

- **The anchor (designer):** one Thrall master with his four thralls takes the manpower of three mercs. The master is tied to the Torture Chamber and cannot be moved, so the group is priced as if he were not counted; thralls cannot go on quests, so they are cheaper than mercs (D-0841's first quote).
- **The number (Claude's arithmetic):** 1 + 4 x share = 3, so `P.base.thrallHousing` 0.75 → **0.5**. The master still counts 1 like any merc; nothing new is added to the rule. `P.captives.thrallsPerMaster` stays 4.

This replaces D-0816 point 3's 0.75 and its "keeping the sum at about 1".

## Consequences

- Built with the soft cap (branch `code/manpower-soft-cap`); the golden moves (the auto-player keeps more thralls under the same limit).
- The balancer may move the share and the thralls a master handles together, keeping the anchor: a master and the thralls he handles = one merc fewer than the thralls.
