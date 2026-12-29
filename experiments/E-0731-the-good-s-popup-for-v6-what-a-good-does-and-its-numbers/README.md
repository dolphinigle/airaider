---
id: E-0731
title: The good's popup for v6: what a good does and its numbers
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: playtest               # sim | playtest | lab | judge | research
question: What should the popup look like that a good opens, so that a player sees at once what the good does and how it stands?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103] # point 3653;            # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3653: a press on any good opens a popup of its own: "what it does", and its data. Until now v6 had only the small card on the goods list (`screens/fort-6-goods-card.jpg`: stock, weeks left, who makes it, who uses it), which never says what a good is good for. v5's card (`v5/src/web/goodcard.tsx`) lists the uses, not their effects.

## Setup

- `mock/dump.mts` writes v5's true uses of all 121 goods with their strengths into `mock/v5-goods.json` (run with folder 1's tsx, the output file as its argument).
- `python3 mock/build.py` makes the page in `raw/page`: those uses, the stock and week of the accepted goods list (E-0669 `goods-data.js`), the icons of E-0670 and the carvings of E-0678. The split of a week's use between its users and the eight weeks behind are made up for the picture.
- `mock/play/`: the page, three layouts (A numbers left and uses right; B made, stored, used from left to right; C a card). Every good on it opens its own popup.
- `mock/look.mjs` (through the heavy lock) measures all 121 goods in all three layouts and takes pictures into `raw/look`.

**What a good can do** (all from v5): serve a need of the mercs (Morale +2 each) or of the thralls (Terror +3 each, both as on the accepted Morale and Terror screens), run a toggle (Effectiveness), go along on a quest as a battle item, build rooms and tiers, be made into other goods. *Claude's:* the frame is the general dialog's paper with the carving of the building that makes the good, in the colour of the good's tier; the bars of stock over time.

## Result

Round 1: https://claude.ai/artifact/EXhuc9FJegHpeyQ9E2k7Fj (`python3 mock/pack.py OUTFOLDER` packs it). All 121 goods fit in all three layouts (tallest: 814 of 1,080 in A, 721 in B, 1,005 in C). The three layouts, waiting for the designer's pick.

## Verdict

Open.
