---
id: E-0572
title: First pose maker style in the seven-unit sprite comparison
date: 2026-12-19
status: done
type: lab
question: How does the first E-0206 mini anime prompt compare to the two current animated samples on the same seven units?
verdict: The original mini prompt gives a middle ground between the detailed flat cel and broader Chunky Mini faces. Gear can still change mid-loop.
decisions: []
commit: 0154cffd5
---

## Question

The designer, verbatim: "also can you try also using the artstyle in our first ever pose maker, it was decent too. iirc its a larger head flat cel?" and "so have these three for comparisons". Use the first animated mini style from E-0206, keeping the matched full sheet, references and timing of E-0570 and E-0571.

## Setup

The E-0041 merc set used the splash finish for its single poses. For the requested early big-head treatment use the first animated mini style, `STYLES.mini.line` in E-0206 `gen.mjs` (13 November), copied verbatim. It asks for 3.5 heads, a large head, hands, feet and weapon and no texture or hatching. Its original 10-cell layout changes to the current 14 for parity.

Each entry in `prompts.json` is one call to the built-in subscription image generator with opaque output. Attach the E-0570 template and the corresponding E-0567 C splash in that order. Every character gets one complete sheet. Save the seven originals as `raw/pics/01.png` through `07.png`. Only the style line differs from E-0570.

Run `sha256sum -c sources.sha256`, `sha256sum -c sheets.sha256`, `bash ../E-0570*/check.sh` and `BROWSER_PATH=/usr/bin/google-chrome node ../E-0570*/review.mjs` here. The game cutter runs offline. The loop alternates A and B every half second.

Then run `BROWSER_PATH=/usr/bin/google-chrome node compare.mjs` here with the E-0570 and E-0571 boards present. This checks the three prompt sets and reference manifests, then groups all three treatments by movement. The 14-second overview advances one pose a second, showing the double-width attack at half scale.

## Result

All seven sheets yielded 98 distinct nonempty frames, 97 clear of the cell edges. Original Mini kept the smith’s hammer on both idle frames. Blidger lost his sword on idle B, as in E-0570. The dragonkin’s victory touched the left cell boundary (15 pixels). Sheets 01 and 04 drew outer borders. Work poses on 02, 03, 05 and 06 triggered the standing-height check. See the [three-style comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). The cutter reports in `raw/cuts` include the returned sizes and edge counts.

## Verdict

The original mini prompt gives a middle ground between the detailed flat cel and broader Chunky Mini faces. Gear can still change mid-loop. The choice remains with the designer. No live assets changed.
