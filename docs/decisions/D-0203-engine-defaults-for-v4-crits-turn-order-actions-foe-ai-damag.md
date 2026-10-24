---
id: D-0203
title: "Engine defaults for v4: crits, turn order, actions, foe AI, damage order, hidden nodes, check results"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0205          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012, E-0013, E-0016]
sources: []
---

## Context

A zero-context read of docs/design/ as a builder (2026-10-24, closing the brainstorm) listed what v4 would otherwise have to invent. These are Claude's engine defaults, taken from the sims where they exist (E-0012 `params.mjs`, `engine.mjs`, `policy.mjs`; E-0013; E-0016's play). Play may tune any of them (D-0198 → D-0202).

## Decision

- **Crits** (D-0092): a merc crit turns every coin of that hit to heads; 5% per hit (a multi-hit rolls per hit), raised by Keen and gear. A foe crit is ×1.5 damage, 5% per attack, never on a shown (telegraphed) hit.
- **Turn order** (D-0041): each round a merc's speed is its heads on DEX coins (LUK sets the heads chance); a foe's speed is its role's flat number, rising with level. Highest first; ties go to the merc, then the higher DEX (D-0163). Haste puts the unit first and Slow last for that round, read when the order is rolled. A foe with two actions acts again 3 speed lower.
- **A merc's turn:** use an equipped ability that can be used from its rank and reaches a target, or pass. Retreat at the start of any merc's turn (D-0165 → D-0173).
- **Foe AI:** E-0012 `policy.mjs`: a foe uses its kit's best usable ability on its rule's target. Regular foes' moves are hidden; a boss's two actions are shown (D-0117), and so is any payoff aimed at a Marked merc. Boss actions are regular-size hits (D-0117 over D-0115's 0.8 F).
- **Damage order** (extends D-0115's): coins (merc) or flat hit (foe) × increased × more (Strength / Weak, Death's Door's 25% less, a foe crit) → the cap against the target's max HP (foe hits on mercs only: 40% hidden, 50% shown) → × (1 − Defense for the type) → × Block / Vulnerable → minus the attacker's Chilled → plus the target's Shocked → round up (D-0169) → shields → HP.
- **Death's Door with 3 injuries:** reaching 0 HP while already holding 3 injuries kills, since the entry injury would be the 4th (injuries cap at 3, D-0165 → D-0173). A Deathward prevents it.
- **The `???` node** (D-0059): rolled when the quest is made, a fight or a check at 50 / 50, shown on arrival.
- **Check results** (D-0131): the node's text names one outcome each way. Pass: the node's gold share again, or one random good token on every goer (or a bad token on every foe) at the next fight's start, or the next `???` revealed. Fail: the picked merc loses 20% of max HP, or +15 stress, or the next fight's pack gets +1★.
- **Quest squad size** is exact: a quest needs that many mercs; with too few able mercs it can't be taken.

## Consequences

- design/quests.md, design/enemies.md and design/statuses.md cite these; the open choice of letting a merc swap ranks as its turn (Darkest Dungeon's move) goes to the designer.
