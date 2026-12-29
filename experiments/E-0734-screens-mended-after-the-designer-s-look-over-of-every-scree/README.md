---
id: E-0734
title: "Screens mended after the designer's look-over of every screen: the people screens in one UI, AWAY stamps, the Training Pit, the reveals, the Warehouse, the quest map"
date: 2026-12-29
status: done
type: lab
question: What do the screens look like that the designer sent back in the look-over of every screen?
verdict: "All accepted: AWAY, BUSY and SOLD stamps, the training buildings and the Warehouse as doors to their own screens, the reveal with new texts on its black cards, the early quest board with the wide map and bare planks above it."
decisions: [D-1103]
commit:
---

## Question

The designer went through every screen (E-0730 `notes.md`, each note verbatim). What was only a note is in the design pages (point 3713). The rest needs a new look, a mock each, shown before anything is painted:

1. The Roster and the captive list: one way to show somebody who is not available: the newspaper's stamp on the face.
2. The Exercise Yard's building page: only who is training now, and a big button to the teaching screen.
3. The reveal screens in the look of all other screens.
4. The Warehouse's chests: like the rest, then a link to Fortune.
5. The quest map as the quest board's core UI, the map upright, an empty wooden board above it before the Contracts Office.

## Setup

`mock/<screen>/`; built into `mock/play/` (not in git). Page: "Screens made better", https://claude.ai/artifact/SrWHwAdjMwgW3uqRLhw387 (one page, a tab a screen).

## Result

### 1. The Roster and the captive list, with stamps: accepted (point 3715, "looks fine")

**Round 1, one screen for mercs, thralls and captives with tabs: wrong reading, removed** (point 3714: "merc and thrall has one ui, captive another"; only the code shares the unit list). In git at the commit "E-0734: mercs, thralls and captives on one people screen".

**Round 2: the two accepted screens, patched.** `python3 mock/lists/build.py; python3 page.py`; check: `bash ../E-0674-*/heavy.sh node mock/lists/shot.cjs mock/play raw/look mock/lists/steps.json`. *Claude's:*

- **Who is not here is stamped over the greyed face,** in the newspaper's red ink (E-0726's stamp C: the word between two lines, a little tilted, worn; `mock/lists/stamp.css`), and large on the picture at the right: AWAY (on a quest, on loan, ran away), BUSY (in a lesson, being won over), SOLD (leaves this week). The reason and the weeks stand under the name. The filter "On a quest" became "Away or busy".
- **Captives: Make a thrall and Win over lead to the teaching screen** (point 3713).
- *Stand-ins:* who is on loan, in a lesson or gone.

Haiku read every stamp and reason right on the Roster and took them for "not available" at once.

### 2. The Exercise Yard and the Training Hall as buildings; the Warehouse without its chests: accepted (point 3716)

`python3 mock/pit/build.py; python3 page.py`; check: `bash ../E-0674-*/heavy.sh node mock/pit/look.cjs pit/lesson-3 training/lesson-2 warehouse/store-3`. E-0678's `hall.html`, patched. The notes: "this one should just be "who is currently training", and a big button pointing to the deicated screen"; "deprecated i think? make it like the rest then just link to the fortune". *Claude's:*

- **The building's page:** its toggles as everywhere, how much faster lessons go, the two lessons now (point 3420: two at once, from the start), each with the pupil large, what they learn (Smithing 9 to 12, or "becomes a thrall"), the teacher, a bar with the weeks left. A free place says so. No choosing and no stopping here.
- **One big green button:** "Give a lesson", or "All lessons" when both places are taken. It, a lesson and the free place all open the teaching screen.
- The upgrade "A second trainer" is gone, as a lesson has one teacher (point 3420).
- **The Warehouse:** the tab with the chests is gone; a big button opens the Inventory (point 3716; it led to Fortune at first).

### 3. The early quest board: accepted (point 3718); the reveal: accepted (point 3719)

`python3 mock/reveal/build.py; python3 mock/board/build.py; python3 page.py`; check: `bash ../E-0674-*/heavy.sh node mock/reveal/look.cjs`. The accepted pictures stay; only what lies on them is new. *Claude's:*

- **The reveal** ("not yet consistent with the rest. not the balck, the texts, like the star count on skills etc."). First tried as cream paper cards; the designer: "no the balck semit ransparent cardds is better, we want that. i just want to change the texts." Now the black see-through cards and both buttons stay as accepted, and only what is written on them is new: every skill with its row of stars (no "3" with a star), the finished icons with their paper rim, the kind's painted shield, the letters of the other pages.
- **The quest board** ("this should be the core ui, since our map is portrait not landscape"): read as a slip, because the world map is wide (4000 x 2250) and quest-9 shows it wide, while the early board (quest-3) had a tall one. So the early board gets the wide map in the same corner, and bare planks above it until the Contracts Office is built.

## Verdict

**All accepted (points 3715, 3716, 3718, 3719).** Saved in concept-art.md: the stamps on the Roster and the captive list, the training buildings, the Warehouse, the early quest board, the reveal. Two of my readings of the notes were too wide and came back: one screen for mercs, thralls and captives (point 3714), and paper cards on the reveal (point 3719).
