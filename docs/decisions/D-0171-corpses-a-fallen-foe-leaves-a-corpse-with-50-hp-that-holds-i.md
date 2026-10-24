---
id: D-0171
title: "Corpses: a fallen foe leaves a corpse with 50% HP that holds its rank"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0041, D-0119]
superseded-by: D-0174            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

D-0041 had no corpses "for now" ("no corpses i think, just Ranks for now"); D-0119 kept it and left corpses to the designer (the E-0012 sim found +2–6 points of smart over naive play). In E-0016's fight 2 a kill let a pulled-out-of-position Shieldman step straight back into rank 1, undoing the pull. The designer asked "should we have corpses like in darkest dungeon?"; Claude leaned yes with a weak corpse. The designer, 2026-10-24: "yea lets add it. it has 50% hp. we can later add skills that interact with corpse".

## Decision

Everything in D-0041 and D-0119 stands except "no corpses":
- **A fallen foe leaves a corpse in its rank with 50% of its max HP** (rounded up, D-0169). The units behind don't step forward.
- A corpse doesn't act. It can be hit, and area hits and multi-hits strike it like a foe; at 0 HP it's gone and the units behind step forward. Push and pull move corpses.
- **A kill by non-direct damage leaves no corpse** (designer: "kill by non direct damage doesnt leave corpse yea"): damage-over-time ticks and the like, as in Darkest Dungeon.
- **Skills that interact with corpses come later** (designer).
- Working (Claude): a foe's move may swap it with a corpse; abilities that pick a foe by HP skip corpses; the fight is won when no living foe is left; fallen mercs leave no corpse (squads fill from the front, D-0165).

## Consequences

- Push, pull and back-rank reach gain value; mercs whose attacks reach only foe 1 lose some turns to corpses.
- design/enemies.md says it.
