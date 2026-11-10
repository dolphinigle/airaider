---
id: D-0499
title: buildingWp is the one work-point function (engine/base/wp.ts); runHomeWork stores its figure and Prestige, Morale and both UIs read it
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0161, E-0162]
sources: []
---

## Context

D-0492 asked for one engine function per building returning { base, eff, wp, parts }, so output, Prestige, Morale and both UIs show the same figure. Before the refactor the formula `Σ W × (1 + worker mods) × (1 + building mods) × efficiency` was written three times (runHomeWork, projectedPrestigeOutput, buildingOutput's pre-week-1 fallback) and a fourth time per worker (jobOutput). D-0498 allows state shapes to change freely (no save compatibility).

## Decision

1. `buildingWp(s, name, opts?) -> Wp { base, eff, wp, work, parts }` lives in `engine/base/wp.ts`, exported from the engine index. `wp = base × eff`, computed in the same multiplication order as before (`base * E * b.eff`), so the golden check (E-0161) holds byte for byte.
   - Base: the workers' work (a building with a Job); 1 for a building without a Job (D-0300: it outputs E alone).
   - Eff: (1 + building mods) × the building's Prestige-short efficiency. The mods are listed by `buildingModParts` in rules.ts (gold levels, tier steps, running toggles, relic); `buildingMods` is their sum.
   - `parts` is ordered base then eff: one line per present worker (their W × (1 + worker mods)) or a Standing line, then each non-zero mod, then, when the building is dimmed, a Prestige-short line whose value is the factor (0.8).
   - `work` is the workers' share of `base`.
2. runHomeWork calls it once per building (with the toggles it just ran) and stores the result in the new `base.wp[name]`; `base.output[name]` stays the plain number (`wp[name].wp`), because ten systems and many tests read it. Prestige (`prestigeContributions`, with `projectedPrestigeWp` for next week), Morale's service points (`servicePoints`), `buildingOutput`'s pre-week-1 fallback, `jobOutput` (`workerWp`) and `buildingKey` (new fields `base`, `effMult`, `parts`) all read the same function. The duplicated formulas are deleted.
3. Morale's goods consumption stays per merc in `needScore` (item points × the item's cover and node efficiency × the building's efficiency): it differs for every merc, so it is not a building figure. The building's side of Morale (the worker's work points, the service points) is `buildingWp`. Claude's reading of D-0492 item 4; the part lines for a Morale tile name the work only.
4. `buildingWp` is pure. The one side effect of home work (a toggle drawing its input from the stock) stays in runHomeWork, which passes the toggles that ran as `opts.run`; called without it (the projection, the UIs) it counts the toggles the stock covers now.

## Consequences

State shape: `BaseState.wp` is new and required; old saves lack it and break (D-0498 allows it, no migration). Docs: wp-model.md "Today's engine", wp-golden.md line numbers are before this change.
