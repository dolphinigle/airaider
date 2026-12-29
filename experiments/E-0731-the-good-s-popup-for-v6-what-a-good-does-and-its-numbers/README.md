---
id: E-0731
title: The good's popup for v6: what a good does and its numbers
date: 2026-12-29
status: done
type: playtest               # sim | playtest | lab | judge | research
question: What should the popup look like that a good opens, so that a player sees at once what the good does and how it stands?
verdict: "One paper popup that only informs: the week as a sum in one column, every use by kind, what is not bought yet in grey, one line of flavor. Accepted as a clickable mock, with goods.md (point 3663)."
decisions: [D-1103] # point 3653;            # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3653: a press on any good opens a popup of its own: "what it does", and its data. Until now v6 had only the small card on the goods list (`screens/fort-6-goods-card.jpg`: stock, weeks left, who makes it, who uses it), which never says what a good is good for. v5's card (`v5/src/web/goodcard.tsx`) lists the uses, not their effects.

## Setup

- `mock/dump.mts` writes v5's true uses of all 121 goods with their strengths into `mock/v5-goods.json` (run with folder 1's tsx, the output file as its argument).
- `python3 mock/build.py` makes the page in `raw/page`: those uses, the stock and week of the accepted goods list (E-0669 `goods-data.js`), the icons of E-0670 and the carvings of E-0678. The split of a week's use between its users and the eight weeks behind are made up for the picture.
- `mock/play/`: the page. Every good on it opens its own popup.
- `mock/look.mjs` (through the heavy lock) measures all 121 goods and takes pictures into `raw/look`.

**What a good can do** (all from v5): serve a need of the mercs (Morale +2 each) or of the thralls (Terror +3 each, both as on the accepted Morale and Terror screens), run a toggle (Effectiveness), go along on a quest as a battle item, build rooms and tiers, be made into other goods. *Claude's:* the frame is the general dialog's paper with the carving of the building that makes the good, in the colour of the good's tier; the bars of stock over time.

## Result

Round 1: https://claude.ai/artifact/EXhuc9FJegHpeyQ9E2k7Fj (`python3 mock/pack.py OUTFOLDER` packs it). All 121 goods fit in all three layouts (tallest: 814 of 1,080 in A, 721 in B, 1,005 in C). The three layouts, waiting for the designer's pick.

Round 2 (point 3655): one popup. The flavor text under the name; "This week" adds up in one column (made, each use, the sum); "What it does" lists every use v5 has by kind, the locked ones with the tier they open at; a switch on each open use changes the sum. The words of all 121 goods are in `docs/design/goods.txt` (one writer, one pass; a fresh reader named 20 faults, all mended); `mock/doc.py` writes `docs/design/goods.md` from them, and the page shows them at `#words`. All 121 popups fit (tallest 918 of 1,080). The three layouts of round 1 are in git (`git log -- mock/play`).

Round 3 (point 3658): information only. No switches, no Buy button; what is not bought yet is a grey dashed card, what the company has a cream one. In the example Firewood and Lye are not bought.

Round 4 (point 3660): the flavor texts of round 2 were "terrible"; all 121 are now one short line with a basic fact, after the designer's own line for flowers.

Round 5 (point 3661): the concepts written again as what each good covers in general, for the AI; the flavor texts stay as round 4 made them.

Round 6 (point 3663): the flavor text in dark grey, a general rule now.

## Verdict

Accepted (point 3663): "yes good [...] otherwiselooks good, save and record". The mock is the guide; its pictures are in `docs/img/concept-art/good-guide/`.
