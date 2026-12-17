---
id: D-0870
title: Thrall art tables follow the merc table rules with a loosened similarity check
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0358, E-0359]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0861 set one thrall image per race, gender and top skill (378 sets); the designer asked for a Thralls tab on the archetype table that "should just follow the rules in that table" (the E-0354 merc tables). The merc tables carry heavy similarity rules (colour distance within and across tables, one archetype per key in at most 3 races, critics and variety passes by key and slot), built for 810 mercs in full outfits. Thralls wear undyed rags by design, so colour and outfit distance mean little there.

## Decision

The designer (2026-11-16, verbatim): "do create the table for thrall. the similairty check is loosened for thrall. rmb for combat/magic/spirit/ranged thrall has NO unique image per style."

- The thrall tables follow the merc tables' rules about the person: race looks and heritage, skin in words, Northern men's body hair, the bulge on a third of the heavy men (D-0838), adults only, heights, and the body and archetype mix of the race's own merc table, scaled to 21 rows.
- Combat collapses to its class: Melee, Ranged, Magic and Spirit, one row each, plus the 17 work skills (as in D-0861).
- Similarity is loosened: no colour-distance check, no cross-race archetype cap, no variety passes by key or slot. Within a table names, before-lines, keepsakes and job pieces stay distinct, and a thrall is never the merc on its slot (D-0862).

## Consequences

E-0359 deals the fixed fields from the merc quotas (`deal.py`) and checks the rows with `check.py`; one fresh critic read per gender replaces E-0354's critic and variety rounds.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
