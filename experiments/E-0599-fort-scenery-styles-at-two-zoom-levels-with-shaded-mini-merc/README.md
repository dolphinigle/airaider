---
id: E-0599
title: Fort scenery styles at two zoom levels with Shaded Mini mercs
date: 2026-12-20
status: done
type: lab
question: Which scenery treatment suits Shaded Mini F both at a distance and up close?
verdict: Gouache gave all three walk frames the strongest median edge contrast at the gate. Finish choice open.
decisions: [D-1103]
commit: 45409fd9b
---

## Question

Pt 1825. Which treatment keeps the busy fort readable while making the real mercs feel at home at street level?

## Setup

Use both accepted E-0598 concepts as A. Change the scenery rendering only. Compare all five at both scales, then compare the same E-0586 game cuts at the gate.

Run `node prepare.mjs` for the [prompts](prompts/). The style line is the only change per view. A uses both original E-0598 PNGs and prompts. B–E each use two independent text-only Codex subscription generations with transparency off. Request 1920 × 1080, save to `raw/pics/<letter><view>.png`. No paid API or extra vision. Keep the original sprite instructions in both prompts. The paintings can differ in placement, architecture, crowds and interface details.

Use `sha256sum -c sources.sha256` for the saved inputs, then `node review.mjs` and `node contrast.mjs` with v5 Playwright and Chrome. The review copies put the same three E-0586 walk frames over every close view. Backgrounds and the rest of the figures are painted. The full fort is shown as drawn.

## Result

[Hold Page](https://chatgpt.com/space/page_c2936b5e4e7081919cb3a209146dc570) · [Five pairs](samples/index.jpg) · [Same three walk frames](samples/gates.jpg)

Ten distinct opaque 1672 × 941 paintings including the two originals. Eight new PNGs total 29,292,168 bytes. All three silhouettes fit inside the gate crop without intersecting each other.

| Scenery | Whole Hold | Street | Blidger | Elf | Dragonkin |
|---|---|---|---:|---:|---:|
| A · Clean Cel | [A1](samples/A1.jpg) | [A2](samples/A2.jpg) | 74 | 119 | 113 |
| B · Bold Cel | [B1](samples/B1.jpg) | [B2](samples/B2.jpg) | 99 | 137 | 126 |
| C · Gouache | [C1](samples/C1.jpg) | [C2](samples/C2.jpg) | 117 | 148 | 127 |
| D · Ink Print | [D1](samples/D1.jpg) | [D2](samples/D2.jpg) | 99 | 135 | 82 |
| E · Painted Miniature | [E1](samples/E1.jpg) | [E2](samples/E2.jpg) | 73 | 144 | 121 |

Numbers are median absolute differences in luma on a 0–255 scale between the sprite edge and the scenery three pixels outside it. The script samples the outer opaque pixels along rows and columns, skipping edges still translucent at the outside point. Counts per painting are 513, 466 and 543. This is a local comparison of these specific street positions. Gate size and local light can dominate the result.

## Verdict

Start with C for how clearly the mercs stand out and B for a closer match to their cel shading. Check the overview for room recognition. The designer chooses the finish. Clean Cel B remains the shared illustration standard and Shaded Mini F stays fixed. The letters on this board are local to this experiment.
