---
id: E-0726
title: The newspaper list page for v6: where old papers are found and read
date: 2026-12-28
status: done              # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: What should the page look like where the player finds an old week's paper or a past year's special edition and reads it again?
verdict: The cellar where the papers are stored, a year on one screen in twelve slots with the stars on each paper; also accepted are the BREAKING stamp, two MUST events side by side, and eight people of the year in carved frames of their own.
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The special edition is accepted (E-0722, point 3494). The designer: "after this we want to conceptualize the "read old news" page"; "then we get the newspaper list page"; "go ahead and concept art the newspaper page. start with codex first".

## Setup

- `prompts/old-papers-brief.md`: a loose brief for Codex as the concept artist, four different ideas; references are an accepted week's paper, the accepted special edition and the accepted journal.
- `concepts.sh old-papers ref-week ref-year ref-journal` draws them (ChatGPT subscription, $0) into `raw/pics/`.

## Result

**Round 1, Codex's four ideas** (2026-12-28, 12 minutes; `raw/pics/old-papers-1..4.png`; shown at https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH#old-papers, waiting for the designer's pick):

1. Tavern lines: papers on cords on the tavern wall, a cord a season; the special edition on a banner.
2. Printer's table: a sorting tray, the special edition open beside it.
3. The wheel: papers around the special edition, a lever a side for the years.
4. The campaign map: footprints from paper to paper.

A Haiku look: all words right, weeks 1 to 12 each once in all four; 1 the clearest at a glance, 4 the most charming; 3 has tilted papers, one overlapping, and no clear start of the year; in 4 the second row runs backwards. *For the pick:* the year's first paper is itself the special edition about the year before (point 3419), so a year has eleven weekly papers.

**Round 2** (point 3504): the designer picked 2, "but the theme should be like office where newspapers are stored". Three offices by Codex on the same layout: `prompts/office-brief.md`, `offices.sh` -> `raw/pics/office-1..3.png`. Shown (tab "Reading old papers"). A Haiku look: all words right in all three; A (the clerk's archive) the clearest, though more a library; B (the editor's office) most a newspaper's store; C (the cellar) a vault rather than an office, its papers dimmer.

**A usual paper with two MUST events** (point 3506): an edit of the accepted winter paper, `prompts/two-musts.txt` with `draw.sh`; stories e0053 and e0058 of the final event list. Shown (tab "Papers with MUST events"). The right line was too long and printed smaller: `two-musts-2` shortens it.

**Picked** (point 3511): two MUST events side by side. The office: first read as B; the designer then said C, the cellar, "because it doesnt have windows" (point 3512), with Week 1 as a paper and a year that is not complete: `prompts/cellar-full.txt`, `cellar-part.txt`.

**The stamp on a MUST story** (point 3511): four looks by Codex, each on the two-event paper (URGENT twice) and on one with a lone event (BREAKING): `prompts/stamps-brief.md`, `stamps.sh` -> `raw/pics/stamp-1..4-two|alone.png`.

The designer (point 3516): "ugly"; always BREAKING; "slightly diagonal, fading ink". Three real ink stamps on both papers: `inks.sh` -> `raw/pics/ink-a..c-two|alone.png`.

A Haiku look at the ink stamps: the word right in all six, no face or title covered; C (the word alone) the most like worn ink, A the easiest to read, B a printed badge.

**The people of the year** (point 3518): a sheet of ten proposed awards in the accepted page's look: E-0722 `mock/year/`, `?people`; its list `AWARDS` in `data.py`. Shown as the tab "People of the year".

**The stamp is C, accepted** (point 3519): `ink-c-two` and `ink-c-alone`, filed as `screens/paper-6-two-must-events.jpg` and `paper-7-special-edition-must-event.jpg`.

**The running year, corrected** (point 3523): no "Year So Far", the large frame is empty: `prompts/cellar-part-2.txt`.

**The stars** (point 3525) on top of each paper, the week's highest event: `prompts/cellar-full-stars.txt`, `cellar-part-stars.txt`. A Haiku count on enlarged halves: every number of stars right in both, none beside a label, all words right.

**What stands at the left while the year runs** (point 3527): no frame; four ideas by Codex, `prompts/corner-brief.md`, `corners.sh` -> `raw/pics/corner-1..4.png`: the cellar press, the archivist's press with keepsakes, the engraver's corner (a half-carved goat stealing a hat), the printer's shelf (a block a week). Shown. A Haiku look: no frame left, stars and labels right in all; 3 the best and quiet, 1 charming but bright, 4 reads as a menu. The bigger middle star (point 3528): `cellar-full-five`, right.

**An empty board with a carving** (point 3533): three carvings, `prompts/carved-1..3.txt`: the press in a wreath of the seasons, the goat with the hat, the fort at sunrise. The first draws kept a thin metal rim with rivets (a Haiku look found it after they were shown); `carved-1..3-b` are without it, checked on enlarged crops: no rim, stars and labels right.

**Accepted** (point 3540): the cellar with carving 3, the fort at sunrise; filed as `screens/old-papers-1-year-over.jpg` (`cellar-full-five`) and `old-papers-2-running-year.jpg` (`carved-3-b`). Still open here: the awards of the people of the year (point 3518).

**The awards again, each on its own woodcut pedestal** (point 3544): the designer's seven, and eight new ones to choose from (Boss Slayer, Never Hurt, Hero of the Raid, Best Teacher, Best Earner, Best Newcomer, Happiest, Grumpiest). Fifteen pedestals in the Vivid Woodcut, colour: `prompts/pedestals-d..f.txt` (`pedestals-a`, with an arch and a large thing above, left too little room for the figure), cut by `cut_pedestals.py` into E-0722 `raw/pics/ped/`, with the height the feet stand at; the sheet is E-0722 `mock/year/` `?people`.

**Not pedestals: a carved frame round each, as before, its own for every award** (point 3549): eight awards, the list is full with Best Loaner. `prompts/frames-a2|b2.txt` (the first draws, `frames-a|b`, were too wide and low for a standing figure), cut by `cut_frames.py` into E-0722 `raw/pics/fr/` with each frame's empty inside measured. Now on the year's page itself, two rows of four, the first row whole on the first screen (ends at 859 of 879 px). A Haiku look: every figure stands inside its frame, heads clear of the emblems, awards read at a glance; the bandaged helmet is the weakest emblem; pink cut-out edges on some of v5's stand-in sprites.

## Verdict

All accepted (point 3552). Reading old papers is a cellar archive: one year on one screen, twelve slots, the stars of the week's highest event on each paper, the Year in Review at the left once the year is over and a carved empty board until then. Every MUST story carries a red BREAKING stamp; two at once stand side by side. The people of the year are eight awards, each in a carved frame of its own. Notes for the implementor: [concept-art.md](../../docs/design/concept-art.md) "Reading old papers" and "The special edition"; rules: [events.md](../../docs/design/events.md).
