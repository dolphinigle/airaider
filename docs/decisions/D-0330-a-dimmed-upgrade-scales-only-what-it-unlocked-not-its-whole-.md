---
id: D-0330
title: A dimmed upgrade scales only what it unlocked, not its whole building
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

In stage 8's GUI check, every merc's Morale fell from about 8 to 0 in one week, and the level cap fell to 1. The cause was not the quest's wipe. Sending the Library's only Scribe cut held Prestige by 63, and the shortfall dimmed the newest entries to 0% (D-0292, D-0308). Those included 3–6 Prestige tier upgrades on the Mess Hall, Infirmary and Laundry. The engine set a building's efficiency to the lowest of all its entries. So each 0% upgrade switched off its whole building, and Food, Medicine and Clothing went unserved. That was Claude's earlier reading in prestige.md, and it contradicts D-0292 ("everything it unlocked"): the building's need service was unlocked by its research entry, not by the tier upgrade. It also made a 0% upgrade cost more than disabling it (D-0307).

## Decision

Each Prestige entry scales only what it unlocked:
- A building's efficiency is its research entry's efficiency.
- Each upgrade has its own efficiency, never higher than that of the upgrade it hangs from (`nodeEffs`).
- An upgrade at 0% goes dark exactly as a disabled one does.
- Effectiveness, tier steps, toggles, need-item points and a Prestige building's tier Prestige are each weighted by their own upgrade's efficiency.

## Consequences

- A Prestige shortfall now costs Morale step by step as it grows, never a whole need at once.
- prestige.md's "Efficiency on a building" reading is rewritten to match.
- Regression test: v5/test/base.test.ts ("P8, D-0292: a dimmed upgrade scales only what it unlocked").
- Balance shifts slightly toward easier: a shortfall is no longer a cliff. The next bench reads it.
