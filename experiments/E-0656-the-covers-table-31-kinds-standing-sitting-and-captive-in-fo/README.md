---
id: E-0656
title: The covers' table: 31 kinds, standing, sitting and captive, in four star versions
date: 2026-12-25
status: done
type: lab
question: Do 31 kinds of cloak, planned side by side, all differ, name their trade and stay believable?
verdict: Yes. All 31 kinds and the relics are drawn and accepted, 1,623 cut pictures in airaider-assets v6/covers
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The set of covers (concept-art.md section 5, "Opening an unknown") needs a table before pictures (D-1103 points 2228, 2266, 2316, 2318): 21 skills, 9 races and a plain one, each with a standing cloak, another sitting cloak, four star versions, a cage and a bond. If kinds look alike in words, or read as costumes, they are rewritten before anything is drawn.

## Setup

- `table.py`: the source and the checks (repeats of things, seats, hints, cages and bonds; colours, the first two of each cloak, mean distance under 13; words to avoid). Writes `table.json`. Written by the session (Opus) in one pass, all kinds side by side; `drawn` marks what E-0650 has as accepted pictures, whose texts describe them.
- A fresh Opus reader compares all 31 against the rules.
- `draw_prompts.py` and `open_prompts.py` write the lean prompts, `cut.py` and `open_cut.py` cut and measure, `entries.json` has the 496 covers, `opening.json` the opening.
- Page (tab "The table"): https://claude.ai/artifact/JXaFWPTkZqWstqgrZ8rkgG, built by `build.py` from E-0655's `page.html`. It is on the old Claude account (switched 2026-12-25); the whole page is kept in `raw/page-final/`.

## Result

First draft: 31 kinds, 62 cloaks, no carried thing, seat, hem hint, cage or bond twice; cloaks nearer than 13 in colour changed unless an accepted one is in the pair or the stuff differs.

The Opus reader found faults in 18 kinds, all taken over (79 texts): costumes (a jester for Artistry, a garden gnome or Santa for the northerner, pet-cat jokes, tusks on a hood), a nun's veil on Spirit, Artistry as a painter (the skill is performance only, unit-art.md), carried things two trades shared (ledgers, map case, mallet), metal shoulder plates after heavy armour was dropped (pt 2318), star versions that changed the tool, two pairs of cages alike. Accepted texts untouched.

**The pilot (points 2320, 2324, 2327, 2330):** four kinds complete (Ranged, Negotiation, Catfolk, Eastern human): 16 covers and the opening pieces each. Lessons, all in the scripts now:
- Tied captives need huge bonds, each star held another way (`ties.py`, 124 lines); the first thin cords read as parcels.
- "All four are sitting down, <pose>" comes first, with the knees showing; buried in a long sentence they stood on the seat.
- The grey sample figure must be off a sheet that is used as a reference: with it in, the flying cloaks came out one place off (2 of 4 sheets; 0 of 2 after).
- Four or eight pieces a request work: 20 opening sheets, no piece missing or touching; 5 were drawn again (off by one 2, a post or chest whole 2, pink in a net's gaps 1).
- The trim's blue drifts between hue 223 and 242: `cut.py` reads it off each sheet.
- White fur on red reads as Santa.
- The opening table (`opening.py`): two fresh readers; every big thing named in a bond appears broken in the pieces, a flight names shape, direction and a visible detail, never an animal.

**Ten covers opened, animated** (page, tab Demo; `demo.py`): the designer: "ok looks good. that should be it i think, next is just generate?"

**The rest (2026-12-25, night):** all 31 kinds and the relics are drawn, about 300 requests with the pilot and the redraws. 496 covers, 1,396 cut pictures in all (`set.json` lists them with their sizes; `python3 whole.py` counts what is missing). Every sheet was looked at by Haiku beside its table row or its cover; drawn again: 2 bonds of the pilot, 21 cover sheets (17 of them tied), 3 flying-cloak sheets, 7 cloth sheets, 1 seat sheet. Lessons, in the scripts now:
- Tied captives' huge bonds reach into the neighbour on two sheets of three. "Each captive with all its bonds keeps to its own fifth of the width, clear background between them" cured most; `touch.py` finds the rest before the slow cut, and `cut.py` parts those along the black outlines (a seam), not with a straight line.
- A thing "on the back" disappears behind a wide cloak (shears, shields, harps): say that its top stands up past the shoulder. Adding it to the finished sheet ("the same sheet back, one thing new") kept every cloak, so the tied sheets still match.
- A faint gold glow over the magenta comes out salmon: `halo.py` turns it back into see-through gold. Dust and flour come out pink: never ask for them.
- Royal blue cloth was dyed with the hem: `SPOT` in `cut.py` and `OWN` in `open_cut.py` hold the few with their own limits.
- Cage cloths took spikes, knobs and bells along until the prompt said that the cage stays behind with them.

## Where the pictures are

In `raw/` (not in git): `raw/cut/<kind>-<star>-<standing|sitting|caged|tied>.webp`; `raw/open/<kind>-<star>-<fly-standing|fly-sitting|thing-standing|thing-sitting|cloth|burst|snap>.webp`; `raw/open/<kind>-seat.webp` (one for all stars; Melee has none, its planted greatsword is its thing-sitting); `raw/open/relics-<star>-<cloth-wrapped|cloth-veiled|ties|pillar>.webp`. Star 2 serves 1 star too. Tied captives throw off `fly-standing`. Plain has things only sitting at 1 to 3 stars, Dragonkin none. All pieces of a sheet share its scale; a cover's own scale is its sheet's grey sample (`cut.py` prints heights against it). **The accepted set is in the assets repo, `v6/covers/`, with E-0650's covered relics and a grey-hemmed 1-star copy of every 2-star piece with a hem added (1,623; `one.sh`);** `seatsize.py` made the sheets two Haiku readers took each seat's height from. How v6 builds the reveal: [concept-art.md, "To build it in v6"](../../docs/design/concept-art.md#to-build-it-in-v6-ft-117), FT-117. (Its own README explains the names and the scale in `set.json`); the source sheets are in Backblaze, set `e0656-covers-sources` ([archive.md](../../docs/archive.md)).

The designer accepted the whole set as it is (point 2342), Eastern human's red rope and Catfolk's bells and post among it.

## Verdict

Accepted (D-1103 point 2342): "ok looks fine." No re-rolls. Not tried: the new covers moving in the reveal; the demo has the ten of the pilot, and its placing (`demo.py`, `demo.tpl.html`) is the sample to build v6's from.
