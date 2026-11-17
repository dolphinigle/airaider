---
id: D-0916
title: Making goods at home is the norm; buying them at the Market is the dear path
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

In E-0362 the default auto-player bought the salt-chain goods (bread, cheese, bath salts, dye, roast) at the Market instead of making salt. Claude asked whether the Market should stay the normal path or home production should be. The designer, 2026-11-17, verbatim:

> (2) making them should be norm. probably just increase markup for goods? eg.., urrently markup is 2x right? 3x? or make balance better?

## Decision

A competent player makes most of the goods its Morale tiers draw at home. The Market fills gaps and is the dear path. The lever is the balancer's. One option is the Market's markup on goods (`P.quest.marketMarkup`, 2x today), for example 3x, with Supply buyers' `maxMult` kept under it. Another is cheaper production tier steps or yields. The balancer judges which on the bench, by the share of Morale goods made at home.

## Consequences

- E-0363 reports goods made at home against bought, per game.
