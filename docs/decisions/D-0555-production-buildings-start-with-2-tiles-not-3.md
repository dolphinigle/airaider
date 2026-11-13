---
id: D-0555
title: Production buildings start with 2 tiles, not 3
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0201]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0549 gave every gatherer and workshop 3 tiles when built (`P.base.tile.start`, a placeholder). The designer, 2026-11-13, on the production tiles playtest build: "feedbackf or tiles: should start with only 2 unlocked i think, three is weird"

## Decision

Every gatherer and workshop starts with **2 tiles** when built (`P.base.tile.start: 2`); the third and later tiles are bought with gold on the card at D-0554's prices. The first bought tile is now tile 3.

## Consequences

- One number in `params.ts`; tests that needed a third tile build it explicitly.
- The opening buys its third tile earlier: a T1 tile is 25 g, about 0.27 weeks of the weeks 1-10 income (94 g a week), inside D-0554's band, so the price stays. Measured with D-0554 in E-0201's one quick bench.
- design/base.md "Production" and design/balance.md "Production tiles" say 2.
