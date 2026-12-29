---
id: E-0734
title: "Screens mended after the designer's look-over of every screen: the people screens in one UI, AWAY stamps, the Training Pit, the reveals, the Warehouse, the quest map"
date: 2026-12-29
status: running
type: lab
question: What do the screens look like that the designer sent back in the look-over of every screen?
verdict:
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

### 1. The Roster and the captive list, with stamps (waits for the designer)

**Round 1, one screen for mercs, thralls and captives with tabs: wrong reading, removed** (point 3714: "merc and thrall has one ui, captive another"; only the code shares the unit list). In git at the commit "E-0734: mercs, thralls and captives on one people screen".

**Round 2: the two accepted screens, patched.** `python3 mock/lists/build.py; python3 page.py`; check: `bash ../E-0674-*/heavy.sh node mock/lists/shot.cjs mock/play raw/look mock/lists/steps.json`. *Claude's:*

- **Who is not here is stamped over the greyed face,** in the newspaper's red ink (E-0726's stamp C: the word between two lines, a little tilted, worn; `mock/lists/stamp.css`), and large on the picture at the right: AWAY (on a quest, on loan, ran away), BUSY (in a lesson, being won over), SOLD (leaves this week). The reason and the weeks stand under the name. The filter "On a quest" became "Away or busy".
- **Captives: Make a thrall and Win over lead to the teaching screen** (point 3713).
- *Stand-ins:* who is on loan, in a lesson or gone.

Haiku read every stamp and reason right on the Roster and took them for "not available" at once.

## Verdict

None yet.
