---
id: D-0602
title: A ticket for sale in the Market shows its level on the card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A ticket for sale in the Market (a recruit, captive or Material Unknown) shows its kind icon, its star and its lean chips; its level is only in the hover tip. The designer, 2026-11-14, playtest feedback, verbatim:

> the "recruit ticket for sale" in market should indicate the level without needing to hover

## Decision

(designer) **A recruit ticket for sale in the Market shows its level without a hover.**

Claude's build: the face-down ticket card carries a small "Lv N" under its star, wherever the Market draws one (the stall, the bag's Unknowns), for every ticket kind since each has a level. The tip keeps it.

## Consequences

- UI-only: typecheck, no golden, no bench.
