---
id: E-0735
title: Newspaper adverts for v6, the first ten
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How are the adverts and small news of the v6 newspaper drawn and lettered so that they match the accepted ones?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The adverts and the unrelated small news of the v6 newspaper (FT-147): which drawing and lettering match the two accepted papers (concept-art.md, `paper-1` and `paper-3`)? About 20 adverts and 10 news are wanted now, more when needed (D-1103 points 3720, 3727).

## Setup

Run from this folder. `adverts.txt` is the table, nine rows to a sheet: key, the printed line, one simple thing, `news` or nothing.

1. `python3 make.py table`, then `prompts`.
2. `bash draw.sh sheet1 ...`: Codex, no money, about 70 s a sheet; the art gate first (`art-table.json`: a pilot, at most 30).
3. `python3 make.py cut`: `raw/ink/<key>.webp`, the paper's brown on a clear ground, about 430 x 270.
4. `python3 page.py OUT key key key`, `node look.mjs OUT`: the page and its pictures. Haiku looks.

The lettering: `fonts/OldStandard-Bold.ttf` (Old Standard TT Bold, SIL OFL, licence beside it; Latin, Russian, Vietnamese), brown `#73512f`.

## Result

Page: https://claude.ai/artifact/XrYVU7oUpWdCqTad8pDkPt.

- **First try, one picture at a time** (`raw/first`): too detailed, the designer. Measured at 190 px: the accepted ones are 12 to 14% strong dark line and half bare paper; mine 3 to 8% dark and much more fine grey.
- **Nine to a sheet** (the designer's idea) brings simple drawings in one hand. In the prompt: strong dark outlines, more than half left as paper, materials only hinted at with two or three strokes, a little ground and slanting lines behind, and the accepted three as a black-on-white strip (`style-small.png`).
- **Printed small, thin lines go pale:** the ink is strengthened in `cut` until it is near the accepted ones (mean 181 of 255 there; 203 before, about 193 after).
- **The font:** of five old printing faces and Merriweather (shown too light by mistake), Haiku found Old Standard Bold closest to the accepted words.
- A brown sample makes the painter copy the brown; a sample's subject is copied too.

## Verdict

Three samples wait for the designer: Hot Baths, the goat, the cow.

## Next

After the yes: the table filled to about 20 adverts and 10 news, drawn, the files to the assets repo with their lines, and FT-147, woodcuts.md section 4, `paper-3` in concept-art.md and v6-todo B6 brought up to date.
