---
id: E-0593
title: A modular Hold screen with real moving workers
date: 2026-12-20
status: done
type: lab
question: Can the Hold look inhabited with reusable empty rooms, optional foregrounds and separate in-game workers?
verdict: Four reusable backdrops cover five slots. The farmer walked to the Mess Hall after unassignment without a room redraw.
decisions: []
commit: 249065c1c
---

## Question

E-0592 painted people into each scene. The designer, verbatim, “acn you make them actually realistically done? having custom arts with mercs etc for each room is not realistic”. Start with v5 itself. Keep characters independent of the building art. Show a worker leaving a post while the room stays intact.

## Setup

Six built-in Codex subscription calls, one per [prompt](prompts/), no reference images or paid calls. Use opaque backgrounds for the rooms and native transparency for crops and bench. Save each original to `raw/pics/<prompt stem>.png`. The six files stay in experiment storage. The live game and assets are unchanged.

From this folder run `python3 prepare.py`, verify the saved run with `sha256sum -c sources.sha256`, then `../../v5/node_modules/.bin/tsx fixture.mts` and `bash run.sh`. Requires the linked v5 media, Playwright, Chrome and ffmpeg. The scratch Vite uses 5199, its own cache, no file watching, AI off and /ai/ blocked. The fixture uses seed 7 with additional mercs from 17 and 43, seeded supplies and a week chosen for the worker’s destination. It is a constructed game state, not a played save. The old hold-life fixture’s Library assignment fails with current skills. This test assigns through the current engine.

The page loads v5. [layers.js](layers.js) swaps only room pictures in this browser and inserts crops and a bench between the posts and the walkway. The two vertically adjacent Dormitory slots display complementary halves of one picture. Its 965 × 1629 output was fitted to 480 × 540 world units, so its proportions are approximate. Neither actual slot size nor click targets change. Other buildings, the stairs, control panels and characters are the existing v5 ones.

## Result

Week 19, eight independently rendered mercs, ten occupied slots and one open. The [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) shows [current](samples/baseline.jpg), [preview](samples/modular.jpg), [labels off](samples/no-labels.jpg) and a closer view of [empty rooms](samples/rooms.jpg), [workers](samples/workers.jpg) and [foregrounds](samples/foreground.jpg). The stills use the same 1920 × 1080 view, one zoom step out. For the details we fixed the camera on four adjacent rooms. The crop and bench sources had 48% and 52% near-clear pixels respectively.

In the [recording](samples/walk.gif) the farmer leaves work through the real Jobs screen’s bench action and [arrives upstairs](samples/arrival.jpg). The clip omits the menu and speeds up the crossing. Code checks confirmed a walker, stair use, a change from work to leisure and matching room coordinates at both ends. The final feet are within two pixels of the Mess Hall floor mark. The 64-frame GIF repeats.

## Verdict

The same room and foreground assets survived a roster change with no extra drawing. The designer rejected prototype art for the concept review (pt 1813). Keep this as a feasibility test only. See [E-0594](../E-0594-four-painted-v6-hold-screens-built-around-reusable-rooms/README.md) for the new paintings. The preview does not implement new building rules, hands gripping objects, assigned seating or a special animation per building.
