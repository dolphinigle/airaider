---
id: E-0664
title: Place art: the Tavern and the Torture Chamber through their six tiers, each room drawn from scratch from its agreed concept
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Drawn from scratch from their agreed concepts, do the Tavern and the Torture Chamber climb plainly through six tiers and still read as themselves?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The six forts are accepted (D-1103 point 2408) and so are the names and room concepts (point 2431). The step after that is one building through its six tiers. If the rooms of one building look alike from tier to tier, or stop reading as a tavern or a torture chamber, the concepts need more than two sentences before the other 51 are drawn.

## Setup

- `rooms.py` writes the prompts: the agreed name and concept (E-0648 `tiers.txt`), the tier's materials named once (above the ground for the Tavern, a basement's for the Torture Chamber), a mood, "design it yourself", the measure picture (five of our people in a line, E-0651). No picture of a fort or of another tier (points 2354, 2401).
- `api.py high 3072x2048`: GPT Image 2.6 Sunburst, two takes of each, about $0.11 a picture. `trim.py` cuts the top strip to 16:9; `check.py` is Haiku's read; `show.py` makes the page's pictures.
- Outdoors through the windows is painted for now; the transparent windows come when a room is made for the game.

## Result

- **Ceiling beams at tier 1** (trials, 12 pictures, $1.02, `raw/pics/trial*`): with "the top edge cuts through the back wall" both log rooms had roof beams over the top 10%; naming the chimney and windows it cuts, and "that wall alone fills the top edge", cleaned the Torture Room and not the Tavern. So every room is drawn a sixth taller and the top strip is cut off, with no resizing.
- **All 24 drawn** (27 pictures with three redraws, $2.96; with the trials about $4.0). Haiku on the trimmed pictures: no ceiling, blood or lettering in any; the Torture Chambers empty of people; every Tavern guest a clothed adult. Redrawn: the Tavern T2a and T5b (one small guest each that Haiku could not call an adult; the guests are now "between forty and sixty, weathered humans, bearded dwarves"), the Torture Chamber T4a and the Tavern T2a (beams under the trim).
- **Open for the designer's eye:** the Torture Chamber T4a has its coal pit in the middle of the front floor, where the mercs stand (T4b's floor is clear); Haiku calls T6a an "ice throne chamber" before a torture chamber.
- On the page (E-0648, tab Six tiers), with the accepted Tavern T3 and Torture Chamber T4 beside the new takes. Waits for the designer's picks.
