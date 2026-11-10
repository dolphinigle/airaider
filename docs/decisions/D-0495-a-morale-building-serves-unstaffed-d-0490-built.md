---
id: D-0495
title: A Morale building serves unstaffed, its goods give the Morale and a worker adds service points (D-0490 built)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer asked, 2026-11-10: "still no morale when mess hall isnt staffed? i thought we had the entire base WP vs effectivneess thing?" They had ruled it already (D-0490: a Morale building keeps its base value unstaffed; D-0492: goods consumption feeds Base WP and a worker adds more). The rule was recorded and written into base.md and wp-model.md as "not yet built", and the engine still used D-0300's gate: `needServing` required the building's Job to have a worker home (its output above 0), so an unstaffed Mess Hall gave no Morale, the End-week preview warned "NOT SERVED: nobody home; every merc's Morale falls", and sending the only server on a quest cost Morale in the Send note.

## Decision

Built the Morale half of D-0490 now (Claude's implementation of the designer's rulings):

- `needServing` (engine/base/week.ts): a need's building serves once it is built and lit (`eff > 0`), staffed or not. The goods consumed give the Morale; a worker only adds the service points (`servicePerWp` × its output, as before).
- `unstaffedNeeds` and `awayCost(...).needs` are always empty (no week leaves a Morale need unserved for want of a worker); the End-week "NOT SERVED" line, the Week-plan warning and the Send note's need lines no longer appear. The ration notes and the text UI's Needs state say "built" where they said "built and staffed".
- The Terror dreads (the thralls' needs; Torture Chamber and the like) keep the staffed gate: the ruling names the Morale buildings, and the Captives' Yard has no Job anyway. Claude's reading; reopen if the designer wants the dreads to follow.
- Not built: the `buildingWp` refactor (one function returning `{base, eff, wp, parts}` for every building), the Prestige buildings' unstaffed base value, and the balancer re-bench. The auto-player and the Morale targets were tuned with the staffed gate; a re-bench follows the night balance run.

## Consequences

Morale starts as soon as a need building stands, so early levels come a little sooner for a player who builds before staffing; the cliff where one unstaffed week dropped every merc's Morale level (E-0039 r4) is gone, and a squad leaving no longer costs Morale. Tests rewritten to the new rule: base (B22/B25), rations, playtest (E-0039 r4, E-0043 r9), training (D-0405), event-screens (D-0406). Docs: base.md, wp-model.md.
