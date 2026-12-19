---
id: E-0586
title: Shaded Mini F across four mercs and two thralls before choosing the sprite style
date: 2026-12-19
status: done
type: lab
question: Does the F style work across the full moves of four mercs and two thralls?
verdict: All 84 cuts passed. Idle silhouette overlap ranged from 95.8% to 99.4%. The designer approved F (pt 1802).
decisions: [D-1103]
commit: a768d8988
---

## Question

D-1103 pt 1800. Before adopting F, does the same wording work across different builds, species and roles? Check the two quiet idle frames, combat and work.

## Setup

One subscription sheet per adult. Four mercs (Blidger, elf pixie-caller, Nordic smith, dragonkin monk) and two thralls (wolfkin bell founder and human dressmaker). Each sheet takes the positioning template first and its own proposed E-0585 splash second. The E-0570 poses keep their order with the quiet idle from E-0584. The designer approved F after the matched enemy trial in E-0587 (pt 1802).

## Reproduce

Run `node prepare.mjs`. Pass each [prompt](prompts/) verbatim to the built-in subscription tool with transparency off. Use the first file in `sources.sha256` as the template, then the matching unit’s N splash from E-0585. Keep originals under `raw/pics/<id>F.png`. No API, vision, reference scenery or live game changes. From the saved run use `sha256sum -c sources.sha256`, `bash cut.sh`, `node review.mjs` and `python3 check.py`. The preview code adapts E-0570 to six actors and a complete loop. Requires the v5 cutter, Playwright, Chrome and ffmpeg.

## Result

The [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) shows the [synchronized loop](samples/motion.gif) and all six labelled pose sheets. One scale per actor in each view. All sheets came back 1413 × 1113 for a 1280 × 1008 request. The game cutter found 84 distinct nonempty frames. All passed the cell edge checks without trimming or canvas clipping. The elf, smith and bell founder have extra cyan outer borders. The elf, smith and monk have work height warnings on the squat, bend and kneel respectively.

| Unit | Idle silhouette overlap |
| --- | ---: |
| Blidger | 95.8% |
| Elf pixie-caller | 96.4% |
| Nordic axe smith | 99.4% |
| Dragonkin monk | 97.8% |
| Wolfkin bell founder | 97.8% |
| Wedding-dress maker | 99.3% |

## Verdict

Idle A and B have similar outlines across all six characters, measured by intersection over union of pixels with alpha above 80 on the game canvases. This measures steadiness only. Judge gear, appeal and proportions from the pictures. Blidger has a different splash from E-0584. Use that earlier comparison for B, E and F with one fixed reference.
