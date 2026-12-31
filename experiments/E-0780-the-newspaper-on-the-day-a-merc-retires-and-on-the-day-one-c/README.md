---
id: E-0780
title: The newspaper on the day a merc retires and on the day one comes back, a mock for v6
date: 2026-12-31
status: done
type: lab
question: How does the week's paper look on the day a merc retires and on the day one comes back?
verdict: "It is the week's 3 star event with the merc in the picture of their home; the letter is the button and opens the epilogue: letter, full merc card, memories. Coming back, the merc steps out of the picture (D-1103 point 4228)"
decisions: [D-1103]       # points 4214 to 4228
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 31 December 2026: "next lets mock how newspaper look on retirement / return day". Settled before: retiring is a special event with a title, the picture of the new home without the person and a big button "Read epilogue" (D-1103 points 4164, 4171, 4203); coming back shows the same place (4164).

## Setup

No drawing. `nice python3 mock/build.py [code]` -> `raw/play/`: the accepted paper (E-0764 `g-3`, `g-1`) with its middle emptied by its own bare paper, the homes (Farm final; bakery and cave are early pictures), the game's sprites, live text over it. `../E-0674-*/heavy.sh node mock/look.cjs` shoots and measures all eight cases.

## Result

**Round 1:** beside the week's event, a black button, "1 bed free", up to three at once. The designer's words on it: points 4214 to 4216; "otherwise its very good!".

**Round 2, waits for the designer:** https://claude.ai/artifact/LtXLrvtXwKvJeWt34wX5Kk (slug `a10f4418-4aed-4e38-a989-9331be89dabf`, version `1798735303-49bf`). What it shows: [epilogue.md](../../docs/design/epilogue.md) "The paper on that day". Five views: retires, comes back, each also beside a MUST (the accepted raid story of E-0726), and one of each in one week. Nothing cut off, no overflow on a phone; Haiku: the envelope reads as a letter, no seam.

**Round 3, waits for the designer** (4219; version `1798735647-5379`): Dagg at home in the retirement picture too; pressing the letter opens the epilogue: the letter (E-0778's accepted sample, its ranch made a farm), then the Memories page of E-0775 on an invented life of 71 weeks, 23 memories, 11 of them Uncommon or rarer. `look.cjs` presses through it (`raw/look/ep-*.jpg`): nothing cut, every picture there. Haiku: letter clear 6, pretty 7; memories 8 and 6 (painted portraits beside flat icons, as on the accepted page).

**Painted and accepted** (4227, 4228: "yes all good"; in v6 the card is the full merc card, not repainted; version `1798736447-e01e`, tab Painted). Four on Codex, 77 to 116 s each, one by one in `draw.sh`, prompts in `prompts/`: `retire` (the envelope's design), `letter`, `memories` (with the merc's card), `return`. Attached each time: the layout (`raw/look/`), the figure (`raw/ref/dagg.png`), the Mail Room's letters; for `memories` the painted letter, the Memories page and the painted Roster cards. `join.py` lays the paper's constant parts back over the two papers. Haiku: every word and number as in the layout, Dagg himself in all of them; clear 8 to 9, pretty 8. The week's Codex limit still said 99% used afterwards.

## Verdict

Filed as `docs/img/concept-art/screens/paper-8`, `paper-9`, `epilogue-1`, `epilogue-2`; notes for v6 in [concept-art.md](../../docs/design/concept-art.md) "A merc retires, and comes back". Left: the envelope, letter paper and stamp frame as parts for the game, when v6 builds the screen.
