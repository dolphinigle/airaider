---
id: D-0987
title: Medium and hard quests sent with no items both win about 10%, the wins that come from a squad that happens to match the quest's mods
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0986]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0986 set the empty-pack targets (a squad sent with no battle items) at about 10% for the medium quest and about 0% for the hard one (Quest Rework artifact, https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB). The designer, 2026-11-18, verbatim:

> actually both 10% are fine, its when the merc stats happens to completely match the quest mods

## Decision

1. **A medium or a hard quest sent with no items wins about 10%.**
2. **That 10% is the case of a squad whose mercs happen to match the quest's mods completely;** a squad that doesn't match loses empty-handed.

## Consequences

- Supersedes D-0986 (hard empty about 0%).
- Claude's reading for the balancer: the 10% is a mean over squads; the matched squads carry it, the rest sit near 0%.
