---
id: E-0590
title: Four ways to draw the same mercenary Hold at three stages
date: 2026-12-19
status: done
type: lab
question: Which room shapes and depth make one mercenary company inviting and easy to read as it grows?
verdict: Four treatments at three stages. Low decorations hid up to 16% of the walker and tall ones up to 78% in the mockup. Style awaits review.
decisions: []
commit: 362075690
---

## Question

E-0588 varied the setting. Keep the mercenary company, daylight and room programme fixed per stage (pt 1808). Cross regular and irregular room shapes with clear and layered fronts. Can players pick out the three original rooms in the late game? Is a foreground worth keeping when a merc crosses the room?

## Setup

Use the [twelve prompts](prompts/) from `python3 prepare.py`. At each stage, A/B share a regular rectangular grid and C/D have varied silhouettes. A/C have an open front. B/D have recessed rooms, furniture in front of workers and a decorated walkway. The venue, colour cues, room list, figures, time of day and shared finishes use the same wording across each stage. One built-in Codex subscription draw per prompt, text only, opaque background. No paid calls or separate vision review. Save as `raw/pics/<prompt stem>.png`. Check the saved run with `sha256sum -c sources.sha256`. Run `node review.mjs` for image checks and [overview](samples/overview.jpg). See the [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) for all twelve at full size.

Run `node walk.mjs` for the [walk comparison](samples/walk.gif). Requires Chrome, v5 Playwright, ffmpeg, E-0586 cuts and linked v5 room and decor assets. Blidger crosses the same three tier 2 rooms with the same workers in each row. Use 82 frames at 12 fps. Count the walker pixels hidden by the foreground per frame, alpha above 127 on both layers. Divide by visible walker pixels before foreground placement. Take the maximum per row. This test isolates the walkway from furniture inside a room.

## Result

Twelve distinct opaque outputs. Eleven are 1672 × 941 and C early is 1717 × 916. The requested size was 1920 × 1080. Each painting is independent. Exact rooms, workers and floor counts can drift.

| Front of walkway | Maximum share of Blidger hidden |
| --- | ---: |
| Empty | 0% |
| Three low props, 29 to 34 px | 16.46% |
| Three tall props, 95 to 108 px | 77.96% |

## Verdict

For review, try D with low decoration in front of the path, taller pieces behind it and varied outlines on a common construction grid. Keep the worktable as a separate foreground only where a worker needs to stand behind it. Those are proposals. The walk uses an 88 px figure and six selected props. The artwork and heights both differ between rows. It tests overlap, leaving actual construction, combat and room recognition for play.
