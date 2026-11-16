---
id: D-0841
title: One Thrall master and four thralls count as four mercs of manpower; the thrall's 0.75 already gives that
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0843     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0816 set a thrall at 0.75 of a merc against the manpower limit and one Thrall master per four thralls. The designer, 2026-11-16, verbatim, in two messages:

> reduce the multiplier for thrall a bit -- thralsl cannot go on quests so they should be slightly "cheaper" than mercs.

> i think previously 1 handler and 4 thrall is the same with 5 mercs. make it so 1 handler and 4 thrall is like 4 mercs

## Decision

- **The anchor (designer):** one Thrall master with four thralls takes the manpower of four mercs. Thralls cannot go on quests, so they are slightly cheaper than mercs.
- **The number (Claude's arithmetic):** the build already stands there. The master is a merc (1) and four thralls at `P.base.thrallHousing` 0.75 take 3: 4 in all, for five heads. It was never 5. The number stays at 0.75.

## Consequences

- No code change. The balancer may move the thrall's share and the thralls a master handles, keeping the anchor (master + his thralls = that many mercs).
- Put back to the designer: if the thrall should be cheaper than this (0.6 would make a master and four thralls 3.4), that is one number.
