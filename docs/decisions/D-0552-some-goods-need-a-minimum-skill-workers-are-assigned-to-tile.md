---
id: D-0552
title: Some goods need a minimum skill; workers are assigned to tiles automatically by a greedy plan
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, verbatim (2026-11-13, while the D-0549 tiles builder ran):

> add minimum skill requirement for some goods. assigning worker to fields should be automatic and should be smart (using greedy algorithm for example).

> the actual skill requirement number should be balancer job

D-0549 pools the workers' Base WP and fills tiles in grid order. A skill gate means a given worker's WP can only go to the tiles they qualify for, so the plan must assign workers to tiles.

## Decision

Pending: Fable decides the rule shape (core-design tenet). The numbers are the balancer's (`params.ts`).

## Consequences

What changes because of it: what becomes easier or harder, which design/ pages it touches, what it rules out.

## Options considered

Optional. The alternatives, and why they lost.
