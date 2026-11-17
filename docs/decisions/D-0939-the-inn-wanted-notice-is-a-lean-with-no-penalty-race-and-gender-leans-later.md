---
id: D-0939
title: The Inn's Wanted notice makes the recruit lean to the named skill with no penalty; later Inn upgrades add free race and gender leans
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0712]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Wanted notice (D-0669, D-0690, D-0712) names a skill and every Inn recruit comes with it, guaranteed. The guarantee has a price: the star odds read 2 work lower (`P.quest.innSeekRows`), the named skill comes at exactly its lowest star, and a skill whose lowest star is 3★ or more (Alchemy) cannot be named. D-0938 then made the Inn the way a competent player finds 4★ and better workers. The designer, 2026-11-17, verbatim:

> pls update Inn so that the "find merc with skill X" no longer have a penalty. it just makes the ticket LEANS there (but not guaranteed) to balance this

> add later upgrades that allow you to also make it leans (for free) for certain traits: race and gender

> (so players who want to roleplay only female or only wolfkin bases can)

## Decision

1. **The Wanted notice is a lean, not a guarantee.** While it names a skill, each Inn recruit's ticket carries a lean on that skill (a strength below Guaranteed; Claude's starting pick is Probably, 75%, the balancer's to move). Balance comes from the lean sometimes missing, not from a price.
2. **No penalty.** The star odds are read at the Inn's full work, and the skill rolls its star the usual way (from its lowest star up, as any skill lean). D-0712's lowest-star rule and its ban on 3★-minimum skills go: any skill can be named.
3. **Later Inn upgrades add race and gender leans, free.** Bought upgrades at a later Inn tier let the notice also name a race and a gender; each named one puts a lean on every Inn recruit's ticket at no cost to its odds. Off by default; the player names or clears each.
4. **Why: roleplay.** A player who wants an all-woman company or an all-wolfkin one can steer the Inn there.

## Consequences

- D-0712 is superseded; D-0669 and D-0690 keep the notice itself (the Inn's tier-1 special, a skill named on the building card).
- Quest recruits, rung prizes and the Market are not steered; only the Inn's recruits are.
- The auto-player names a skill as before; it leaves race and gender unnamed (no balance reason to name them).
