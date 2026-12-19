---
id: E-0589
title: Current unit portraits compared with a fifteen degree turn
date: 2026-12-19
status: done
type: lab
question: Does a slight turn help faces and muzzles read across all four expressions?
verdict: All twelve new portraits have transparent space. The designer approved the 15° turn toward image left.
decisions: [D-1103]
commit: e3dcca8bf
---

## Question

The designer asked “question: for face portraits, is it better to face forward like now or slightly tilted?” and “ok pls in parallel also demo that -- put in the same artifact as units before side by side”. On the method, “psl rmb the prompting instrucitons” and “(the prompting guidelines)”. Compare the current prompt with one extra direction on angle. Keep the shared style untouched.

## Setup

Use the saved E-0585 N output for each control. That prompt leaves the angle free. Use the Codex subscription for one new combined splash and portrait sheet per character. Hold the wording fixed except for the single direction in the right-column layout. Judge all four expressions and continuity between them.

## Reproduce

Run `python3 prepare.py` to build the three [prompts](prompts/). The script checks that the change is confined to one sentence in the portrait section. Use each without an image reference, transparency on, and save as `raw/pics/<prompt stem>.png`. No paid API or vision calls. Verify the saved originals and E-0585 controls with `sha256sum -c sources.sha256`. Run `bash cut.sh` and `node compare.mjs` for the v5 splash cutter, alpha checks, three paired boards and [expression loop](samples/faces.gif). Requires v5, Chrome, Playwright and ffmpeg. See the [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47).

## Result

All three 1254 × 1254 sheets supplied the expected dividers, an opaque scene export and four portraits. Near-clear area (alpha below 16) across the four new exports ranged from 28.0–29.6% for Blidger, 26.8–31.2% for the smith and 13.0–13.9% for the dragonkin. The E-0585 N dragonkin control had no near-clear area. The four-second preview holds each expression for a second.

## Prompt checks for the playtest

The [v5 regression tests](../../v5/test/unitart/parity.test.ts) check that the portrait sentence appears once in each layout and that the live sprite prompt keeps all 14 frames with the new Idle B (pts 1805–1807). On the saved Firoz, Veylan and Hedran fixtures, the sprite prompts went from 1,431–1,480 words to 859–907 with the same stored poses. New writing requests shorter poses too.

Rendering the offline prompts for 3,790 mercs and 1,513 thralls gave the same sprite text and the same splash text outside the portrait line as before. Each portrait column contained the approved sentence once. These checks used text only. The first live v5 redraw remains a visual playtest.

## Verdict

The designer preferred the turned portraits, verbatim, “ok the 15 degree is way, way better. pls record and save that.” Use the [tested sentence](prompts/01T.txt) across the four expressions on new unit sheets (D-1103 pt 1806). The control allowed any angle, and a fresh draw can also change identity details. The 15° value is a prompt target. The checks measured layout and alpha only.
