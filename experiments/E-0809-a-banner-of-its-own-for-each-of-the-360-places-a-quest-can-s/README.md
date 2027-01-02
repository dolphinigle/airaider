---
id: E-0809
title: A banner of its own for each of the 360 places a quest can start at
date: 2027-01-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can each of the 360 places open its quest with a moving banner of its own, as good as the accepted 19, without hand work for each?
verdict: Yes. All 360 are drawn, moving and packed for the game; not yet built in. # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer wants one banner per location instead of one per region, at the same quality (D-1103 point 4774). Measure of "the same": the 19 accepted ones (E-0793 `place_rows.py`). The pilot of 8 went to the designer, who left the rest to Claude (point 4801).

## Setup

- **The table:** `table-1.txt` to `table-3.txt`, one line a place, written by one writer; `table.py` checks it and writes `places.json`. Another agent read all 360 afterwards: 60 findings; 54 places mended after it and 3 more on a second look of the writer.
- **The drawing:** `prompts.py` makes each place's one sheet from its row, in the accepted wording; `draw.py` draws it (gate, 4 at a time, goes on where it stopped, ends at a quota stop); `cut.py` cuts and measures.
- **The movement:** `moves.py`, 33 kinds. It measures the plate's upper edge, tries up to 40 layouts a place and takes the one in which each drawn piece is seen best. `fixes.json` corrects single places. `rows.py` writes them in the form of `quest-ui/titles.json`.
- **Checks:** `check_rows.py` (`dummy` all 360 with grey blocks, `today` the accepted 19, or ids), `stills.py` (no browser), `onlook.py` (Haiku), `stills.mjs` (the page in the browser), `sounds.py`.
- **Checks of all 360:** `checkall.py` (measures, lists only what is out of the ordinary), `onlook.py new` (Haiku on each sheet, for real faults only), `facing.py` and `facing2.py` (does it face the way it goes), `crosses.py` (a second look for crosses). `round.sh N` does one round beside a run.
- **For the game:** `pack.py` -> `airaider-data/place-banners-game/`, with `ORDER.md` for whoever builds it in (source: `order.md`).
- **The page:** `page.py` -> `airaider-data/place-banners-360-all/`; the two upload lists lie beside it. The pilot's own page is `airaider-data/place-banners-360/`.

## Result

**All 360 places have their banner** (3 January 2027): 1,970 cut-outs, 161 MB, 126 sounds, one row each. 377 drawings in all, 72 seconds each on average, four at a time.

Pilot of 8: 12 drawings. Four were drawn again: crosses on a church, a rolling sweet with grass fixed to it, a hanging arm too low for its bell, a lollipop that looked like the rolling sweet. The prompts now prevent the first three.

Drawn again in the whole run, 12 places (the Prison Island twice): the Ghost Ship (stood out too little from its fog), the Old Graveyard (a church broad enough for its plate), the Prison Island (was a castle), the Abyss, the Crypt (coffin of two sizes), the Underground Sea, the Fighting Monks' Temple (gong of two kinds), and for a cross the Charcoal Woods, the Longship Graves, the Tribute Town, the Gambling House, the Plague Pits. Turned round: the Turtle Island, the Misty Gorge's boat.

What the checks say: no piece over a limit by more than 9 px; cover of the band, size and contrast of what moves as in the accepted 19, but for the 16 places that `checkall.py` lists.

**Crypts:** their plate is the tallest. The landmark now stands deeper behind it, near one end, as high as the interface allows; 92 to 112 px of it are seen (the accepted crypt: 60), 6,352 to 16,848 px2 (5,696).

Learned on the way:

- Haiku misreads left and right, and where a thing is. Ask about one drawing and its mirror image side by side, in both orders.
- "Two stone lions" come out as two pieces; `cut.py` joins them again.
- WebP at its slowest setting took 30 seconds a sheet on the busy PC, at the normal one 1 second, for 3% more bytes.
- To look for Codex's second copy in its whole store took minutes; its path stands in the log.

## Verdict

One sheet and one table line a place are enough; the builder needs no hand work but for three places (`fixes.json`).

## Next

Folder 1 builds it in by `ORDER.md`. Nobody has heard the sounds in place, and the rows have not run in the game.
