---
id: D-1225
title: The fort's Entrance: a homecoming backdrop and a decorative gatehouse
status: accepted
date: 2026-12-02
decided-by: designer      # the Entrance and its two tries are the designer's (D-1103 points 889, 891); the build's details are Claude's, flagged
supersedes: []
amends: []
superseded-by:
evidence: [E-0434]
sources: []
---

## Context

The homecoming borrowed a quest LOCATION's training yard. The designer wants it at the fort's ENTRANCE with the panorama behind, and asked to try two things (D-1103 points 889, 891): "one is like the above, the other as a standalone, DECORATIVE building located to the RIGHT of the base., only viewable when you scroll there, and not shown in chibi mode." E-0434 drew both, $0.10 in all.

## Decision

Both are built, for the designer to compare in play. Both take the War Room's art tier (tier 1 with none).

- **(A) The homecoming at the Entrance.** The stage composes three layers into one room picture: the season's sky gradient, the hold's panorama for its biome and the season (its bottom 20 px under the tier's wall line, `img/hold/entrance/entrance.json`), and `entrance-t<tier>`. With no entrance data, the old training yard remains.
- **(B) The gatehouse.** In painted mode only, `gatehouse-t<tier>` stands right of the hold's grid on the ground row, about 1.3 room heights tall. It has no slot, click, job or cost. The view fits and centres on the hold as before (`Frame.hw`); the band to the right only widens how far the view can pan.

**Claude's choices (flagged):**
- a quarter room of ground each side of the gatehouse;
- the gatehouse behind the dirt walk;
- a mirrored copy of the panorama over its band;
- weather across the full width;
- Entrance footsteps on dirt for tiers 1-2 and on stone above;
- the homecoming keeps its 6 pm hour and clear weather.

## Consequences

- In a tall hold the view, fitted to the height, can show part of the gatehouse in its right margin at rest. The designer's "only viewable when you scroll there" then holds only loosely.
- **Tests:** 7 new (`test/hold-scene.test.ts`, `test/present.test.ts`). The full suite passed: 1,366 passed and 63 skipped, typecheck clean.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).

**Changed (2026-12-20, D-1103 point 1828):** try (B), the decorative gatehouse right of the hold, is gone: the Gate is a building in the middle of the ground floor. The homecoming backdrop (A) stays, in the Gate's tier.
