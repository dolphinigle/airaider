---
id: E-0575
title: Clean cel B versus hand-inked C with native portraits and the pillory
date: 2026-12-19
status: done
type: lab
question: How does Clean Cel B compare with hand-inked C on the same unit and event across the five remaining settings?
verdict: All ten scenes exported opaque. The Clean Cel 2.6 Low and Medium requests returned no native clear space. High and the two other settings did.
decisions: []
commit: e01198348
---

## Question

The designer, verbatim: "also can you try cel clean too for the style." Then "All five columns, about $0.25 extra". Keep Chunky Mini on sprites. Compare the two illustration styles without changing the selected production style.

## Setup

Use E-0565 B on the E-0566 transparent portrait layout, and the original E-0565 09B event. Compare against E-0573 and E-0574. Keep the old event framing common to both sides of this test, including its historical simple-background wording. It is not a new production rule. Reuse the E-0565 Codex event. Generate Blidger once with native transparency on the subscription. Four Sunburst settings each take two paid requests, with no rerolls.

## Result

The [art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) compares B and C in five columns. All five Clean Cel units yielded four face files and a full opaque scene. All 20 portraits are shown as the game exported them.

| Clean Cel | Splash and faces | Pillory | Combined |
|---|---:|---:|---:|
| 2.6 Low | $0.027525 | $0.021775 | $0.049300 |
| 2.6 Medium | $0.046275 | $0.035815 | $0.082090 |
| 2.6 High | $0.055485 | $0.043015 | $0.098500 |
| 2.5 Medium | $0.015975 | $0.012145 | $0.028120 |
| Codex | Subscription | Existing | No additional API charge |

The eight paid draws cost an estimated $0.258010 using [standard rates](https://developers.openai.com/api/docs/pricing) and recorded usage. Together with E-0574’s $0.167330 High addition this is $0.425340 incremental. One draw per cell, no retries or vision calls.

## Verdict

In this sample the B 2.6 Low and Medium originals had minimum alpha 227 and 221 out of 255. Neither contained a genuinely clear pixel. After cutting, Low had 4.30–16.02% nearly clear pixels per face. Medium had 0% in three portraits and 0.39% in the shocked portrait. B High, 2.5 Medium and Codex and all five C versions had native transparency. See `alpha.json` for source and export measurements using alpha below 16. Check both the original and the exports before judging transparent edges. A single result per setting cannot establish a model or style failure rate. Keep C selected pending design review.

## Reproduce offline

Run `node prepare.mjs`, `sha256sum -c sub.sha256`, `bash check.sh`, `python3 alpha.py` and `BROWSER_PATH=/usr/bin/google-chrome node compare.mjs`. These reuse saved images, check prompt and PNG hashes and token pricing, and assemble boards. The authorized paid run used the game image client via `demo.mts --paid-eight` on Node 22. The Codex splash used the same text without image references and native transparency. C boards read the previously saved exports directly.
