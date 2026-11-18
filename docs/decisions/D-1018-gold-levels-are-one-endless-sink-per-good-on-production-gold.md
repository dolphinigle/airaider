---
id: D-1018
title: "Gold levels are one endless sink: per good on production, gold only; per building elsewhere, also holding Prestige"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0453, D-0549, D-0491] # D-0549's Prestige cost on the per-good boosts is cut (D-0453's gold-only reading back); D-0491's gold-only levels now also hold Prestige off production
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Two endless sinks did nearly the same job. **Gold levels** (D-0491): +5% a level to a whole building's Effectiveness, gold only (150 g, ×1.5 a level), on every building that is neither production nor housing. **Boosts** (D-0453, amended by D-0549): +5% a copy to one good's tiles at a production building, Prestige held (◆5, ×1.25 a copy) and gold (150 g, ×1.5 a copy), endless. Claude laid the two side by side and recommended cutting boosts.

The designer, 2026-11-18, verbatim, in order:

> i think we want to remove boosts?

> they should be unified. i think they were wrongly communicated. there should be two sinks, one pure gold, one gold AND prestige.

> nah i think do this: gold levels remain as before: effectivenss to a single production off aa building (eg +5% for wood). prestige is used for non production building, like for other prestige buildings or morale buildings. the prestige one still cost gold ofc and like any endless stuff they should still increase exponentially (the gold cost, prestige cost increase should be flatter/linear ish).

> so what i want to say is, they are the same. its just, for non production buildings, in addition to the gold cost, it ALSO costs prestige

## Decision

**One system, the gold level, with one name in both UIs** (an endless +5% level, gold compounding ×1.5 a level everywhere; `P.base.goldBranch`, one cost function, tree.ts `goldLevelCost`):

1. **On a production building** (a gatherer or workshop) it is bought **per good**: +5% Effectiveness for that one good's tiles there (e.g. wood), **gold only**: no Prestige held, no Prestige entry, never dimmed, no Disable. (This was the boost; D-0549's Prestige cost is cut. The code keeps the name `boost` for it: the `boost` command, `bo<b>g<k>` ids, `BuildingState.boosts`.)
2. **On every other building with output** (Prestige, Morale and quest buildings; not housing, the Warehouse or the Arsenal) it is bought **per building**: +5% to the building's Effectiveness, costing the same gold **and Prestige held**, growing about linearly (Claude's numbers, placeholders: ◆5 for the first level, +◆2 each next; `P.base.goldBranch.prestige`, `prestigeStep`). Being Prestige held, each level is an entry (`level#<n>`) like every other Prestige-held upgrade: a shortfall dims the newest first, Disable and Enable switch it. A Prestige building keeps its cap of 5 levels a named step.
3. **The auto-player** buys a production building's gold level from idle gold at the fastest payback (boostAct, now gold only) and another building's gold level from idle gold only with Prestige to spare past the top goal's and the margin it keeps free (goldLevelAct), as for every Prestige-held buy.

## Consequences

- Engine: `P.base.boost` is merged into `P.base.goldBranch` (the same 5%, 150 g and ×1.5), with `prestige` and `prestigeStep` added; `boostCost` is `goldLevelCost(copies, false)`; tiles.ts `boostMods` reads the levels bought, not Prestige entries; the `boost` entry kind becomes `level` (the non-production gold level); rules.ts counts each level at its entry's efficiency.
- Both UIs: every gold row is headed "Gold levels, again and again"; a non-production building's level shows its ◆ cost and appears in the Prestige upkeep list with switch off / on.
- Design pages: base.md (the Boosts bullet becomes the gold levels'), prestige.md, research-screen.md, balance.md; ARCHITECTURE.md. balance-numbers.md is the coordinator's.
- No save migration: an old save's `boost` Prestige entries stay in the in-use list until disabled; new games are clean.
