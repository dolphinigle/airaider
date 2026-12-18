---
id: E-0571
title: Flat cel full sheets and matched animation with Chunky Mini
date: 2026-12-19
status: done
type: lab
question: How does flat cel compare with Chunky Mini across the same four animated pairs for seven characters?
verdict: Flat cel kept more of Blidger’s gear detail but the smith dropped his hammer between idle frames.
decisions: []
commit: 0154cffd5
---

## Question

The designer, verbatim: "wait when generating these images, you generate together right? like one call for genearting all the sprites for one merc? also pls put the same animation for the flat cel." Then "they are given the splash as inputs right?" Hold the splash, layout, poses, preview scale rules and timing fixed. Check the pair changes at small size.

## Setup

The E-0569 A style line asks for compact 3.5-head anime figures, crisp linework and a glossy highlight.

Each entry in `prompts.json` is one call to the built-in subscription image generator with opaque output. Attach the E-0570 template and the corresponding E-0567 C splash in that order. Every character gets one complete sheet. Save the seven originals as `raw/pics/01.png` through `07.png`. Only the style line differs from E-0570.

Run `sha256sum -c sources.sha256`, `sha256sum -c sheets.sha256`, `bash ../E-0570*/check.sh` and `BROWSER_PATH=/usr/bin/google-chrome node ../E-0570*/review.mjs` here. The game cutter runs offline. The loop alternates A and B every half second.

## Result

All seven sheets yielded 98 distinct nonempty frames, 97 clear of the cell edges. Flat cel kept Blidger’s sword across idle A and B but the smith’s hammer disappeared on B. The dragonkin’s first work frame touched the left cell boundary (5 pixels). Sheets 03 and 06 drew outer borders. Low work poses on 02, 03 and 05 triggered the standing-height check. See the [three-style comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). The cutter reports in `raw/cuts` include the returned sizes and edge counts.

## Verdict

Flat cel kept more of Blidger’s gear detail but the smith dropped his hammer between idle frames. The choice remains with the designer. No live assets changed.
