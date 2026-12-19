---
id: E-0591
title: Portrait alpha with a final background instruction
date: 2026-12-19
status: done
type: lab
question: Does the revised v5 background instruction still yield four transparent cutouts and an opaque scene on the dragonkin example?
verdict: Version B yielded clear space around all eight faces and two opaque scene exports on the subscription. Verify on the next live redraw.
decisions: []
commit: 73c6b4aa4
---

## Question

The designer reported a painted grid in the portrait column. The live request already asks for transparency. In E-0585 the dragonkin N had no clear pixels after cutting, then E-0589 T succeeded. Use the same T subject with the revised v5 framing and final background instruction. Check the source and all four exports, keeping existing game artwork untouched.

## Setup

The latest v5 2.6 Sunburst High redraw had no clear pixels (alpha ≤20) in the rightmost 24% of the original PNG. The preceding two on the same setting had 30.2% and 24.3%. The request used `background: transparent` and PNG. Alpha values alone cannot identify a painted checkerboard or establish the cause.

Keep the E-0589 15° wording and Clean Cel B. A asks for tightly framed cutouts and ends with a separate background line including “No painted checkerboard.” B calls the whole sheet a transparent PNG game asset sheet, asks for isolated cutouts and describes an empty canvas with one painted rectangle. Use the dragonkin for A and B and Blidger for the second B. No changes to the scene description.

Run `python3 prepare.py` for [05A](05A.txt), [05B](05B.txt) and [01B](01B.txt). One built-in subscription call per prompt, native transparency on, no other inputs or rerolls. Save under `raw/pics/<id>.png`. Run `sha256sum -c sources.sha256`, `bash test.sh 05A 05B 01B`, `python3 -B ../E-0585-*/check.py` and `python3 measure.py`. No paid image or vision call. No save or artwork changes.

## Result

[Measurements](alpha.json) use alpha below 16 for both the right-hand bands and the four WebP exports. All three 1254 × 1254 sheets had one vertical divider and three horizontal lines and produced opaque splash exports.

| Prompt | Near-clear area per source portrait | Near-clear area per exported face |
| --- | ---: | ---: |
| Dragonkin A | 0% | 0–1.36% |
| Dragonkin B | 26.23–28.15% | 21.15–21.37% |
| Blidger B | 36.79–37.99% | 35.17–36.14% |

## Verdict

Use B in the v5 playtest (pt 1809). The earlier E-0589 T also worked on these subjects, so two successful draws cannot establish a lower failure rate. Check the next in-game source and cuts before extending the wording to other pipelines.
