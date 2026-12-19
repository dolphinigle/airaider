---
id: E-0583
title: Blidger with the short Shaded Mini style beside the four earlier sheets
date: 2026-12-19
status: done
type: lab
question: Does Blidger keep the proportions of the earlier Shaded Mini with the short rendering line and no “super-deformed”?
verdict: All 14 poses passed the cut. Idle overlap rose from 88.8% to 98.6%. Proportions await the designer.
decisions: []
commit: a2f451b29
---

## Question

The designer clarified “One merc with the shortened style, beside the earlier sprite sheets”. Use Blidger Rowanpelt. Compare Idle A first for proportions, then the rest of the animation for consistency. Judge the separate change to Idle B on its own.

## Setup

One new opaque Codex subscription sheet. Same template and Blidger splash as E-0580 B1, same character, kit, actions and order. Keep the 2.5-head target, omit “super-deformed” and the anatomy directions, use the proposed short style verbatim and the approved quiet Idle B (pt 1797). The new style remains a trial. No paid calls or vision checks.

The [original B prompt](../E-0580-merc-muscle-definition-in-four-full-sprite-styles-at-combat-/prompts/B1.txt) and [short E prompt](prompt.txt) use the same two files in the order in `sources.sha256`. Use the built-in image tool with transparent background disabled. Keep the unmodified output in `raw/cuts/E1/sheet.png`. Run `bash check.sh` on the saved run with the E-0580 cuts available. Uses the v5 cutter with AI and effects disabled, Playwright with Chrome, and ffmpeg.

## Result

The sheet returned 1414 × 1113 for a 1280 × 1008 request. All 14 frames passed without flags or canvas clipping. The five sets have 70 distinct frames. The two new idles each measure 321 px tall with a 19 px gap at the feet on the source sheet.

[Standing comparison](samples/idle.png) and [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) with a synchronized 7.04 s loop and both pose grids. A, B, C and D reuse E-0580. E is between B and C. The first pair fits each standing pose to the same height. The grids and loop use one scale per style across the 14 poses.

## Verdict

The intersection divided by the union of the two idle masks (alpha above 80 on the game canvases, no extra alignment) rose from 88.8% in B to 98.6% in E. E also changes the idle instruction. Use Idle A to judge whether Blidger keeps the compact proportions. Neither mask overlap nor a single draw establishes a head count or isolates the effect of “super-deformed”. No change to the production style.
