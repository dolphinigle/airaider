---
id: D-1195
title: The hold in three layers - room pictures, a corridor in front of every floor, a decoration layer; stairs not ladders; decorations a cosmetic item type; props shelved
status: accepted
date: 2026-12-01
decided-by: designer      # the rulings are the designer's (D-1103 point 817); the toggles' levels, the stair ghosting and the details marked Claude's are Claude's
supersedes: []
amends: [D-1194]
superseded-by:
evidence: [E-0426]
sources: []
---

## Context

D-1194 linked the hold's floors by foreground ladders. The designer ruled the art direction after the near-final hold mock (E-0426 rounds 2-3; D-1103 point 817), pointing at Mind Over Magic's hallway in front of every room.

## Decision

- **Three layers, back to front** (point 817, verbatim: "backmost is the BACKGROUND image, including where mercs stand when on duty or using that building. then in front of it is the "corridor" ala mind over magic". then in front of the corridor is the DECORATION layer"):
  1. the room picture; mercs on duty or using the room stand on its floor;
  2. the corridor: a walkway along the front of every built floor, drawn by the game in the floor's material (wood above ground, stone below; Claude's), where reassigned and idle mercs walk;
  3. the decoration layer: stairs and placed decorations.
- **Stairs, not ladders** ("use staris instead of ladders because we dont have climbing stairs animation"): one straight flight per floor change, auto-placed when the floor is first built (D-1194's ladder rule carried), slid along its floor by the player; mercs walk on it with the walk loop. A stair is almost transparent (about 20%, Claude's) except while someone is on it or in the move/decorate mode.
- **Decorations, a new item type** ("theyre just decorations, a new type of items, that you can place to decorate the place. its purely cosmetics"): no stats, no upkeep; kept in a chest until placed; placed on any corridor (and the open ground outside, Claude's); moved or put away any time in Decorate mode. How they are got is open (Claude's draft: the Market, quest loot).
- **Overlay toggle** for the front layer: opaque, transparent (about 30%) or hidden; a stair in use always shows; Decorate mode shows everything solid (Claude's).
- **Mercs stand out by an outline or a glow** ("mercs getting outline is good, or glow"); both are drawn, one may be a setting.
- **Props for bought upgrades are shelved** ("ok lets shelf props for now. no need i think"); rooms keep their particles (point 814).

## Consequences

Round 5 (D-1103 point 820, accepted as "very cute"): the hold zooms freely; mercs keep the outline (glow dropped); the room labels (title, effect) get their own toggle; a sheet of six tiers (3072x1536, 3x2) holds up, so later tiers 5 and 6 are full redraws in the same call; raids draw their 16:9 battle stage on demand from the room's panel (proposal).


Art per building and place stays one 2048x1536 call for the four tiers (E-0426 round 4: four separate calls cost 2.2 times as much and stop being the same room). New art: decorations (twelve came from one transparent 1536x1024 call, $0.012) and two stair flights (one call). The corridor is game-drawn strips. No chibi room set (Claude's answer to point 817's question, the designer to confirm).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
