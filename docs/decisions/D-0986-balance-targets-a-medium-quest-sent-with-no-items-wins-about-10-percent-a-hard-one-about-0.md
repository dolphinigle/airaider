---
id: D-0986
title: "Balance targets: a medium quest sent with no items wins about 10%, a hard one about 0%"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0987          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Quest Rework artifact (https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB) proposed balance targets by difficulty for a squad sent with no battle items (empty): easy about 95%, medium about 35%, hard about 10%, nightmare about 0% (D-0977: medium 1, hard 2, nightmare 3 right items; D-0984: easy won carrying nothing). The designer, 2026-11-18, verbatim:

> medium empty should be 10%, hard empty 0%.

## Decision

1. **A medium quest sent with no items wins about 10%.**
2. **A hard quest sent with no items wins about 0%.**

## Consequences

- The balancer budgets the medium and hard quests' foes on these targets, with the right items still carrying a sensible squad through (D-0977).
- The other targets in the artifact (wrong items, right items, a matched squad) stay Claude's proposal.
