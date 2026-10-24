---
id: D-0165
title: "Death's Door restated: every hit on it is another injury; a hit with 3 injuries kills; no knockouts"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0164]
superseded-by: D-0172            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

D-0164 had a hit on Death's Door knock the merc out, and the third injury kill on the spot. The designer, 2026-10-24: "nah getting hit while on death door just give anohter injury. getthing hit to death with 3 injuries = permadeath".

## Decision

Everything in D-0164 stands (Death's Door without a save roll, injuries carry until treated, retreat and the Infirmary prevent deaths, the count always shown, D-0024 replaced) except:
- **No knockouts.** A merc on Death's Door stays in the fight and keeps acting (working: 25% less damage) until healed above 0.
- **Every hit taken on Death's Door is another injury** (entering it is one too).
- **Injuries cap at 3. A hit taken on Death's Door while holding 3 injuries kills the merc,** permanently.
- After a fight, the 15% breather lifts a merc off Death's Door (D-0121).

## Consequences

- D-0164 is superseded. There is no "downed" state, so a lost fight ends in a retreat or in deaths; the wipe outcome (D-0131's 20% of the gold) applies only when the whole squad dies. Open for the designer: whether a squad that is all on Death's Door retreats on its own.
- A merc can enter a quest with 3 injuries and still fight; their next Death's Door hit is fatal.
- design/quests.md follows.
