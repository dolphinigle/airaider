---
id: E-0570
title: Chunky mini full sprite sheets for the seven returning units
date: 2026-12-19
status: done
type: lab
question: How does Chunky Mini look across every production pose of the seven E-0569 characters?
verdict: All seven sheets yielded 14 distinct poses each. Paired frames reveal equipment drift that the edge checks miss.
decisions: []
commit: 8a6f64193
---

## Question

The designer, verbatim: "chunky mini honestly looks the best. can you put EVERYTHIGN though not just the idle and attack poses?" Compare the same seven adults on the complete 14-cell layout. Look for readable silhouettes and distinct A and B frames, particularly rest and work.

## Setup

Each of the seven entries in `prompts.json` is a separate opaque call to the built-in subscription image generator. Use the shared 1280 × 1008 magenta template first and the character’s own E-0567 C splash second (`sources.sha256`). Save each original to `raw/pics/01.png` through `07.png`. No paid calls. Use E-0569’s Chunky Mini style, the 14 frames from unit-art §8, Blidger’s saved poses in condensed form and the E-0564 trades for the other six. The motion examples are new drawings.

Run `sha256sum -c sources.sha256`, `sha256sum -c sheets.sha256`, `bash check.sh`, then `BROWSER_PATH=/usr/bin/google-chrome node review.mjs` in this directory. The game cutter runs offline with AI and effects disabled. Every unit uses the same nominal 180 cm for comparison, retaining one scale across all its frames. The review boards show the cuts, centered horizontally and aligned at the feet. The one-second GIF alternates A and B at 2 fps to inspect idle, rest, work and walk. The game sets its own timing.

## Result

The [art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) has a loop and seven labelled boards. Seven sheets yielded 98 distinct nonempty WebP frames. All passed the cell edge checks. The tool returned five sheets at 1413 × 1113, the dragon at 1414 × 1113 and the bell founder at 1402 × 1122. The cutter used the separators at the returned sizes.

Four sheets added cyan outer borders (01, 02, 05, 07). Work heights on 02, 03, 05 and 06 triggered standing height warnings through crouches, kneeling and leaning. In the loop Blidger loses his sword on idle B, and the cheetah’s walk drops the bow. The key also catches some violet in the elf’s flowers.

## Verdict

The work poses make the trades easy to distinguish, from rolling a bandage to pouring bronze. Compare gear across paired cells before adopting this treatment for a production run. No live assets changed.

## Next

Designer review of the full pose set.
