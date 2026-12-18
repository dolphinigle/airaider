---
id: E-0568
title: Pillory Hall and Watchtower art: building, rooms and chibi
date: 2026-12-18
status: done
type: sim                 # sim | playtest | lab | judge | research
question: Can the free Codex subscription draw the full art set of two new buildings to match the hold, with no paid Batch run?
verdict: Yes, free; small sheets for icons and building tiles, but each room tier drawn alone (1672x941) with its small sheet as the reference, since the subscription caps a sheet near 1536 wide
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 1788 adds Pillory Hall and the Watchtower. E-0476 drew the Port's set on paid Batch. Can the free Codex subscription (art.md section 7) give two buildings a full set that matches the hold?

## Setup

`gen.mjs` writes E-0476's prompts with two new rows. `run.sh` draws the building, room and chibi sheets, `run-tiers.sh` each room tier alone with its building's small sheet attached (`draw.sh`, E-0553's call), `cut.py` cuts and installs. The Watchtower's above-ground sheet came out 3:1, so its tiers used the below-ground sheet.

## Result

32 pictures, no refusal, no cost, no re-roll, 47 to 91 seconds each. The room sheets came at 1536x1024, about 500 px a room: too small for a room shown full screen. Alone, each tier came at 1672x941, cut to the hold's 1520x855. Haiku read all pictures once: no fault in the 24 rooms; a fire or brazier touches the frame in `building-pilloryhall-t1`, `-t2` and `building-watchtower-t4`. Its light positions (`particles.json`) are in the hold's `particles.json`.

## Verdict

Yes. Use the sheet as the reference, then draw what is shown large on its own.
