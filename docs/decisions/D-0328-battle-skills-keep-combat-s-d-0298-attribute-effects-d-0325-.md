---
id: D-0328
title: Battle skills keep combat's D-0298 attribute effects; D-0325's universal attribute scale stays off battle
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0325 made the attribute bonus universal: a skill's effective level = skill × (1 + 0.10 × (attribute − 10)) for home work and checks. Claude's reading there left battle skills on D-0298's combat effects (STR damage, DEX attack speed, CON HP). The round-6 audit raised the gap, and the designer asked: "if same rule wont it make STR etc overloaded since battle skills are mostly that?" Claude agreed and offered two options: keep D-0298's combat effects (Claude's pick), or add a small 3%-a-point battle scale (STR 15 = +15% damage).

## Decision

**Battle skills keep D-0298's combat attribute effects; D-0325's skill scale does not apply to them.** The designer, 2026-11-02: "i agree with your pick on battle attributes."

## Consequences

- No code change: v5 already works this way (combat.md, mercs.md).
- STR, DEX and CON are not doubled up in battle, so no one attribute is overloaded.
## Options considered

- A 3%-a-point battle scale on top of D-0298 (STR 15 = +15% damage): it doubles the battle attributes, which is the designer's worry.
