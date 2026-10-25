---
id: D-0240
title: Stress relief costs 20 points a stress in the ability budget
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0241          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The ability budget priced each point of ally stress relieved at 10 (D-0221, designer: "point of stress relieved is like 10 per point"), so Share a Flask relieved 17 stress and Calm Ally 10 at cooldown 1. The designer, 2026-10-25: "share a flask stress heal seems too strong".

## Decision

Everything in D-0221 → D-0239 stands except: **each point of stress relieved costs 20 points** in the ability budget. Stress carries between quests while HP resets after each (D-0234), and in-fight relief is meant to stay rare and weak (D-0062), so it is worth more than an HP point. The seven relief cards are halved (Share a Flask 17 → 8, Calm Ally 10 → 5, Pet Comforts Ally 12 → 6, Calming Song 6 → 3 each, Steady All Allies 2 → 1 each, Embolden and Calm All Allies 3 → 2 each, Grit Your Teeth 5 → 2).

## Consequences

- design/ability-budget.md carries the price.
