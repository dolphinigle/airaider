---
id: D-1115
title: The stage built: one canvas module in v5/src/web/stage with the room stage, the unit effects and particles.js as its one source; Low, Medium, High settings; sound as named events
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-25
decided-by: claude        # implementation of the approved presentation (D-1103 points 175-292, presentation-plan.md "The build" items 3-4); the choices below are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0398, E-0399, E-0405]
sources: []
---

## Context

presentation-plan.md "Who builds what", the stage's row: E-0399's stand-in renderer (units from their sheets and effects reads, the six-phase beat, sweep bands, casts by form, bursts, shadows, auras, states, work impacts), the central particle system `particles.js` ("one source; every reader updated if it moves") and the E-0398 slice's room stage (sky by hour, weather by cover, curios with their aura, the walk) as one canvas module in `v5/src/web/stage/`, with Low/Medium/High settings (D-1103 point 195) and a dev page. The quest player (Run.tsx rebuilt) is built on it next. Stand-in looks; rebuilt at E-0397's quality later (point 236).

## Decision

**One module, React-free at its core.** `v5/src/web/stage/`: `stage.ts` (the Stage class: canvas, loop, timeline), `room.ts` (sky, light, weather, the room's picture, the curio), `actor.ts` (a unit from its sheet and read), `beat.ts` (the fight beat), `fx.ts` (the effect layers), `quality.ts`, `sound.ts`, `assets.ts`, and the thin React wrapper `StageView.tsx`. Its API is in the folder's README.md. Inputs are data: a LOCATION from the engine (`questLocation`, `locationOf`), the hour and the weather (`Quest.place`), actor sheets (`mercSheet(key)`, `foeSheet(type)`) and a list of `StageBeat`s (room, walk, spawn, remove, curio, check, attack, status, say, hour, weather, wait). The engine never imports it.

**particles.js lives in the stage, as the one source.** It moved from `docs/design/particles.js` to `v5/src/web/stage/particles.js` (git mv; two changes: an optional `emitters(sources, { rate, max })` for the graphics setting, and `itemGlow` caching its halo, part and lit part per frame instead of rebuilding them with blur filters every frame, same look). A `package.json` beside it (`{"type": "commonjs"}`) keeps it requirable by Node while v5 is an ES-module package; `particle-system.ts` imports it for its side effect and hands out `globalThis.Particles` with types. Every reader now points there: `tools/particles-read.mjs`, `tools/fx-read.py`, `tools/build-particles-page.py` (the Particle System page, rebuilt), `v5/scripts/port-locations.mjs` (re-run: locations.json unchanged), and the build scripts of E-0398 slice, E-0399, E-0400 and E-0401 (their own copies of the file stay as the snapshots those pages were built with).

**World scale.** Units and effects run in E-0399's world px (0.85 px a cm, a 180 cm unit 153 px tall), so every tuned number of the renderer carries over; the stage maps world px onto the room art's 1824 x 1024 px by one factor so a 180 cm unit is two fifths of the height (point 232). The walking line is the slice's 0.865 of the height. Squad slots from 0.37 of the width leftward, foe slots from 0.62 rightward; the curio at 0.78, its height by size (points 234-235).

**The room stage.** The hour is continuous (0-24), blended between the slice's four looks (night, morning, noon, dusk); a sheltered room feels 70% of the hour's tint and an indoor room 35% (point 202), and both keep their torches lit at noon. The room's tinted picture is a cached layer, redrawn only when the room, the hour, the weather grade or the size changes; a still sky is baked into it. Every weather kind of particles.js WEATHER is drawn by cover: outdoor over the scene, indoor only behind the picture (through its sky and windows), sheltered both (rain behind, drips in front; snow behind, a flurry at the openings), each with its grade; lightning flashes the sky and, outside, the scene. Breath shows on the units in a cold snap and in snowfall outside. The walk: the squad walks off the right, the room crossfades, the squad walks in from the left (point 201); foes and their pools stay until the walk (the fallen stay where they fell). Cast shadows by day outdoors only, none in fog, storm, gloom or sandstorm, a faint firelight shadow at night (points 253, 267).

**Checks.** The checker walks up to the curio, works it (the work loop, an impact by material on each down-stroke), then on a pass the curio crossfades to its opened state with a flash and loses its gold aura; on a fail the prop shakes and an optional word floats ("the lock holds", point 14). The stage cues `check-roll` when the work starts and `check-result` at the outcome, so the quest player can lay the odds bar and the needle over it.

**Fights.** `attack` beats run E-0399's plan unchanged in substance, with per-target hits (`dmg`, `hp`, `kill`, `outcome`) instead of one demo outcome, a `miss` outcome (no impact, a MISS tag), an `ability` name shown on use (point 165), HP bars with status pills over them (point 187), slow motion on a big kill (point 183), and a kill leaving its corpse frame. The next beat may start 420 ms after the hold ends; the linger's effects play on.

**Graphics settings (point 195).** Low: half resolution, 30 fps cap, 0.35 of the particles, no soft glows (item glow as the cheap lit look), contact shadows only. Medium: 0.75 resolution, 60 fps, 0.7 particles, glows, hard cast shadows. High: full resolution (capped at the art's 1824 px), uncapped, all particles, soft cast shadows. Soft auras and shadows are pre-blurred silhouettes cached per frame, never a per-frame canvas filter; the sweep band's scratch canvas covers only the band's box; no `shadowBlur` anywhere (a wide faint stroke stands in).

**Sound.** The stage plays nothing. It emits `{ name, kind: 'once' | 'loop-start' | 'loop-stop', volume?, muffled? }` with names from E-0405's sounds.json: footsteps by ground (`stepSound`), swings, shots, casts by element, hits by material and tier, crit, miss, kills, debuffs, check sounds, the place's ambience loop (`amb-*`) and the weather's (`wx-*`, muffled indoors), thunder as a one-shot `wx-storm`.

## Consequences

- Measured on the dev page in headless Chromium with a software canvas, in a 1920 x 1200 window. The figure is the stage's own step and draw per frame, with a pixel read forcing the raster, over the whole demo (walk, two checks, a fight with an item glow, two kills). Low: 3.8 ms average, 12.3 ms worst, 30 fps capped. Medium: 6.0 ms average, 16.8 ms worst, about 58 fps. High: 8.8 ms average, 24.9 ms worst, about 56 fps. A night storm at High runs about 15 ms. The worst frames are the fight's. Three fixes brought High's fight frames down from 46 ms and its item-glow frames from 280 ms:
  - the sweep band's scratch canvas covers only the band;
  - no `shadowBlur`;
  - a still sky is baked into the cached room layer;
  - the item glow is drawn on a 260 px copy of the frame;
  - particles.js's `itemGlow` caches its halo, part and lit part per frame (the look is unchanged).
- The quest player builds `StageBeat`s from the sim's events and lays its DOM overlays (the needle, cut-ins, the boss intro, the loot flight, the bag) over the canvas with `stage.screenPos(id)` and the cues.
- Left for later: the boss's full-screen intro, cut-ins and the hoard opening (quest player overlays), loot popping from its source, the homecoming, posters and the briefing stage, work-pose effects in the base (point 255), the sounds themselves, and the effects rebuilt at E-0397's quality.
