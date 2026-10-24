---
id: D-0164
title: "Death's Door gives an injury; the third injury kills; retreat is the way to prevent it"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0024, D-0161]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

E-0015 run 3 had mercs knocked out and getting up after the fight (D-0163). The designer, 2026-10-24: "merc knocked out gets up afterwards, 15% hp, but already have injury. getting knocked out again gives naother injury. cosindering doing death door like in darkest dungeon." · "but without the 'death door save'" · "alternatively we keep 'death door' - each time they hit death door, they get 1 injury. at 3 injury (max) they die?" Claude offered (a) the 3rd injury makes Death's Door lethal on the next hit, or (b) the 3rd injury kills on the spot. The designer: "prevent by retreating" (Claude's reading: (b); the player's safety valve is retreating in time, not a last-turn save).

## Decision

- **Death's Door** (Darkest Dungeon, without its save roll): at 0 HP a merc doesn't drop; they enter Death's Door and **take 1 injury**. They stay in their rank and keep acting (working: 25% less damage). Any heal brings them back above 0.
- **A hit on Death's Door knocks the merc out** for the rest of the fight; they get up after it at 15% HP (D-0163). The knockout itself adds no second injury.
- **Injuries carry until treated (max 3). The third injury kills the merc,** permanently, the moment it is taken.
- **The way to prevent a death is retreating** (between nodes or at any merc's turn, D-0157) or treating injuries at the Infirmary before the next quest. The injury count is always shown.
- **Everything in D-0161 stands** (and through it D-0157 and D-0131) **except** where injuries come from: they come from Death's Door, not from being downed and not from a wipe. A wipe keeps 20% of the gold found; its mercs already took their Death's Door injuries.
- D-0024 ("losing injures, never kills") is replaced: mercs can now die, but only by a visible third strike.

## Consequences

- D-0024 and D-0161 are superseded. The permadeath once planned as a later mode is now in v4, as a three-strike rule.
- The Infirmary becomes a life-saver, not just a stat fix: treating an injury buys back a strike.
- A merc sent out with 2 injuries is one Death's Door from death: a real squad-picking gamble. Roster of about 8 (D-0163) absorbs losses.
- design/quests.md follows.
