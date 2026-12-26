---
id: E-0674
title: The fort built from pieces: facade, walkways, roofs, stairs, decorations and how they join, as a playable tier 1 demo
date: 2026-12-26
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one set of drawn pieces a tier, put together by code, look like the accepted fort concept picture for any fort the player builds?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

**With the designer now (D-1103 point 2635):** the demo, https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z (slug `cae220e8-cbfa-40d8-8978-bf2928bc7287`). Everything below is Claude's design until they accept it.

## Setup

Drawn on the Codex subscription, one try a sheet, 24 sheets, 51 to 105 s each. A sheet's prompt gets two pictures: a flat plan (where each piece goes, magenta elsewhere) and a close crop of the accepted tier 1 fort (the look).

1. `plan.py`: the plans and prompts (all sizes are in its header). `draw-all.sh [N]` draws what is missing.
2. `pieces.py [sheet ..]` (`cut.py` keys the magenta): the kit and `raw/kit/kit.json`, each piece's size and the point that sits on its place.
3. `ground.py`: one long piece of earth quilted from the drawn sheet, turf along it; the pits' rims recoloured to the earth. Run it after `pieces.py pit` or `grass`.
4. `assets.py`: rooms (E-0648 `raw/final`), their people, the walkers.
5. `build.py`: `page.html` + `how.html` + `kit.html` + the fort's plan (rooms, kinds, stairs, decorations, hangings) -> `raw/page/index.html`. `pack.py <out>`: the same in 75 files for the artifact.
6. Checks: `try.mjs` (controls, phone width), `shots.mjs` + `look.py` (Haiku reads the assembled fort).

The page's `layout()` is the assembly itself, to be followed by the game: which piece goes where for any set of built rooms.

## Result

- The painter follows a plan closely: the first two sheets agreed with theirs over 95.8% and 94.4% of the picture, so pieces are cut by position.
- Haiku's reads: frame, walkways, rails and stairs run on unbroken from room to room. Round 1's faults, fixed: earth as a repeating tile, a ruler-straight ground edge, hard pit rims, side ornaments crowding the rooms (now .7 of their size, on the posts), a bare outside (palisade on both sides).
- Still named by Haiku against the concept picture: the gable reads as a block on top, the lowest basement as a stub, the ivy as stuck on, the light flatter. Its reads of a whole fort are rough (it also called joined stairs broken), and Claude has not looked at the screenshots (point 807), so the likeness is the designer's to judge.
- Not in it: other tiers and seasons, 40 of the 48 decorations, the land in three layers, the other companies' banners. The three stone footings were drawn but not used.

## Next

The designer's word on the demo. Then the method goes into scene-art.md, and tiers 2 to 6 take 18 sheets each.
