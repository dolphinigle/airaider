---
id: E-0801
title: A woodcut life bar for the bosses of each of the 36 enemy types
date: 2027-01-02
status: done
type: lab
question: Can the boss's name and life bar be one woodcut piece for each enemy type, easy to read in play?
verdict: "Yes: 36 pieces, all with a measured slot and name strip, a plain red life in them; in the assets as v6/quest-ui/boss."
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

All 36 are drawn, cut and measured; Haiku passed each with the name "Captain Bramblethorn", a life of 60 per cent and a little just lost. Redrawn once: ghosts (a paler cloth for the name), skeletons and tribesmen (the life ran past the frame). A carved life (point 4482: flames cut into red, gold, blue and dark strips, `strips.py`) was too much for the designer and is out (4483): plain colours, as in the pilot; `again.py` made the trials anew.

`some.py <part> <key ...>` cuts a few, `sheet.py` makes the contact sheets, `join.py` files everything in the assets. All side by side: `airaider-data/boss-bar/all.html`.

## Verdict

One picture a kind and two measured boxes are enough; the game's `Battle/BossBar.cs` already draws in these layers and keeps its plain life. With folder 3.
