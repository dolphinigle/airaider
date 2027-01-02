---
id: E-0809
title: A banner of its own for each of the 360 places a quest can start at
date: 2027-01-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can each of the 360 places open its quest with a moving banner of its own, as good as the accepted 19, without hand work for each?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer wants one banner per location instead of one per region, at the same quality (D-1103 point 4774). Measure of "the same": the 19 accepted ones (E-0793 `place_rows.py`). The pilot of 8 goes to the designer before anything more is drawn.

## Setup

- **The table:** `table-1.txt` to `table-3.txt`, one line a place, written by one writer; `table.py` checks it and writes `places.json`. Another agent read all 360 afterwards: 60 findings; 54 places mended after it and 3 more on a second look of the writer.
- **The drawing:** `prompts.py` makes each place's one sheet from its row, in the accepted wording; `draw.py` draws it (gate, 4 at a time, goes on where it stopped, ends at a quota stop); `cut.py` cuts and measures.
- **The movement:** `moves.py`, 33 kinds. It measures the plate's upper edge, tries up to 40 layouts a place and takes the one in which each drawn piece is seen best. `fixes.json` corrects single places. `rows.py` writes them in the form of `quest-ui/titles.json`.
- **Checks:** `check_rows.py` (`dummy` all 360 with grey blocks, `today` the accepted 19, or ids), `stills.py` (no browser), `onlook.py` (Haiku), `stills.mjs` (the page in the browser), `sounds.py`.
- **The page:** `page.py` -> `airaider-data/place-banners-360/`.

## Result

Pilot: the-bamboo-forest, the-webbed-forest, the-lost-woods (three forests), the-windmill-plain, the-ghost-ship, the-candy-land, the-old-graveyard, the-bell-temple. 12 drawings for 8 places, 67 to 108 seconds each, 80 on average. The four redrawn, and the wording that now prevents it:

- crosses on a church and gravestones: 27 places get a sentence against them;
- a rolling sweet with a tuft of grass fixed to it: round things are asked for "by itself: nothing under it";
- a hanging arm so low that the bell had no room: "the arm sits at the very top";
- a lollipop that looked like the rolling sweet: another colour in the table.

What the first round of stills showed, mended in the builder for all places: low pieces hidden behind the plate, landmarks smaller than they could be.

The page, for the designer: https://claude.ai/artifact/33WZPwc3qX4onseHi2PVBm (`airaider-data/place-banners-360-up/`: the same page with its pictures and sounds packed into two script files).

## Verdict

Open: the designer judges the pilot.

## Next

On the designer's yes: `approved` in `art-table.json`, then `draw.py` for the other 352.
