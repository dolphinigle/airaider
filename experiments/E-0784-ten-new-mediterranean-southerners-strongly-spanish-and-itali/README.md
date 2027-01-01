---
id: E-0784
title: Ten new Mediterranean Southerners, strongly Spanish and Italian: how the heritage feels
date: 2027-01-01
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does a Southern human drawn as plainly Spanish or Italian feel right to the designer?
verdict: yes, all ten are accepted and join the Southern table  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 points 4295, 4296: no new Polynesian looks; the designer wants ten new Mediterranean entries for the Southern table, at least one bara, to see how it feels. The finished cast has 143 Mediterranean people already (69 women, 74 men), mostly of harbour, olive, wine and stone trades; these ten lean on dance, carnival, bullring, volcano, serenade.

## Setup

`pilot/lines.json`: the ten plans, by Claude. `draw_new.py` (from E-0763 `draw_pilot.py`) writes the full rows, then pose and place, then the prompts; `run.sh` runs it all and draws on Codex (`draw.sh`); `look.py` is Haiku's look. Five women (voluptuous, slender, toned, curvy, mature), five men (two bara, hunk, slender, mature).

## Result

Ten splashes, `raw/pics`, 1 January 2027, on https://claude.ai/artifact/Kye5gpjYdusQ7N9wdJg7BV#mediterranean. Three drawn again (first tries in `raw/pics/old`): a church cross in the distance behind the dancer and the bullring swordsman, a doubtful third arm on the wine grower. Haiku passes all ten now.

*Learned:* a Spanish town in the open brings a church tower with a cross by itself. Close the place in (courtyard walls, arena stands), which says what to draw and needs no ban.

## Verdict

Accepted (D-1103 point 4299: "all good except: mail room").

## Into the cast (1 January 2027)

With E-0763's own scripts, which read the people from here (`join.py`, `with763.py`; the order of the sprite lines: `sprites.sh`).

- **Rows and splash lines** in E-0564 and E-0620, the three hand-made prompt changes first put into `pilot/splash.json`; splash as WebP with the faces cut out; backgrounds (all ten right at once); who gets them (`likes.py update`: 10 groups, no fault); poses and sounds in E-0646 and E-0758 (the readers named 66 ideas in the first round and 44 in the second; both lots written again).
- **The sheets:** ten on the Codex subscription, looked at by Haiku whole and enlarged. One drawn again: roguery-7, a bare seat in the torn picture (`redraw.json`).
- **Cut, read and labelled** as E-0763's; `after seen` writes E-0744 `raw/bulk/cast-seen/7840.json`.

- **Done and checked, 1 January 2027, evening:** nobody lacks anything, no line or ground left in a cut; the most taken out of a figure 94 specks of pink cloth (roguery-7); one picture touches the sheet's edge (firearm-7, hanging from her hook).

## Next

Folder 1 packs the ten with E-0763's: they stand in its `pack-names.txt`, the steps in its README "Next" 1. southerner-man--animal-handling-7 was drawn once more on 1 January, evening (the cell line had sliced his bull in picture 6), cut and read again, and is the last name of the list.
