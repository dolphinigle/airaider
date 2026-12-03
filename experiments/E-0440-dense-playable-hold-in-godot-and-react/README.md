---
id: E-0440
title: Dense playable hold in Godot and React
date: 2026-12-03
status: done
type: lab
question: Can both desktop clients keep a populated hold legible and make the same staffing change easy to play?
verdict: "Both holds passed the same staffing interaction with twelve painted rooms and 24 crew. The player can compare them directly."
decisions: []
commit: ba58fd0fe (shared fixture and prepared art)
---

## Question

The designer tried both E-0438 fights and said “ok tried both, really feels the exact same? i think can you mock a dense hold screen then”. Compare the management interaction with the same roster and illustrated rooms. The room paintings build on E-0430. The previous trial left a crowded hold open. The designer judges which version feels better.

## Setup

One prepared week. Twelve rooms, 24 crew, room capacities and four stock forecasts. These names, rates and stockpiles are disposable fixture choices for exercising the screen.

From this folder, run `./play.sh godot` or `./play.sh web` on the Ubuntu desktop. Both use the local toolchains installed for [E-0438](../E-0438-v6-ubuntu-engine-comparison/README.md). For a new clone on this machine, link the shared experiment data with `node tools/rec.mjs links` from the repo root and install the E-0438 toolchains if needed. The launcher prepares reduced-size preview textures from the same installed hold and unit art for both clients.

### Try the same staffing decision

1. Open Hunter’s Lodge and filter the roster to available crew. Find Iona and assign her. The lodge goes from one worker to two. Across the hold, the weekly food forecast rises from −4 to +1.
2. Move Iona to the Farm. The lodge loses her, the farm fills its third slot and the food forecast falls to −1.
3. Release Iona. Food returns to −4 and four people are available. Reset to restore the initial selection and roster.

The stockpile stays at 26 food while the player plans. These commands revise the next week's production. The mock opens directly on this staffing screen and starts fresh on every launch.

## Result

Both clients showed 12 populated rooms, 24 roster entries and four stock forecasts at 1280 × 720. Both completed the staffing sequence above on the Ubuntu desktop, updated the visible postings and production together, refused a transfer into a full room and scrolled to the final crew member. Godot passed 27 checks using Godot mouse, wheel and keyboard events. Electron passed 22 checks using Chromium input events through the rendered React controls over the PixiJS canvas. Each harness targets coordinates of live controls and saves window captures. Bulk results live in `raw/desktop-godot/` and `raw/desktop-web/`.

The first web screenshot showed that Pixi covered the room names and counts even though all the control bounds and hit tests passed. Giving the grid a higher stacking order than the canvas fixed it. The final native captures are [Godot](samples/godot.webp) and [React/PixiJS](samples/web.webp).

To reproduce the Godot checks, run `HOLD_SMOKE_DISPLAY=1 HOLD_SMOKE="$PWD/raw/desktop-godot/result.json" ./play.sh godot`. For Electron, create `raw/desktop-web` and run `HOLD_SMOKE="$PWD/raw/desktop-web/result.json" flock /tmp/airaider-heavy.lock ./play.sh web`.

## Verdict

Both stacks support this size of hold. Each gives the designer the same staffing choice to try. This exercise covers usability at one screen size. Development speed and frame time were outside the measurement.
