---
id: E-0576
title: Add Sunburst 2.5 High to the six-column comparison
date: 2026-12-19
status: done
type: lab
question: How does Sunburst 2.5 High compare in the same sprite, Clean Cel and hand-inked illustration tests?
verdict: The 2.5 and 2.6 High estimates matched across five draws. All 14 poses and four Clean Cel faces passed.
decisions: [D-1103]
commit: 708d8fb3c
---

## Question

The designer, verbatim: "ok i think clean cel is really the best now. ok pls record: we use codex sub whenever we can, and for the in-game option provide both gpt image 2.6 and gpt 2.5 in all low/medium/high. Add gpt 2.5 high to the artifact now."

## Setup

One paid 2.5 High request per existing panel. Match the saved 2.5 Medium prompts and reference hashes. Blidger’s sheet is shared by both styles. Each illustration style gets Blidger’s combined splash plus faces and the pillory. Preserve the historical event wording for this comparison only. No rerolls.

## Result

The [six-column comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) places 2.5 High between 2.5 Medium and Codex. See `receipts.json` for usage, hashes and cost estimates using [standard rates](https://developers.openai.com/api/docs/models/gpt-image-2.5-sunburst).

| Image | 2.5 High USD |
|---|---:|
| Chunky Mini sheet | $0.068550 |
| Clean Cel splash and portraits | $0.055485 |
| Clean Cel event | $0.043015 |
| Hand-inked splash and portraits | $0.055625 |
| Hand-inked event | $0.043155 |

All five requests cost an estimated **$0.265830**. The selected styles cost $0.167050 together. All 14 frames cleared their cell edges. Both units yielded four faces and an opaque scene. Clean Cel gave four transparent backgrounds. Three hand-inked portraits retained background, with minimum alpha values of 95, 118 and 158.

## Verdict

The designer selected Clean Cel B for illustrations (pt 1793), keeping Chunky Mini for sprites. Use the Codex subscription whenever possible. In play both Sunburst models offer all three qualities. 2.5 Low was outside this drawing comparison. Matching usage for these five images does not establish equal visual quality.

## Reproduce offline

Run `bash check.sh` and `bash compare.sh` with local files from E-0565 through E-0575. The first runs the game cutter without AI. The second verifies hashes and prices, then reuses both earlier board scripts with `--with-25-high`. The original paid command used Node 22 and `demo.mts --paid-five`.
