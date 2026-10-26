---
id: D-0277
title: A two-attribute skill flips 80% of the stronger attribute and 20% of the weaker
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-26: "dual stats are too weak, averaging their stats. instead, i think it should be 80% of the stronger plus 20% of the weaker. this way, dual stats has a tradeoff: easier to "hit", but generally weaker." On Claude's note that across random mercs this puts dual skills ahead: "i think player has agency though. they generally want to get "suitable" mercs so your example is moot. ok lets go with 80/20."

Measured before the ruling (3,000 generated mercs, their own skills): a dual skill flips 0.7 (Lv 1) to 1.9 (Lv 12) coins below its stronger attribute under the average; 0.3 to 0.8 under 80/20.

## Decision

**A two-attribute skill flips 80% of the merc's stronger attribute plus 20% of the weaker**, rounded half up, + skill level. The tradeoff: a dual skill suits more mercs (either attribute carries it) but never beats a one-attribute skill on the merc's best attribute.

Everything in D-0163 stands except the two-attribute rule (it was their average, rounded half up).

## Consequences

- One rule for battle skills and check skills (Survival, Streetwise, Intimidation, Smithing); Claude's call, so there is one rule to learn.
- The coin breakdown reads "(80% DEX 12, 20% STR 9) = 11 + Dual Wield 2 = 13 coins", the stronger attribute first.
- Working: `P.dualStrong` 0.8.
