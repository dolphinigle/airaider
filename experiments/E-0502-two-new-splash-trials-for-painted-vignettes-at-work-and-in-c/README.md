---
id: E-0502
title: Two new splash trials for painted vignettes at work and in combat
date: 2026-12-11
status: done
type: lab
question: Can subscription image generation render useful painted splash vignettes with true transparency in the existing full-body-and-four-faces layout?
verdict: Both vignettes rendered with true transparency and clean cuts; two visual fade holds retained; samples delivered on a ChatGPT Page
decisions: [D-1254, D-1255]
commit: 08eb42284
---

## Question

After asking for authored vignettes in most shared splash concepts, the designer paused the broad table pass: "actually" / "can you test first" / "if vignettes work". Test a working smith and a combat action with differently sized painted setting fragments before proceeding. Existing game art remains unchanged.

## Setup

At most two new splash-and-four-faces source calls through the Codex built-in image tool on the ChatGPT subscription, no paid API, sprite sheets, art installs, bulk run or automatic rerolls. Included subscription usage is not separately API-billed; weekly usage attribution is unknown. Sol prepares and draws; a separate Sol cold-reads the exact prompts first. Freeze fresh specs, prompt files, source hashes and receipts in raw/vignette-pilot-v1, outside every previous art run.

The accepted painted splash style stays unchanged, without sprite ink. Use the shared D-1103 point1400 vignette and last Background wording: a partial painted place fades out to transparency before the splash edges, including the complete character and useful objects; four portraits remain separate and have no scenery. Compare one forge scene and one larger combat setting fragment. Do not add a fully opaque rectangular room backdrop.

Check native alpha, separator margins and crops in code, retain the uncut PNG and exact cropped pixels, and prepare neutral-background composites labelled as previews. Each generated version gets at most one combined Luna-medium subscription read covering all relevant vignette visibility, scene/pose/prop fit, full-body/face readability, portrait isolation, actual transparency and clipping questions. No separate face or splash-quality round. Save the exact reviewed views, policy, request and receipt. Stop on provider refusal or ambiguous outcome; no retries or fallback spend.

## Result

Both new sources were delivered from exactly two subscription image calls, no sprite requests, rerolls or runtime art replacement. The frozen plan SHA is 94420fcc747f7664dd77841a627f81524a1dba9ec76d7b5c6a531109d377bf6e. Both native images are 1199×1312 RGBA. The exact final prompts were independently cold-read before drawing: forge 807 words, SHA a4cb523b082f3484564d7c876ecb820c16d70f6f6639f582119e46ecffae1862; fencing 766 words, SHA ce245eec2ac48d3f80be37ad07e1e4281066cc5cb7bb04224cd784ff4ab984a7. The extra forge-westerner preparation was unused and made no request. Both trial subjects are adult male Catkin; this tests two compositions, not all kin/gender combinations.

| Sample | Authored setting | Measured result |
| --- | --- | --- |
| catkin-man/thrall-smithing-3 | Smithing hammer impact, anvil, hanging swords and forge corner | Layout/cut pass; 20.984% of left panel exactly clear; 3px divider-side clearance |
| catkin-man/two-handed-graceful-6 | Two-handed sweeping-cut recovery in a painted fencing hall with window and bench | Layout/cut pass; 37.254% of left panel exactly clear; 32px divider-side clearance |

Exactly one Luna-medium combined read per source checked action, full figure, painted style, vignette, portrait separation and alpha. Request lengths were 201 and 185 words. Both reads accepted figure/action/setting/portraits/style and held fade, describing opaque gray fields. Native edge alpha contradicts the opaque-field explanation: raw perimeter maxima are 2/2/1/12 for forge and 5/6/1/0 for fencing (top/bottom/left/divider-side, out of 255). The portrait columns contain 43.072% and 33.993% exactly clear pixels. The middle-alpha 1–249 bands cover 7.773% and 9.171% of the left panels, respectively. Retain both visual holds; do not silently rewrite their verdicts or rerun vision. The forge's small clearance remains a practical limitation.

The complete [ChatGPT Page](https://chatgpt.com/space/page_d0d6b018ad6c8191ba576be24900c2b3) contains both exact alpha crops, their gray-background previews and links to both full native sources including faces. All six upload references confirmed access; four images and both source links were verified in saved Page content. No browser-preview tool was available. raw/vignette-pilot-v1/page-receipts.json preserves the uploaded file hashes and readback. The local index.html/gallery-validation.json retain exact views and receipts; pilot-completion.json summarizes the run. The separate vignette-field plan arrived after freezing; neither input was changed mid-run.

The live prompt contract was captured in E-0501/raw/live-prompt-render-v3. Typecheck and focused unitart parity/check tests passed 17 cases, with an earlier wider 52-case stub suite passing. Source/style/face/grid/ink/effects checks accompany that capture. E-0501's broader catalog remains a draft despite these two samples.

## Verdict

The subscription workflow can draw a readable painted forge and larger hall vignette with real transparency in the existing layout. The visual fade holds remain unresolved as review results, while source alpha rules out their claimed opaque outer rectangles. The designer viewed the Page and accepted the samples: "looks good. if the vignette can be slightly larger (covering almost everything except the edges) would be good too". D-1256 records the full table update and separate pose/vignette columns. Existing game art is unchanged, and this result does not mark the whole catalog reviewed.

## Next

The designer accepted the Page and resumed broader table authoring under D-1256; no bulk generation was requested. Keep the paused draft, separate pose/setting fields, existing art and frozen receipts; integrate the other session's canonical vignette field on future preparations.
