---
id: E-0773
title: "How converting a captive looks for v6: the weeks to recover, the two penalties and the traits that change them, before and after"
date: 2026-12-31
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How does the player see, before and after, how long a converted captive recovers, what they lose, and which traits change it?
verdict: "One block on the accepted screens: the weeks to recover, a bar each for work and Morale or Terror with what is lost, and the traits that change them in words. Accepted at the first look."
decisions: [D-1103]       # points 4095, 4099, 4103
commit:
---

## Question

v6-todo A9. The designer (D-1103 point 4095): "ie you should be able to see how long a conversion gonna take, the penalties, what traits affect those".

## Setup

No drawing. The accepted working screens with one new block on them: teaching (E-0721), a unit's own page (E-0732), the captive list and the Roster (E-0734). `mock/conv.js` holds the rule (Captives.md part 10) and the block. `python3 mock/build.py` builds `raw/play/`; `node mock/look.cjs` shoots and measures the 13 states, `node mock/page.cjs` clicks through the whole page (both through `../E-0674-*/heavy.sh`); `mock/see.sh` lets Haiku read the pictures.

Page: https://claude.ai/artifact/W1uLT4eiT1AqgywdUHuiQ1 (slug `eaf94620-9c85-440d-93a1-b9084056b6fa`).

## Result

*All Claude's, accepted with the page (point 4114: "Rest good"):*

- **One block everywhere:** an hourglass with the weeks to recover; a bar for Work and one for Morale or Terror, what is lost hatched in red with its percent beside it; next to each the traits that change it, in words: "Zealous 25% longer", "Lazy 50% more", "Kind 25% less".
- **Before, on the teaching screen:** the captive's two buttons in the row show the weeks. On the card merc or thrall at the top, the block, then the teachers, each with the weeks the captive would need with them; the quickest is taken first. Under it: 1 week, whose work stops, "Takes a bed" or "Takes a cell". No free bed: the button says so. Another conversion in that building: "Instead of Runa".
- **Before, on the captive's page:** both ways under each other, each with its best teacher.
- **After, on their own page:** the same block under XP and Morale, with the weeks left and what is still lost this week; "Taken prisoner" or "Recently converted" stands in the list of what makes the Morale or Terror.
- **The captive list:** Make a thrall and Win over say the weeks to recover. **The Roster:** a red hourglass with the weeks left beside the XP bar.
- Haiku's first look: "▲25%" beside a trait did not say what it changes, and a percent on the red hatching was hard to read; so words, and the number beside the bar.
- **Tight:** on the two fullest pages (three injuries, relic, every mood) the block shows the traits as pictures only, and the Morale list scrolls by one to three rows while they recover.
- *Stand-ins:* the captives' levels, teachers, who recovers.

**Changed by the designer (point 4117):** the teaching screen's rows had no traits and no attributes, nor had E-0721's; now every row of the three lists is name, traits, attributes, skills. Make a thrall and Win over at the right edge, no "Captive" label. `look.cjs` now also measures whether a row's parts run into each other (none do) and where the buttons end (9 px from the edge in every row).

**Accepted (point 4119), with the table's two buttons as icons alone and the merc/thrall list in the captives' structure:** `mock/rows.css` is the one row; `node mock/cols.cjs raw/play` measures the columns of the three lists (the same places; teaching the same at its scale).

## Next

Nothing. The notes for the implementor: concept-art.md "Converting a captive".
