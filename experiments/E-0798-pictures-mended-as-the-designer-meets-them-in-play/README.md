---
id: E-0798
title: Pictures mended as the designer meets them in play
date: 2027-01-01
status: running
type: lab
question: Can a fault the designer meets in play be painted out of a finished picture without changing the rest of it?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer names a picture with a fault by the ID it shows in the game (D-1103 point 4397). Can it be mended, or does it have to be drawn anew with its faces and its sprite sheet?

## Setup

1. **Which one:** the ID on the picture, or the save that came home from the other PC (`airaider-data/releases/from/<PC>/saves`, the person's `look`).
2. **See the fault:** Haiku, on the enlarged part as well as on the whole. On the whole picture it counted two arms; on the part, three hands.
3. **Paint it out:** `prompts/<group>-<who>.txt` names what goes, where it is, and what stays; `draw.sh <name> raw/before/<name>.png` on the Codex subscription, the splash attached.
4. **Lay only the changed part over the old sheet:** `paste.py <group>/<who> <mended>`. The sheet before goes to `airaider-splash-v6/replaced/E-0798/`.
5. `v6/tools/media/cut_people.py <who>` cuts the game's pictures anew. The next build brings them.

## Result

| Picture | Fault | Mended |
|---|---|---|
| `westerner-woman/alchemy-6` (Corinna) | a third hand at the right edge, under the perfume | 2 January: one try, 62 s. Outside the arm the new picture differs from the old by less than 5 of 255; 6.2 % of the splash laid over. Her 14 small figures were right |

## Verdict

Open: one picture so far.
