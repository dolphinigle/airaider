---
id: D-0500
title: A built Prestige building holds a standing base of 0.1 WP unstaffed, a worker adds to it (D-0490 built)
status: superseded
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by: D-0666
evidence: [E-0161, E-0162]
sources: []
---

## Context

D-0490 and D-0492 (the designer): "prestige and morale buildings should still have base value even when unstaffed"; a built Prestige building stands for something at once and staffing adds. The engine gave an unstaffed Prestige building nothing (output 0, no Prestige share: "unstaffed, it holds nothing", D-0300). The size is open and the balancer's (BT-014); the task asked for a small, defensible start, about the smallest useful.

## Decision

1. New tunable `P.prestige.standingBase = 0.1`: the Base WP a built Prestige building holds with nobody working, a tenth of the weakest worker's W (1). It is the smallest figure that shows (0.1 WP on the tile, a sliver of Prestige) without moving a staffed building much: a lone staffed Library goes from 26-28 to 27-29 Prestige in weeks 1-4, still under rung 0 at 30 (D-0478).
2. Base WP of a Prestige building = standing base + the workers' work (`buildingWp`): staffing adds, it does not replace. Both are multiplied by the building's Effectiveness (building mods, then the Prestige-short efficiency), so upgrades, relics and dimming scale the standing value too.
3. In the Prestige share (`prestigeContributions`) the work part (`buildingPerW` × the building's WP ÷ its Job's max slots) now counts unstaffed; the per-tier part and the unique bonus still need a worker (`Wp.work > 0`). So an unstaffed Library gives about 1.3 Prestige, not the 13 a tier is worth: the building stands for something and the worker is still what makes it a source.
4. The Library keeps opening Prestige and research once built, unstaffed (unchanged, `libraryOpen`).

## Consequences

The golden file (E-0161) was regenerated once for this change (E-0162): with `standingBase` 0 the new code replays the old golden byte for byte, so this value is the only difference. Tests: base.test P19 (unstaffed Garden), P23, research.test's gauge fixture; new test/wp.test.ts. Docs: wp-model.md, base.md. The balancer tunes the number (BT-014).
