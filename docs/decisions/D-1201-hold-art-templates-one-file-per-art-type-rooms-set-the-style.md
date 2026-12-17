---
id: D-1201
title: Hold art templates: one file per art type, rooms set the style, a room attached as the style reference, rooms opaque
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-01
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1197, D-1200]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0428]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer asked for the art prompts with care for the style, a few final-quality samples including the empty slots above and below ground, and the panorama redone in the proper style (D-1103 point 833). E-0428 drew a vertical slice at quality high: three buildings, both empty slots, their icons, twelve trophies, the stairs and the panorama.

## Decision

Claude's implementation choices, for the art pipeline:

- **One template per art type, filled from data** (`experiments/E-0428-.../art.mjs`):
  - **Scenario data:** two six-tier ladders, the icon tiers per place, the two empty-slot looks, two stair flights, and the region with its four seasons.
  - **Building data:** three pieces with the centre piece's shape named, the cloth colour and what carries it, the icon piece, and an optional extra line (the Dormitory's four beds).
  - **The types:** room (six tiers), open (the empty foundation above and the dug room below, one call), chibi (six squares), decor (twelve a sheet from a catalogue list), stairs, and pano (four seasons).
- **Tier lines give materials, light and trim, never a cloth colour.** The room's own cloth is the building's colour in every tier.
- **Rooms set the style.** Room sheets are drawn first. Every later call (empty slots, decorations, stairs, the panorama) gets a finished room panel attached as a style reference through the edits endpoint. A building's chibi icons get its own room sheet, so each icon is its tier.
- **Rooms are opaque.** Windows show a flat pale-blue sky that code can key out. At quality high a transparent background on a full scene came back 96% opaque, and once as a painted fake checkerboard. Cut-outs (the empty foundation, decorations, stairs, the panorama) keep real transparency.
- **The panorama prompt asks for dark outlines and flat cel colour on every shape, with few big shapes.** Chimney smoke is a particle, not painted, and the river keeps clear of the bottom edge.
- **The empty slots** are one picture per scenario and place: a fresh timber foundation (an open frame on a plank floor, nothing behind it) and a dug room (rock, props, a lantern, tools, no furniture). Each sits in a room-sized cell until a building goes in.
- **Every rendered prompt** gets a zero-context Opus read before money is spent (two rounds here).
- **The full set at quality high on Batch:** about $0.10 per building and place for rooms and icons, $0.03 per decoration sheet, and $0.05 per panorama.

## Consequences

The jobs board needs no art of its own: its cards use the chibi icons (E-0427 v6). Open for the designer: decorations and stairs read as clean outlined sprites against the rooms' denser painting (6/10 side by side, 9/10 in the composed hold).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
