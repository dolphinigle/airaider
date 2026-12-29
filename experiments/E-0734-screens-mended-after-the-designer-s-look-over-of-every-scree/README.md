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

1. The people screens (mercs, thralls, captives) in one UI, and one way to show somebody who is not available: the newspaper's stamp on the face.
2. The Exercise Yard's building page: only who is training now, and a big button to the teaching screen.
3. The reveal screens in the look of all other screens.
4. The Warehouse's chests: like the rest, then a link to Fortune.
5. The quest map as the quest board's core UI, the map upright, an empty wooden board above it before the Contracts Office.

## Setup

`mock/<screen>/`; built into `mock/play/` (not in git). Page: "Screens made better", https://claude.ai/artifact/SrWHwAdjMwgW3uqRLhw387 (one page, a tab a screen).

## Result

### 1. People (waits for the designer)

`mock/people/`: `python3 mock/people/pack.py; python3 page.py`; check: `bash ../E-0674-*/heavy.sh node mock/shot.cjs mock/play raw/look mock/people/steps.json`. All of it *Claude's*, from the note "all the poeple screen, ie thrall captive merc should have the same ui so players are not confused":

- **One screen in place of the Roster and the captive list**, with four tabs: Everybody, Mercs, Thralls, Captives.
- **Every fact in the same column for everybody:** strip, face, name with race and gender, state, attributes, traits, skills. The bar under the name is experience, for a captive the training. Only the last column differs: Morale or Terror with the relic, or the captive's price as the button.
- **The right card** has the same parts at the same height; a captive's buttons are Sell, Let go, Make a thrall, Win over, the last two leading to the teaching screen (point 3713).
- **Who is not here is stamped over the greyed face,** in the newspaper's red ink (E-0726's stamp C: the word between two lines, a little tilted, worn): AWAY (on a quest, on loan, ran away), BUSY (in a lesson, being won over), SOLD (leaves this week). The reason and the weeks stand under the name. One filter shows them all.
- *Stand-ins:* who is on loan, in a lesson or gone.

Haiku read the stamps and the reasons right on every row and took them for "not available" at once.

## Verdict

None yet.
