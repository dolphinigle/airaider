---
id: E-0483
title: Merc look correction pilot with painted splashes and distinct magenta sprite poses
date: 2026-12-10
status: running
type: lab
question: Can eight corrected merc looks retain the painted splash style and show clear, purposeful differences across their sprite poses?
verdict:
decisions: []
commit:
---

## Question

The designer, verbatim: "compacted. realign yourself and update main to latest. then im going to ask u to pilot the merc looks fix again, there were a big style mistake. specifically, your splash was using the "strong outlien" style but its updated not to since it clashes. the poses also have some redundancies and stuffs? so pls check, then pilot few tests (eg 8 mercs or something) so i can take a look if it looks good or not, on chatgpt pages. as usual, use subscription to generate images"

## Setup

Astra audits the prompt drift and recommends eight existing looks. Sol draws through the built-in Codex subscription image tool. Luna medium reads images after code checks. The pilot reuses the accepted transparent splash style and opaque magenta sprite workflow from the live game. Existing production is paused between phases and its restart timer is disabled. Source art and completed registry entries are preserved.

Findings cross-check. E-0437 restricts the ink line to sprite art. E-0462 establishes opaque magenta sheets and effect-free poses for sharpness. E-0448 and E-0450 show that paired motion needs explicit arm, leg or tool movement and delivered-size review. The pilot tests these lessons together.

## Result

The offline prompt had frozen an older live prompt with the ink line in both calls, transparent sprites and short painted attack effects. E-0473 also selected Haiku for its checks. Fresh inputs now reuse the live renderer. Source sheets stay opaque and unchanged, and the live keyer supplies alpha to the existing cutter. The two-call wrapper selects the background for each role. Archived transparent sources remain readable. Explicit archival concise previews retain their recorded wording.

All sixteen final prompts passed a zero-context Luna subscription read after correcting anatomical gear, crossbow handling and same-task work endpoints. Word counts are 645–737 for splash prompts and 1,438–1,514 for sprite sheets. Exact rendered prompts and the read are in `raw/`. Scoped TypeScript checking passed. The existing parity and pipeline tests passed 24 cases, including opaque keying to all fourteen frames. The template builder reproduces the full-size magenta guide and the source-key smoke check preserved cyan and original source bytes.

The review Page is https://chatgpt.com/space/page_ef3f5bbca0608191a4770a2c23215b34. The gallery exporter keeps the wide attack at the same scale as other frames and supplies paired animation previews. Native generation and delivered-file reviews are in progress.

## Verdict

Awaiting the eight-look pilot and designer review.
