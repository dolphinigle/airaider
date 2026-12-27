---
id: E-0691
title: How the fort's rooms look in the finished frame
date: 2026-12-27
status: planned           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: How should every room of the fort be drawn, so that it looks right inside the finished frame, zoomed out and zoomed in?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

# E-0691: how the fort's rooms look in the finished frame

## START HERE (written before anything is designed or drawn)

**The task** (the designer, D-1103 point 2882): design how the rooms should look, based on the finished frame. The frame comes first on purpose, "so we dont make the room wrong again" (point 2655). Nothing is drawn yet; the first thing to show is a proposal and a few samples in the frame, not a bulk run.

**Read, in this order:** [place-art.md](../../docs/design/place-art.md) (Writing a room's prompt, Principles, The six tiers), [scene-art.md](../../docs/design/scene-art.md) ("For the rooms, when they are redone", the layers), [art.md](../../docs/design/art.md) 2 and 5, [concept-art.md](../../docs/design/concept-art.md) section 2, [tables.md](../../docs/design/tables.md) before any table; then look at the concept pictures `docs/img/concept-art/hold/tiers/fort-T1..T6.jpg` and `hold/rooms/`, and at the frame, https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z.

### Settled by the designer
- **Shape and size:** 6:3, drawn on Codex at 1774 x 887 (points 2657, 2676). In the page a room is 1440 x 720.
- **People:** two in a room is usual, one and five must look right too (2651, 2657). The tallest person is 60 to 70% of the room's height (2767).
- **Style:** "it should be richly detailed but redrawn" (2779); the rooms follow the roofs, "i cana make the room art fits there istaed, because the room arts arent that great i think" (2775). The roofs' style is the sprite style, the rendering line of `v5/src/unitart/sprite-prompt.json`. This replaces big and bold (2652, 2660).
- **It must look good zoomed out and zoomed in** (2647). Contrast was the main fault of the first tries, then everything brown (2640); the colours are asked for in the prompt, never darkened by hand (2647). A room stands darker than its frame, the whole room, and the highlights and shadows on its edges stay (2655, 2660; code does this on the page, "Dark").
- **What each room is:** 53 buildings, six tiers of names and concepts, final ([place-rooms.md](../../docs/design/place-rooms.md), E-0648 `tiers.txt`); one short prompt a room, never overspecified (2251); a room is a place, not an event; background people few, small and not noticeable; at most one foreground item, in five rooms (2299).
- **No ceiling** (2301) and no beams in the frame either (2772). Windows and the outdoors are flat magenta (2498). No tier 5 or 6 room yet: tier 4's picture stands in (2444).
- **How a tier's things are drawn** (2824): from that tier's own concept picture, never from an earlier picture of ours; everything of a tier in one art style.

### What the frame now does to a room (from the page and its rules)
- The walls beside it are light and one material a tier: honey logs, brown fieldstone, grey blocks, white brick, white marble with gold, pale stone with emerald. The room must stand off from all of that.
- The walkway crosses its foot and a railing 94 of 720 high stands in front; there are walkers on it. Stairs stand before the wall between two rooms and cover its sides a little.
- Nothing hangs into it from above.

### Does not fit together yet: settle these first
1. **Colour.** place-art.md says no colour is assigned to a room (2213); E-0674's accepted look gave each room a dark wall colour of its own in the prompt (`styles.py` `WALL`: slate blue, wine red, indigo), "away from the facade's honey brown". With white frames from tier 4 on, that may need another answer.
2. **Never dark** (2333) against darker rooms behind the frame (2640, 2660). *Claude's reading:* paint them clear and vibrant, let the game shade them.
3. **Style against size.** Rich detail reads well close up, big and bold read well from far. The sprite style has three trials only (smithy, cookhouse, mage's study; the page's "Second floor's style").
4. **Tier 4's rooms inside the white and gold frames of tiers 5 and 6:** never looked at.
5. **The tier 1 rooms already drawn** (E-0648 `raw/final`, 66 above and 55 below the ground, some of them variants, 16:9, accepted at 2616) are placeholders by point 2652; keep none, some or all is the designer's call.
6. **The pages to correct after the answers:** place-art.md and scene-art.md still speak of 16:9 bays and Clean Cel B for rooms.

### Tools
- **See rooms in the frame:** `python3 fill.py <folder of pictures> --out <folder>` in E-0674 (a picture is named for its room, `smithy.png`, `prison-below.png`), or drop a picture on a room on the page. Tested with the finished frame on 2026-12-27 (`fillcheck.mjs`).
- **Draw:** E-0674 `queue.sh`, `draw.sh` (Codex, six at a time, about 70 s each); the words of the trials in `prompts/wide/`, made by `styles.py`, `wide.py` (who stands where).
- **Look:** Haiku reads pictures (concept art excepted); `neark.py`, `nearby.mjs`, `light.py`. Browser checks and heavy steps through `./heavy.sh`.

### How to begin (*Claude's proposal*)
Look at the concept pictures and at the trials in the frame; answer the six points above in one short proposal; then one room, drawn once, shown in the frame of tiers 1 to 4 at both zooms; then three very different rooms; bulk only on the designer's word.

## Result

Not started.
