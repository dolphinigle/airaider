---
id: E-0503
title: splash vignette trial: does the splash prompt draw a fading partial background
date: 2026-12-11
status: done
type: lab
question: Does the splash prompt's new Vignette line (D-1103 point 1400) draw a partial background that fades to transparent and passes the cut's checks?
verdict: Yes, 6 of 6 (Mara Pinc): a forge vignette fading out, faces clean, the cut's edge checks pass; the large line fills 63-76% of the splash part (was 59-63%), margins down to 3-7 px
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-11): "remove the no scenery rule", "its fine to even draw the room they are in", "vignette is good and desired", then "test first" before splitting the vignette into its own field. A full-rectangle background, scenery touching the edges or the faces getting scenery would mean the prompt needs more.

## Setup

`trial.mts` (run from `v5`: `npx tsx ../experiments/E-0503-*/trial.mts`): Mara Pinc's (c554) two logged splash prompts from the play folder's `saves/ai-calls.jsonl` with the Background line swapped for the Vignette and Background lines prompts.ts renders at commit df9331212; gpt-image-2.5-sunburst, quality medium, transparent, one image each ($0.018 each). a: the designer's own mid-work pose (names a rack of restraints); b: the AI's first combat pose (no place). `read.py`: one Haiku read each on mid-grey (cut.py's `haiku`). Then `server/unitart/cut.py <run> 190 --no-ai --no-fx --part splash` for the code checks. Images in `raw/` (gitignored).

## Result

Both drew a vignette: a: "a blacksmith's forge workshop", stone oven and props that "fade out and break off before the edges, leaving grey around them"; b: "a blacksmith's forge with an anvil, fire, and weapon rack" (the prompt's "else a place that fits them" worked from a combat pose). Faces clean in both. Haiku said b's fire and forge reach the left and bottom edges; the cut's measured check disagrees: edges 0 px on all four sides, margins top 98, bottom 69, left 15, right 26 px (a: 57, 70, 21, 7), splash pass in both. The designer has the two images.

**Round 2 (D-1103 point 1401; the designer: "vignette looks good. can be even larger though", then "id liek to see like 4 samples").** `trial2.mts`: the large Vignette line as prompts.ts renders it at point 1401 ("large, filling most of the splash part behind the whole figure, that fades out to transparent only near the edges of the splash part, never a hard-edged rectangle"), on both poses, each with `DEFAULT_VIGNETTE` (a look written before point 1401) and with a written one (Claude's: a2 "a cramped fort smithy: the glowing hearth, a soot-black anvil and a rack of finished collars and chains"; b2 "a stone forge yard at dusk: a quench barrel, a stack of iron bars and a weapon rack"). Four images, $0.072. Drawn share of the splash part (alpha over 16, the 730 px left of the line): round 1 a 63%, b 59%; round 2 a1 76%, a2 74%, b1 63%, b2 64%. The cut's check passes all four, margins tighter (a2 top 7 px, b2 right 3 px). Haiku (`read.py a1 a2 b1 b2`): a forge each time, fading before the edges, faces clean. The designer's page: claude.ai/artifact/5C4rYQSAwHzKHXb3YvVTFc.

## Verdict

The Vignette line works as written; no prompt change needed. The splash keeps passing the edge checks with scenery in it.

## Next

A separate splash vignette field (the writer names the place, the player can edit it) is the designer's open question.
