---
id: E-0735
title: Newspaper adverts for v6, the first ten
date: 2026-12-29
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How are the adverts and small news of the v6 newspaper drawn and lettered so that they match the accepted ones?
verdict: Tiny, few strong lines, drawn nine to a sheet; an advert stands free, a small news fills its frame; Old Standard Bold; 21 adverts and 9 news accepted (point 3734)
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The adverts and the unrelated small news of the v6 newspaper (FT-147): which drawing and lettering match the two accepted papers (concept-art.md, `paper-1` and `paper-3`)? About 20 adverts and 10 news are wanted now, more when needed (D-1103 points 3720, 3727).

## Setup

Run from this folder. `adverts.txt` is the table, at most nine rows to a sheet: key, the printed line, what is drawn, `news` or nothing (`unused`: on a sheet, not in the game).

1. `python3 make.py table`, then `prompts`.
2. `bash draw.sh sheet1 ...`: Codex, no money, about 70 s a sheet; the art gate first (`art-table.json`: a pilot, at most 30).
3. `python3 make.py cut`: `raw/ink/<key>.webp`, the paper's brown on a clear ground, about 430 x 270.
4. `python3 page.py OUT`, `node look.mjs OUT`: the page and its pictures. Haiku looks.

The lettering: `v6/apps/game/fonts/old-standard/OldStandard-Bold.ttf` (Old Standard TT Bold, SIL OFL, licence beside it; Latin, Russian, Vietnamese), brown `#73512f`.

## Result

Page: https://claude.ai/artifact/XrYVU7oUpWdCqTad8pDkPt.

- **First try, one picture at a time** (`raw/first`): too detailed, the designer. Measured at 190 px: the accepted ones are 12 to 14% strong dark line and half bare paper; mine 3 to 8% dark and much more fine grey.
- **Nine to a sheet** (the designer's idea) brings simple drawings in one hand. In the prompt: strong dark outlines, more than half left as paper, materials only hinted at with two or three strokes, a little ground and slanting lines behind, and the accepted three as a black-on-white strip (`style-small.png`).
- **Printed small, thin lines go pale:** the ink is strengthened in `cut` until it is near the accepted ones (mean 181 of 255 there; 203 before, about 193 after).
- **The font:** of five old printing faces and Merriweather (shown too light by mistake), Haiku found Old Standard Bold closest to the accepted words.
- A brown sample makes the painter copy the brown; a sample's subject is copied too.
- **Small news is a whole scene to the edges of its frame,** twice as wide as high (point 3732). The accepted bridge was drawn as "a tiny engraving-style picture" inside a painting of the whole page (E-0615 `prompts/FPE.txt`), 370 px wide, hence so simple. The same words, nine to a 2:1 sheet, with that bridge as the sample (`style-news.png`), measure like it. "Strong dark outlines", right for the adverts, came out too heavy here: "thin clean outlines". The painter ignores a shape asked for inside a sheet, so the sheet itself is 2:1.
- Ducks in a "long row" are drawn as ducklings: "five big grown ducks".

## Verdict

Accepted (point 3734): "yes they match now, very good." 21 adverts and 9 small news, in the assets repo `v6/newspaper/`, with `newspaper.json` (id, kind, line, picture). How the game shows them: woodcuts.md section 4.

## Next

**The large pictures: six accepted (points 3762, 3765),** four to a sheet, in the assets as kind `large`. 

**DONE, 29 December: 404 adverts, 200 small news, 105 large pictures (point 3766),** in the assets `v6/newspaper/`. All on the page above, a tab for each kind.

- One writer wrote all three tables (732 rows); a fresh reader dropped 68 and mended 31 (`tables/drop.txt`). Nothing was dealt: the variety is the writer's.
- 97 sheets on Codex, $0, about half an hour. Dark line and bare paper stay in the accepted ones' range (`small_measure.py`, `large_measure.py`); night scenes are darker.
- **A look that knows what was asked for finds nothing:** seven Haiku agents found about ten "maybes" in 703 pictures. **A blind look** (numbers only, "what do you see?", `blind.py`, `compare.py`) found 55 that do not read: a bale of furs that is hay, a coin that is a bagel. 45 were drawn again in plainer words; 25 of those read, 20 went out. All that is out: `tables/bad.txt`, with why.
- What Codex cannot draw this small: absence (a dry river, a frozen fall, no pie), a thing back to back, a "half" of something, a material nobody can guess without colour.

How to make more, step by step: [HOWTO.md](HOWTO.md).
