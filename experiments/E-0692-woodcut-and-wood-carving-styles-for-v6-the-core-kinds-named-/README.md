---
id: E-0692
title: Woodcut and wood carving styles for v6: the core kinds, named, with samples
date: 2026-12-27
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which woodcut and wood carving styles does v6 use, and does each have a sample and a recipe?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2892): "lets finalize the core woodchip/wood carving style documents", "pls propose via na artifact with sampels".

## Setup

Codex, no money, 70 to 90 s a picture (`draw.sh`). `prompts/bg-*`: backgrounds for the Smithy, Cookhouse and Library with the merc card's words, 1536 x 1024, no reference picture. `prompts/col-tug`, `col-divider`: the picked Gothic woodcut in colour on two pieces of interface, with E-0690's `goth-colour.png` attached. The sepia scenes: E-0690 `prompts/goth-*`. `page.py` builds the page, `look.mjs` photographs it.

## Result

The page: https://claude.ai/artifact/Ws4jHruuqTpQtdtw7MKkS1 (slug `f1d681ff-d646-4991-ad38-9ef6b9ff4786`; files in `/mnt/work/airaider/airaider-splash/pages/woodcuts/`). The guide: `docs/design/art-on-paper.md`, "The kinds of woodcut".

## Verdict

"All looks fine to me" (point 2895): the vivid styles are accepted, older concept pictures stay. The animal is only the merc's subject, so the three buildings were drawn again with their things alone and growing from the lower right corner (`prompts/bg2-*`), shown on three sheet shapes beside the old all-round layout. To settle: that layout, and the number of newspaper pictures (FT-147).

## Next

On the designer's word: the guide's "proposed" lines made final; FT-141 gets the table and the drawing. Then back to E-0690 "Next" ("End the week?" with the Gothic scenes `goth-gate`, `goth-dog`, `goth-road`), then the end-of-week report.
