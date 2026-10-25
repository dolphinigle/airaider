---
id: D-0218
title: Every skill and ability shows the attribute it flips
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Checks and attacks flip attribute + skill level (D-0069; mercs.md skill tables give each skill's attributes). The designer, playing v4 (2026-10-25): "need to be able to see what attribute a skill/ability is based on."

## Decision

- **Wherever a skill is shown** (merc and recruit sheets, skill picks, rosters, check previews, both UIs), **its attribute or attributes show with it**, e.g. "Holy (CHA) Lv 2", "Dual Wield (DEX+STR) Lv 1".
- **Wherever an ability is shown** (battle buttons and tooltips, the details panel, sheets), **the attribute it flips shows**, with the coin sum in the details (e.g. "CHA 11 + Holy 2 = 13 coins"; a two-attribute skill shows the average, rounded half up, D-0163).

## Consequences

- Display only; the rule (D-0069, D-0163) is unchanged.
