---
id: E-0573
title: Chunky Mini and C on the paid OpenAI API versus subscription
date: 2026-12-19
status: done
type: lab
question: How do three Chunky Mini sheets and three hand-inked C illustrations compare with their subscription originals on the game’s paid image path?
verdict: All six returned. Four of 42 API poses touched a cell edge. Both units yielded four transparent portraits each.
decisions: []
commit: ba80aa201
---

## Question

The designer, verbatim: "ok for the chunky mini can you demo like 3 spritesheets on openapi api instead of codex too" and "same for the earlier event / unit splashes. demo 3. we want few only since this costs $ compared to sub"

## Setup

Six medium images, one call each, no rerolls. Use the game’s paid image functions directly. E-0570 sheets 01, 05, 07 use the same magenta template and the same E-0567 splash reference pixels as the subscription run. E-0566 splash prompts 01C and 07C and E-0565 event 09C are text only. Keep this a comparison. No game art replaced.

## Result

[Side-by-side boards and synchronized poses](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). The game estimated $0.14795 from usage, including image inputs. See `receipts.json` for the model, sizes, per-call tokens, estimate and SHA-256 hashes. No extra vision or text calls.

| Sheet | Frames cut | Passed edge check | Flags |
|---|---:|---:|---|
| Blidger | 14 | 12 | Idle B and wind-up touch the edge |
| Dragonkin monk | 14 | 12 | Work A and wind-up touch the edge. Work A measures 88.1% of idle height |
| Wedding-dress maker | 14 | 14 | None |

All three API sheets came back at 1280 × 1008. The corresponding E-0570 Codex sheets passed 42 of 42 edge checks. Both API units returned 1024 × 1024 RGBA. The cutter found all three face separators in each. Each exported scene is opaque and all eight 256 × 256 WebP portraits span alpha 0–255. The pillory scene is a 1536 × 1024 RGB image.

## Verdict

Review the four edge contacts before using these sheets. A single draw per character cannot establish a failure rate or which rendering the designer prefers. No change to the default provider.

## Reproduce

From this folder, `bash check.sh` and `BROWSER_PATH=/usr/bin/google-chrome node compare.mjs` reuse local images and make no AI calls. The E-0570 review script reads the current folder’s cuts. The comparison uses a neutral backing for portrait transparency and scales wide attacks down in the loop.

The original six paid requests ran via `demo.mts` with the game’s own image functions on Node 22. The runner needs explicit paid authorization, the local environment and the `--paid-six` flag. It records each start in raw/ to prevent retries. Keep these results for future comparisons.
