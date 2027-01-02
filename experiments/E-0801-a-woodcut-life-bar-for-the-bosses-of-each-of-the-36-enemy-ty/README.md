---
id: E-0801
title: A woodcut life bar for the bosses of each of the 36 enemy types
date: 2027-01-02
status: running
type: lab
question: Can the boss's name and life bar be one woodcut piece for each enemy type, easy to read in play?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer picked ideas A (something grips the bar's ends) and B (a banner) of E-0791 and wants one kind of bar for each enemy type (D-1103 points 4478, 4481): "A or B are great. ideally we have one kind of bar per enemy type. go aehad."

## Setup

- The 36 pieces, a sentence each: [TABLE.md](TABLE.md), made by `bars.py` with the prompts. Style attached: ideas A and B, and four title plates.
- Draw: `bash draw.sh <key> raw/pics/style.png raw/pics/plates.png` (Codex subscription, about a minute; a picture that exists is skipped).
- Cut and measure: `python3 cut.py [key ...]` takes the background off, finds the empty life slot and the calm strip for the name, writes `raw/cut/<key>.webp` and `raw/cut/bars.json`, tries name and a 60 per cent life on a scene of film 5 (`raw/try/`), and says what is wrong (no slot, short or thin slot, little room for the name, touches the edge).
- Haiku looks at the trials.

## Result

Pilot of four (beasts, western-kingdom, slimes, ghosts): slot and name strip found in all; Haiku: names clear, red inside its frame, clean edges. The ghosts' name was weak on mid-grey, so their cloth is nearly white now and drawn again. The other 32 are being drawn.
