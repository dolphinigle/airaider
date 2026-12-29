---
id: E-0735
title: Newspaper adverts for v6, the first ten
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Ten newspaper adverts for v6, each a small engraving and a line of text: do they look printed on the accepted paper?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer wants about ten adverts now, so that whoever builds v6 has something to print, and more when they are needed (D-1103 point 3720; before it, 200 at once, FT-147). Do ten engravings with live text under them look printed on the accepted pages (concept-art.md, `paper-1` and `paper-3`)?

## Setup

Run everything from this folder. `adverts.txt` is the table: key, the printed line, the art concept, and the kind (advert; small news; the large picture of a week with no events). The bridge, the turnip and the mill were on the accepted pages already and are drawn again as pictures of their own (Claude's), so that each kind has something.

1. `python3 make.py table`, then `prompts`.
2. `bash draw.sh key ...`: Codex, no money, about 70 s a picture, four at once; the art gate first (`art-table.json`: a pilot, at most 30).
3. `python3 make.py check`, then `ink`: `raw/ink/<key>.webp`, the paper's brown on a clear ground, 1024 wide.
4. `python3 page.py OUT`, then `node look.mjs OUT`: the page and its pictures. Haiku looks at every drawing.

## Result

Page: https://claude.ai/artifact/XrYVU7oUpWdCqTad8pDkPt. All 13 drawn. What was learnt:

- **Attach the sample in black on white** (`style-black.png`): from the brown sample the painter copies the brown.
- **"The outlines as thin as the rest"**, or the drawing gets thick cartoon outlines.
- **An animal or a ghost comes out as a cartoon** ("grumpy", "friendly"). Asked for as a real old goat, and as a floating bed sheet shaded in lines, they are engravings.
- **The painter copies the sample's subject too:** the mill got the bridge of the sample's other half. It got the mill's half alone.
- **Printed 230 px wide, thin lines go pale** (darkest twentieth 142 of 255, the accepted page's own 46). `make.py ink` makes an advert's lines one step thicker; that brings it near.

## Verdict

Waits for the designer's look.

## Next

After the yes: the files to the assets repo, FT-147, woodcuts.md section 4 and v6-todo B6.
