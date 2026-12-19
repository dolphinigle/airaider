---
id: E-0588
title: Four Hold concepts at early middle and late game
date: 2026-12-19
status: done
type: lab
question: Which architecture makes a three-room Hold feel like the beginning of a place worth building and keeps its rooms distinct at late game?
verdict: The twelve paintings vary the setting. The designer wants four treatments of the same mercenary company instead.
decisions: []
commit: e3dcca8bf
---

## Question

The designer, verbatim, “ok lets start with the hold. in particular, how it looks at leary game, mid game, late mgae. so three per.” Compare whole environments before drawing the room set. Look for one recognizable home at all three scales, legible workplaces and a reason to want the next floor.

## Setup

Each direction gets one early, one mid and one late view. Side-on, no UI. Use the v5 opening trio, five columns, right gate, room walks, stairs and underground growth as anchors. See D-1197, D-1204, D-1220, D-1225, pts 1439, 1802 and 1804. Use E-0428 and E-0430 as construction history, E-0585 for the finish. Treat the later sections as illustrative builds. No changes to placement rules.

## Reproduce

Run `python3 prepare.py` from this folder to build the [prompts](prompts/) with the shared Clean Cel block and Shaded Mini F for the small figures. Each of the twelve images was one text-only Codex subscription call, transparency off. No style references, paid API calls or vision reads. Save each original under `raw/pics/<prompt stem>.png`. Verify the saved run with `sha256sum -c sources.sha256`. Run `node review.mjs` with Playwright and Chrome to check sizes, uniqueness and alpha and build the [comparison](samples/overview.jpg). The [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) has the full set.

## Result

All twelve calls returned distinct opaque 1672 × 941 images for 1920 × 1080 requests. The columns compare a starting company, a growing hall with cellars and a late fortress. Each row keeps a landmark, terrain and material palette across the prompts.

| Direction | Setting | Recurring motif |
| --- | --- | --- |
| A · The Red Stag | Alpine pass | Antlers and red cloth |
| B · The Sun Gate | Maritime hill | Cobalt and a sun disc |
| C · The Hollow Oak | Ancient forest | Oak leaves and amber lamps |
| D · The Black Bell | Basalt ravine | Brass bell and furnace light |

## Verdict

The four settings changed scenery, architecture and palette together while prescribing the same rectangular rooms and walkway. That left the designer’s questions about shape, depth and room recognition unanswered (D-1103 pt 1808). Keep these as setting studies. For the [next comparison](../../docs/design/scene-art.md#for-the-rooms-when-they-are-redone), use one mercenary company at all three stages. No setting was selected.
