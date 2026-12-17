---
id: D-0571
title: GUI: the D-0565 unit art in the game: v2 files beside the D-0327 names, frames played by act, faces by the moment
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, after D-0569: "i want u to try and put this in the game before we generate the rest of the sprites", then "so the end goal is to put the new unit art style into the game. in particular: splash art, faces, and sprites/animations as appropriate." The game shows the D-0327 set: one sheet per art key (`artKey`: race, gender, and the top skill, or for a combat skill its style, D-0561). Each key has eight files: splash, face, idle, walk, attack, hurt, celebrate and work. Each cell is 341x512 (the attack 683x512), with the feet at y 500 and the torso on the cell's centre. The two test mercs map to keys that exist: `wolfkin-man/two-handed` and `human-woman/alchemy`.

## Decision

How the engine shows the D-0565/D-0569 art (implementation):

1. **Cutting:** `v5/scripts/cut-unit-v2.py <key>=<splashfaces png>,<sheet png>`. E-0206's `cut8.py` reads each box from its own lines; this script scales the frames so the idle figure stands as tall as the old cells' (417 of 512) and places every frame on the old canvases, so a screen that knows the old files needs no change.
   - **Old names:** idle A → idle, walk A → walk, attack, hurt, victory → celebrate, work A → work, the neutral face → face, splash.
   - **New files:** idle-b, walk-b, work-b, rest, rest-b, windup, serious, leisure, face-happy, face-serious, face-shocked.
   - **The registry:** the key is listed in `src/web/unit-art.json` `v2`.
2. **Frames (look.ts `mercPlay`, ui.tsx `Frames`):** a unit with v2 art plays its frames by act, as D-0565 to D-0567 set them.
   - Idle, walk, work and rest loop their two frames.
   - Victory alternates with idle A.
   - The attack plays the wind-up, then holds the blow.
   - Hurt, serious and leisure are held.
   - All frames load at once and stack, so a swap never flickers. Reduced motion holds the first frame.
   - The battle `Sprite` uses it, so the fight stage animates with no change to Run's pose logic. The Merc card plays idle in its corner, and its strip shows every act playing and the four faces.
3. **Faces by the moment (look.ts `mercFace`, `Face` `mood`; D-0565's uses):**
   - Quest-stage speech: before an encounter, serious; after one, happy.
   - Reward comments: a won quest, happy; a lost one, serious.
   - Report bubbles: a unit that levelled up (or one of its skills did) this week, happy; the rest neutral.
   - Art without v2 shows its one face.
4. **Check:** `test/gui/art-v2-save.ts` turns two of seed 3's mercs into the two keys. `test/gui/art-v2.mjs` drives the Merc cards, the squad, a fight (speech, walk, attack, hurt), the Reward and the Report, and fails on a broken image or a console error. It passes.

## Consequences

- **The two test mercs' old sheets are replaced** in `public/img/units`. Every other key keeps its D-0327 sheet until the full set is made with this recipe and cut the same way.
- **The frames are scaled up about 1.3x** to the old cell size. The sheet's boxes are 256x341, against the old 341x512 cells, so sprites are a little softer. Fine for the prototype; the full set may want a larger sheet or a fit to the box.
- **Not yet shown:**
  - rest, leisure and serious on the base (the tiles show faces, not sprites);
  - the shocked face, which waits on an event for a failed check or a botched job to show it.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
