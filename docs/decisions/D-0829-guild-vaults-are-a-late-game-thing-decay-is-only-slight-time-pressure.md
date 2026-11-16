---
id: D-0829
title: Guild Vaults are a late-game thing; decay is only slight time pressure
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0352, E-0353]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Fable review (E-0352) found the Guild Vaults cannot be a chase on what a level saves, and the late bench (E-0353) found no Vault level was ever bought. The designer was asked: make the Vaults a cheap perk, or make late decay bite so the Vaults matter. The designer, 2026-11-16, verbatim:

> guild vaults: its really is a late game thing. decay shouldnt matter for most part, just tehre to add slight time pressure.

## Decision

- The Guild Vaults stay as they are: a late-game node (the Market's tier 4, D-0796), with their Prestige cost and rising price. They are not made cheap.
- Decay is not tuned up to make the Vaults matter. Decay is there to add slight time pressure and should not matter for the most part.

## Consequences

- The balancer does not treat "no Vault bought by week 240" as a line to fix, and does not raise decay. It may still report what a Vault level is worth late.
- Late gold sitting idle (E-0353) is a question about gold sinks, not about decay.
