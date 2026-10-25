---
id: D-0223
title: Ability budget: area totals 130, 160 and 190%
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0222]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0221 set an area card's total at 120 / 150 / 180% for 2 / 3 / 4 targets (designer). The designer, 2026-10-25: "hitting two targets should be 130. three 160. four 190."

## Decision

Everything in D-0222 stands except: **an area card spreads 130% over 2 targets, 160% over 3, 190% over 4** (65%, 53%, 48% each).

## Consequences

- design/ability-budget.md and the engine table (`VALUE.areaTotal`) carry it.
