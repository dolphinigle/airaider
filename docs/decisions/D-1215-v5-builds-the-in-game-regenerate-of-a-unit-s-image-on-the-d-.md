---
id: D-1215
title: v5 builds the in-game regenerate of a unit's image on the D-1214 setup; the real game reuses the same instructions for the offline merc images and the missing enemy and boss images
status: accepted
date: 2026-12-02
decided-by: designer      # the scope is the designer's (D-1103 point 867); the handover page's build order and the flagged items in it are Claude's
supersedes: []
amends: [D-0327, D-1214]
superseded-by:
evidence: [E-0429, E-0422]
sources: []
---

## Context

D-0327 made unit art a fixed shipped set that a game never generates. The designer's end goal for v5 (D-1103 point 792) is a way to edit a unit's name, height, archetype and lore, and a button that regenerates its splash and sprites together, particles included. E-0429 settled how the image is drawn (D-1209 to D-1214), and FT-063 held those rules for the later redraw of all unit art.

## Decision

The designer, verbatim: "the implementation we want for v5 is to allow regenerating a unit image in-game. later in real game we want to use the same instruction to regenerate the offline merc images, as well as finishing enemy images (in particular bosses still missing their images)".

- **v5:** the player can regenerate a unit's image in the game. The regenerate follows D-1209 (stored look, engine suggestions, the AI picks or writes), D-1211 and D-1212 (body, height and work job dealt at recruit; Body type, Tall and Short), and D-1213 and D-1214 (the image setup). Art already in the game stays until a unit is regenerated (FT-063).
- **The real game:** the same instructions draw the offline merc images (made ahead and shipped) and finish the enemy images, first the bosses that have none.
- The build spec and handover is [design/unit-redraw.md](../design/unit-redraw.md).

## Consequences

- D-0327's "a game never generates unit images" no longer holds in v5; ui-ai.md's "Not in v5" line goes.
- The build starts only when every pose source follows D-1103 point 864 (point 865).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
