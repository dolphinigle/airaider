---
id: D-0572
title: GUI stand-in for testing: every merc wears the D-0565 art by gender; workers play their work loop on the tiles; a merc holds serious while speaking before an encounter
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0571 put the D-0565 art in the game for two keys only. The designer: "can you just use the sprites we have for all the characters so i can test? in particular, i wanna see the animations working, the charcter working on the fields, etc. serious should be played when they talk right before boss fights at least."

## Decision

For testing until the full set is cut (implementation):

1. **Stand-in art (look.ts `ART_STANDIN = true`):** every merc and thrall whose key has no D-0565 art wears one that has it, by gender. Men wear `wolfkin-man/two-handed`, women `human-woman/alchemy`. This covers the splash, the faces and every frame. Heights still scale by the merc's own race. Set it to false when the full set is cut.
2. **Workers on the fields (Tiles.tsx):** a worker on a production tile stands on it playing the work loop, in place of the face chip. An away worker stays a ghost face.
3. **Serious when talking before a fight (Run.tsx):** a merc speaking before an encounter holds the serious pose (and the serious face) for the speech. That covers every encounter with a before line, the final fight and bosses included. A merc speaking after one plays victory. Both go back to idle when the bubble closes.

## Consequences

- **`test/gui/art-v2.mjs` also checks the fields** (a building's tiles with workers) and the speaker's pose mid-speech (`pose-serious`). It passes.
- **Workers are small on the tiles.** A tile is about 110 px, so a sprite is about 70 px tall.
- **Not shown yet:** rest and leisure. No screen shows an off-duty merc as a sprite (the rooms show portrait cards).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
