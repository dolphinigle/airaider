---
id: E-0618
title: "Thrall splash pilot: does the disposition show in the pose and face"
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: With the merc splash method and the disposition leading, does a player read each thrall's disposition from the pose and the face?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 1954: a thrall's disposition must show in the face and pose; how is open. Point 1992: pilot it now. If the pictures of different dispositions look like one another, the brief changes before any thrall table is written.

## Setup

1. `pick.py`: one thrall for each of the 28 dispositions in the E-0564 table, at random; no archetype twice, no job twice before all are used. Large-bulge men and looks drawn before are left out. The 16 to draw: the 12 dispositions with the biggest shares and four captivity ones; 8 men, 8 women, 16 tables, all nine races. -> `pick.json`
2. `thrall.py write`: one Opus low call plans all 28 side by side. The merc brief (E-0613, E-0614) with a thrall part (Claude's, for the designer to judge): the disposition leads, in the body first and then the face; the viewer is the one who runs the hold, and how a thrall meets that look is the disposition; close dispositions told apart; Defiant angry in action with the work tool, never straining at a wall chain (D-0908 to D-0910); restraints worn as the table gives them. No mix is given: the writer chooses each kind and pose freely (pt 1983). `dispositions.json`: the game's own words for each. -> `lines.json`
3. `thrall.py prompts`, `draw.sh`: E-0564 `lean()` with the cutout wording (pt 1988), the Codex subscription, one try each.
4. A blind test on the words: a cheap model reads each pose, place and faces without the disposition and names it from the list of 28.
