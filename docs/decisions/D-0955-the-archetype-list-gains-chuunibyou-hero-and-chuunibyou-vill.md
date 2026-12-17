---
id: D-0955
title: The archetype list gains chuunibyou hero and chuunibyou villain beside chuunibyou
status: accepted
date: 2026-11-17
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0365]
sources: []
---

## Context

E-0365 round 4's voice tests played chuunibyou two ways (maximum, villain monologue); the designer liked both and asked for the personality to split.

## Decision

The designer, verbatim: "i think you want two-three versions of chuunibyou personality (pls add to archetype list): the chuunibyou villain and the chuunibyou hero." and "the chuunibyou pls add to archetype list in the personality determination thing we already have in game".

The Persona's archetype deal (D-0616, D-0619) gets two new archetypes; chuunibyou stays as the third version:
- **chuunibyou hero**: "Sure they are the chosen hero of legend; strikes poses, names their weapon and shouts the name of every move." Pools Brave, Zealous; clashes Cynical, Craven. Talk: "loud and heroic, names their own special move in simple words; then says something ordinary".
- **chuunibyou villain**: "Plays a self-styled dark lord with a sinister laugh and a cursed eye; harmless and soft underneath." Pools Proud, Cruel; clashes Cynical, Humble. Talk: "a sinister 'kukuku' laugh, calls themselves a dark lord in simple words; then says something ordinary".

## Consequences

Source E-0215 `archetypes-v2.json` and `scripts/talk.json`, exported by `scripts/export.py` to `v5/src/engine/data/archetypes.json` (136 archetypes). The deal of units with those traits changes. The two need voice sets (four, man and woman) in the D-0954 redo; they are not in the art table (`inArtTable` false).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
