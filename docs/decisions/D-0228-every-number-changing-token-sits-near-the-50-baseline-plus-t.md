---
id: D-0228
title: Every number-changing token sits near the 50% baseline; plus tiers 1.5x
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0229          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0226 brought Keen to +50% crit chance so tokens sit near the same % value. The designer, 2026-10-25: "check all other undervalued tokens too and fix them to match the baseline 50%" · "except haste slow... those probably cant".

## Decision

Everything in D-0226 stands, plus:
- **Every token that changes a number sits near 50% in value**, a plus tier 1.5× (except Keen+, a sure crit):
  - Blessed: +25 points heads chance (about +50% heads), Blessed+ +37 (was +15 / +25);
  - Cursed: −25 points heads chance, Cursed+ −37; a Cursed foe misses 50% of its attacks, Cursed+ 75% (was 15% / 25%);
  - type Vulnerabilities and Festering keep −50%; their plus tier is −75% (was −100%), like every plus tier.
- Strength, Weak, Block, Vulnerable, Dodge, Grievous, Empowered and Keen were already at 50%.
- **Haste and Slow stay as they are**: they change order, not a number.

Working (Claude): the budget prices Blessed and Cursed at 60 like the other baseline tokens; a type Vulnerability (one damage type) and Grievous (healing only) 45, Festering (DoT only) 40.

## Consequences

- design/statuses.md and design/ability-budget.md carry it. Cards giving these tokens are rescored.
