---
id: D-1193
title: The base is drawn side-on, a cross-section as Ratopia draws a city, built up above the ground and dug down below it
status: accepted
date: 2026-12-01
decided-by: designer      # the view is the designer's ruling (D-1103 points 801-804); the slot grid, the rows and the sizes are Claude's proposal, open until the designer rules
supersedes: []
amends: [D-0317]
superseded-by:
evidence: [E-0423, E-0424]
sources: []
---

## Context

FT-061: the Base reads as a list of tiles, not a place (D-1103 points 798-800: "the building list doesnt feel like a proper base"; "like in rimworld, you can look at a glance at your base and nods "oh yeah this is my base""). E-0423 proposed a top-down compound; the designer asked for Ratopia's side view and a deeper survey (point 801), and E-0424 found that the bases that read at a glance are slot grids on one screen (XCOM, Darkest Dungeon), that simulated walking is the genre's top complaint (Ratopia, Oxygen Not Included), and that every continuous view into rooms with people is side-on. The same base was mocked both ways (https://claude.ai/artifact/Cx9iUv2u4yNfKAyftYkdEd).

## Decision

The designer, verbatim (point 804): "ratopia wins i think becdause of our sprite system. we have to make a separate sprite if we want to go rimworld which isnt ideal." And: "(1) ratopia can go UP and DOWN i think?"

- **The view:** the base is a side-on cross-section, as Ratopia, XCOM and Fallout Shelter draw theirs: the ground line across the screen, buildings above it and halls dug below it. Mercs, thralls and their work are drawn with the game's own side sprites inside the rooms. No 3D (point 802).
- **Up and down:** the hold grows both ways: rooms built up above the ground (on the ground floor or on a room below them) and rooms dug down into it.
- **The jobs menu carries the work** (point 803): the view may be busy and detailed; moving workers is done in a redone, gamified jobs menu.
- **Room art** is redrawn side-on (the current pictures are placeholders, point 801).
- **D-0317 amended:** a plot's place is no longer only for show once location rules are set (still open below).

Open, Claude's proposal for the designer (E-0424 and the reply to point 804): a slot grid on one screen; most buildings one slot, a few two wide, set per building and never growing with a tier; fields and the gate on the ground floor; the mine and prison below; special cells from the world map with one flat bonus; digging by the slot for gold, dearer with depth; stairs and paths drawn, never built; workers stay put and walk only as animation; the room view as the building's own screen.

## Consequences

The Base screen's tile grid gives way to the hold (a later build, after the open points). The room art and the jobs menu are redone for it. The build menu tree (D-1192, point 797) stays the way to pick what to build; placing it picks a slot in the hold.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
