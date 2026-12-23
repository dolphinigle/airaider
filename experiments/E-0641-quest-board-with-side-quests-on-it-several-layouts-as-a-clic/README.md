---
id: E-0641
title: Quest board with side quests on it: several layouts as a clickable mock (v6 screens)
date: 2026-12-23
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Where do the side quests go on the quest board, so they read at a glance beside the accepted posters?
verdict: "As notes stacked above the map in the right column (at most four), each with its requester's name; the squad screen has none, a small window over the board fills them."
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The accepted quest board (E-0615, `quest-1`, `quest-3`, `quest-4`) has only quests. The designer wants side quests on it, as in v5 (D-1103 points 1139, 2160), and several layouts to choose from (point 2168). Which layout?

## Setup

`mock/` is a clickable page: five layouts of the same content, three weeks (early, normal, full). `build-img.py` cuts the posters out of the accepted finals and packs the pictures into `pics.js` (made again by running it); `app.js` draws; `shot.cjs <out dir>` photographs every layout and lists what is cut off or overlaps; Haiku looks at the pictures.

- **The content, v5's** (requests.md, captives.md): the Contracts Office's supply order and merc loan, the Broker's Hall's captive request and its harder one with a trait; at most two a building. A note shows the building, what is wanted, who or what fills it, the weeks left and the gold. A click opens it: Deliver, Send, Hand over or Train, and the 10 gold reroll. The clients and numbers are *Claude's* examples.
- **A, Under the map:** the accepted board; the map is shorter and the notes hang under it, two across.
- **B, Row at the bottom** (v5's place): wide notes along the bottom; posters about a fifth smaller, all seven in view, four across.
- **C, Column:** the notes in one column between the posters and a narrower map.
- **D, On the map:** the accepted board; the notes are small tags on the map, tied to the fort, since they are filled from home.
- **E, One board, no map:** posters five across, notes at half a poster's size after them, nothing scrolls.

## Result

**Layout A, with the notes above the map** (point 2169): two rows hold the usual four; a third row lies over the map; nothing scrolls. `frame.py` makes the drawing's guide: the accepted board (E-0615 `FQBg`) with the mock's right column in it, for the same seven quests; `prompts/Q1.txt` redraws only that column, and the posters are kept from the accepted picture.

**The picture, round 1:** `prompts/Q1.txt` drawn twice (`Q1`, `Q1b`), `merge.py <drawing> <out> 1046 58` keeps the accepted posters and takes only the right column. Haiku: every number right in both, no seam seen, no lines crossing. `Q1b` is Claude's pick (all seven quests have their point; `Q1`'s chain tag has none). The neck ring reads as an open shackle in `Q1`, a closed loop in `Q1b`. Shown on the mock's Pictures view.

**Round 2 (point 2170):** every note names who asks, and two of the four come from a faction (the Southern Isles, the Wolfkin Tribes): the note is a small version of that faction's poster (its paper and banner), and the pay adds its favour, *Claude's* "+2" (v5 pays a tenth of a request's surplus, about a sixth of a quest's favour). The mock's column is now as wide as the painting's. `prompts/Q2.txt`, drawn twice.
`Q2b` is the better (one point per tag; `Q2` has stray points). Haiku: names, numbers and banners right, but the Mill Owner's cooking pot was missing, so `prompts/Q3.txt` added it and only that row was merged in (box 1070,390 to 1335,451, on blank paper). **`raw/pics/Q3-m.png` is the picture shown.**

**Round 2 accepted** (point 2171): `Q3-m` is `screens/quest-1-selection.jpg`.

**Round 3, the week of complications:** the accepted board (E-0615 `FQC`) with four side quests: one in a conflict (the Wolfkin against the Elven Woods: +3 and −2 favour, 2 of 4 armaments in stock), one a merc is already away on, one from the Elven Woods, one nobody can fill. `frame.py Q4`, `prompts/Q4.txt` drawn twice, `merge.py Q4 Q4-m 1067 53 4`; `Q4` is the better (`Q4b` lost a map line). `tint4.py` brings the Broker's Hall note back to grey and fades the done one: **`Q4-f.png`**. Waits for the designer.

**Round 3, assignment, mock only** (`mock/assign.js`, panels cut from the accepted `quest-2`): 1, a window over the board with whoever can do it; 2, the side quests stacked under the quest's notice on the squad screen, the unit selector lighting who fits the picked one. A third, a whole screen for each side quest, was mostly empty and dropped before showing. Waits for the designer.

**Round 3 accepted** (point 2172): `Q4-f` is `screens/quest-4-complications.jpg`; assignment goes on with mock 2, beside the squad. **Next:** draw it as an edit of the accepted `quest-2-assignment.jpg` (new left column, lit cards in the selector), the rest kept.

**Assignment dropped** (point 2173): the squad screen has nothing of side quests, as in v5; `quest-2-assignment.jpg` stays. A side quest is filled from the small window over the board (mock 1).
