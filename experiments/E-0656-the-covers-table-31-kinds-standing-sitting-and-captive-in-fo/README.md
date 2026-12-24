---
id: E-0656
title: The covers' table: 31 kinds, standing, sitting and captive, in four star versions
date: 2026-12-25
status: running
type: lab
question: Do 31 kinds of cloak, planned side by side, all differ, name their trade and stay believable?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The set of covers (concept-art.md section 5, "Opening an unknown") needs a table before pictures (D-1103 points 2228, 2266, 2316, 2318): 21 skills, 9 races and a plain one, each with a standing cloak, another sitting cloak, four star versions, a cage and a bond. If kinds look alike in words, or read as costumes, they are rewritten before anything is drawn.

## Setup

- `table.py`: the source and the checks (repeats of things, seats, hints, cages and bonds; colours, the first two of each cloak, mean distance under 13; words to avoid). Writes `table.json`. Written by the session (Opus) in one pass, all kinds side by side; `drawn` marks what E-0650 has as accepted pictures, whose texts describe them.
- A fresh Opus reader compares all 31 against the rules.
- `draw_prompts.py` and `open_prompts.py` write the lean prompts, `cut.py` and `open_cut.py` cut and measure, `entries.json` has the 496 covers, `opening.json` the opening.
- Page (tab "The table"): https://claude.ai/artifact/JXaFWPTkZqWstqgrZ8rkgG, built by `build.py` from E-0655's `page.html`.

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

## Handover: generate the rest

About 240 requests, five at a time on the Codex subscription (about 16 s a request on average). `kinds-left.txt` has the 27 kinds. In this folder, in order:

1. `./drawall.sh jobs-rest-1.txt` (81: standing, sitting, cage), then `./drawall.sh jobs-rest-2.txt` (27 tied, from the finished standing sheets), and `./drawall.sh jobs-redo.txt` (2 bonds of the pilot).
2. `python3 cut.py <sheets>` in parts of about six (the first cut of a sheet takes 20 to 40 s of CPU; keys are kept in `raw/key`). It prints height, width, head width against the sample and trim pixels. Look for: standing about 1.0, sitting 0.8 to 0.9 (0.97 and up = standing or too high a seat), cages 1.25 to 1.45, trim under 1,000 = the hem was not found.
3. Haiku looks at every sheet (`raw/page/img/<kind>-<version>.webp`): pose, star order, nothing of the wearer showing, believable, tied ones persons and held four ways. Draw the bad ones again, afresh. **The opening pieces copy the covers, so check first.**
4. `mapfile -t R < kinds-left.txt; python3 open_prompts.py kinds "${R[@]}"; python3 open_prompts.py shared "${R[@]}"`, then `./drawall.sh jobs-open-kinds.txt` and `jobs-open-shared.txt` (cloths two kinds a sheet, seats eight a sheet, relics two sheets). Dragonkin has no things; Melee's sitting thing is its seat (the planted greatsword, four stars).
5. `python3 open_cut.py <sheets>` in parts; Haiku compares with the covers; draw bad ones again.
6. Show the set on the page (`build.py <page folder>/index.html` picks up `img/<kind>-<version>.webp`; `demo.py` packs the ten), then the designer picks re-rolls.

Open: the designer has not answered whether Eastern human's tied 3 stars (kneeling in knotted red rope) and Catfolk's tied bells and post should change; a reader found them bondage-like and pet jokes. The pictures were passed, so they stay. The 23 tied lines replaced after the second reader have had no third reading.

## Verdict

Open.
