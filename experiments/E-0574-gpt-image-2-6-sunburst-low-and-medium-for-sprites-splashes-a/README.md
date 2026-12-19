---
id: E-0574
title: GPT Image 2.6 Sunburst at Low, Medium and High with Flare controls
date: 2026-12-19
status: done
type: lab
question: At the same token rates, what does a matching image cost on 2.6 Low and Medium versus 2.5 Medium, and how does each draw cut?
verdict: The designer found Codex subscription quality almost identical to 2.6 Sunburst High. The actual subscription model and setting remain unconfirmed. Flare and Sunburst matched on all six costs.
decisions: []
commit: 4699d74f2
---

## Question

The designer, verbatim: "can you try gpt 2.6 low and medium too" and "then put the $ estimates for each too" and "actually i noticed 2.6 price is now same with 2.5".

## Setup

Reuse the three E-0573 requests for Blidger’s Chunky Mini sheet, Blidger’s C splash with faces and the pillory event. Use GPT Image 2.6 Sunburst at Low and Medium. The designer added "also try flare and sunburst. apparently flare is cheaper?" Repeat the same six draws on 2.6 Flare. Twelve paid images maximum, no retries. Verify all prompt and reference hashes against the saved receipts before sending. E-0462 found trouble with transparent sprites, so keep the opaque sheet on magenta as in E-0573. The portraits use native transparency.

## Result

The [art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) shows the four matched draws per subject, the four exported expressions and the synchronized 14-pose comparison. Each price is for one request. Both 2.6 variants returned the same usage for every matched pair.

| Sunburst unless specified | Sheet | Splash with faces | Event | Total |
|---|---:|---:|---:|---:|
| 2.5 Medium, E-0573 | $0.034800 | $0.016115 | $0.012285 | $0.063200 |
| 2.6 Low | $0.045210 | $0.027665 | $0.021915 | $0.094790 |
| 2.6 Medium | $0.060750 | $0.046415 | $0.035955 | $0.143120 |
| 2.6 Flare Low | $0.045210 | $0.027665 | $0.021915 | $0.094790 |
| 2.6 Flare Medium | $0.060750 | $0.046415 | $0.035955 | $0.143120 |

The twelve new calls total $0.47582 at standard rates before discounts. [OpenAI 2.6 rates](https://developers.openai.com/api/docs/pricing) and [2.5 Sunburst rates](https://developers.openai.com/api/docs/models/gpt-image-2.5-sunburst) were $5 per million text input tokens, $8 per million image input tokens and $30 per million image output tokens. The 1280 × 1008 sheet took 736 text and 2,480 image tokens in all five cases. The output varied from 376 tokens on 2.5 Medium to 723 on 2.6 Low and 1,241 on 2.6 Medium.

All 56 sprite frames cut. Flare Low’s wind-up and attack touched cell edges. The other 42 frames across the three remaining sheets passed all checks. All four 1024 × 1024 units yielded a full opaque scene and four transparent portraits each. Every unit had three visible portrait separators. The left panel measured 763 px wide after cutting on both Sunburst draws, 683 on Flare Low and 660 on Flare Medium. The difference matters for setting detail and how much space the portraits take. The event used a 1536 × 1024 opaque canvas.

## Verdict

The designer on the five-column comparison (E-0574 and E-0575), verbatim: "ok pls record, dcodex sub is very likely to be 2.6 sunburst high. almost identical quality"

The designer considers 2.6 Sunburst High the likely setting behind the Codex subscription based on visual quality. E-0462 left the actual model and quality unresolved. The comparison supplies a visual reference only. The recorded High prices apply to the direct API calls.

At either quality, switching between these two 2.6 variants saved nothing on this set. Quality and the model generation changed token counts. The sample is one draw per treatment. The designer ruled out Flare (D-1103 pt 1792). Keep the production default unchanged.

## Sunburst High extension

The designer, verbatim: "can you add sunburst high too for comparison" and "(and record the price)". Do the same three subjects pass the cutter at 2.6 High, and how does the price compare to Medium? Repeat the original requests with only quality changed. Record input and output usage and estimate the standard price per image. One draw each, no rerolls.

The three High requests cost an estimated **$0.167330** at [standard rates](https://developers.openai.com/api/docs/pricing), compared with $0.143120 for 2.6 Medium, a 16.9% increase. No rerolls. The 14 poses cleared every cell edge, the exported scene was opaque and the four 256 × 256 portraits each had alpha values from 0 to 255.

| High image | Text in | Image in | Image out | Estimated USD |
|---|---:|---:|---:|---:|
| Sheet | 736 | 2480 | 1501 | $0.068550 |
| Splash and portraits | 589 | 0 | 1756 | $0.055625 |
| Event | 399 | 0 | 1372 | $0.043155 |

The authorized extension used `demo.mts --paid-high-three`. The High cut has ID 05. The price and hash checks in `compare.mjs` cover all 15 calls.

## Five columns on the art Page

The designer, verbatim: "can you add a side by side for: 2.6 low, 2.6 medium, 2.5 medium, codex sub." Then "we are ruling out flare, since it costs the same and the quality is lower."

Run `BROWSER_PATH=/usr/bin/google-chrome node side-by-side.mjs` for the remaining comparison. High was added after 2.6 Medium, before 2.5 Medium. Use Sunburst for all four paid columns. The subscription column uses Blidger’s E-0570 poses, E-0567 exported splash and faces and E-0565 event 09C. Each event detail uses a central square covering 60% of the shorter edge. The GIF steps through all 14 frames in sync. This display pass uses the saved files with zero additional API calls.

## Reproduce offline

Run `bash check.sh` and `BROWSER_PATH=/usr/bin/google-chrome node compare.mjs` here with the saved originals. They run the game cutter without AI, assemble the comparison, verify the output hashes and estimated prices and rebuild `receipts.json`. The cutter uses a fixed 180 cm for all comparisons. IDs 01 to 04 are Sunburst Low, Sunburst Medium, Flare Low and Flare Medium.

The authorized paid runs used Node 22 and the game client with `demo.mts --paid-six` once per model, adding `--flare` on the second run. Each request leaves a start record to prevent duplicate spend. No new text or vision requests.
