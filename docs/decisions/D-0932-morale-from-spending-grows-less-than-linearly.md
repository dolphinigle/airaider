---
id: D-0932
title: Morale from spending grows less than linearly; each step up buys less Morale per WP
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0936   # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0929 and D-0931 let each good's spending be raised a step at a time on the Needs screen. The designer, 2026-11-17, verbatim, right after:

> so morale gains should not grow linearly

## Decision

1. Raising a good's spending gives diminishing Morale. Each step up costs more WP (the next tier's X) and buys less Morale per WP than the step below it.
2. The same holds across items and tiers: Morale gets progressively more expensive. This is the "higher Morale progressively more expensive" asked for earlier (D-0806, D-0830's context).
3. The shape of the curve is the balancer's. It is set on paper against the spine (balance.md section 5), with D-0929's rule kept: at max spending, every good of a need gives roughly equal Morale.

## Consequences

- The balancer shows Morale per WP by step in its paper table.
