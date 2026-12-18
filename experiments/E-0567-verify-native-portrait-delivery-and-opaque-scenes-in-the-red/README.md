---
id: E-0567
title: Verify native portrait delivery and opaque scenes in the redraw and offline prompts
date: 2026-12-19
status: done
type: lab
question: Does the cutter preserve the four transparent faces and deliver solid painted scenes after the portrait change?
verdict: All 28 faces kept native transparency and all seven painted scenes exported fully opaque. Sprite prompts stayed unchanged.
decisions: [D-1103]
commit: 9513e14de
---

## Question

Point 1787 adopts E-0566's native alpha. The old live cutter sent any PNG with alpha to the vignette layout. Verify that combined sheets use the full panel and actual portrait dividers while earlier cutouts and keyed sheets remain usable.

## Setup

Check the seven E-0566 C sheets through the live cutter without AI, the two v5 unit-art tests with stubbed requests, typechecking and E-0557's offline prompt check. No new image generation.

## Result

Run `bash experiments/E-0567-*/check.sh` with the seven E-0566 originals available. All seven sheets went through the full-scene cutter. Each had three horizontal cyan dividers. All seven splash WebPs were opaque throughout. Each of the 28 portraits was 256 × 256 with clear background pixels and foreground alpha of at least 240. None needed magenta keying.

The v5 typecheck and 34 tests across unitart-pipeline and unitart/parity passed. E-0557 checked 3,790 merc and 1,513 thrall prompts with unchanged sprites. Its first check also caught magenta clothing, so the test now checks the background instruction specifically. The E-0559 and E-0564 draw scripts passed shell syntax checks.

## Verdict

Check the painted panel independently. If at least 95% of pixels in the left half have alpha ≥ 240, use the full scene crop. This tolerates small opacity variations and leaves the old vignette path available. Preserve the portrait column's own alpha and key only legacy opaque strips.
