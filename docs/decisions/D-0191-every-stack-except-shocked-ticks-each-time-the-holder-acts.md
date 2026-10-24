---
id: D-0191
title: "Every stack except Shocked ticks each time the holder acts"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0189]
superseded-by: D-0194            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0189 made only Bleed tick each time the holder acts. The designer, 2026-10-24: "actually the 'damage everytime they act' should be for all except shocked. like ind d2."

## Decision

Everything in D-0189 stands except:
- **Every stack except Shocked triggers each time the holder acts:** Bleed, Poison and Burn deal their potency, Regen heals, Chilled's count goes down. Shocked triggers on direct hits taken (D-0190).
- Working (Claude):
  - the tick comes as the unit acts, before the action; if it kills the unit, the action is lost;
  - a turn lost to a stun still counts as acting, as in Darkest Dungeon 2, where DoTs tick at turn start (this replaces D-0189's working call that a stunned unit doesn't bleed);
  - a boss with two actions ticks twice a round.

## Consequences

- One timing rule for all stacks but Shocked; tokens marked ⏱ still go at turn start.
- design/statuses.md says it.
