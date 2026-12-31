---
id: E-0774
title: A trait's popup for v6: what a trait does, where it helps and who has it
date: 2026-12-31
status: running           # planned | running | done | abandoned
type: playtest                 # sim | playtest | lab | judge | research
question: What should the popup look like that a trait opens, so that a player sees at once what the trait does and who has it?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # point 4104
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 4104: every trait can be clicked and opens a popup, as a good's does (E-0731, E-0742). To-do A10 asks for a mock first.

## Setup

From this folder:

- `mock/data.py`: all 124 traits with everything they do, from the settled rules only: Units.md part 9 (attributes, wage, Morale, fights, the building of E-0772), Relations.md part 10 (getting on, love, breaking up), Captives.md part 9 (recovering). The flavor lines are *Claude's*. `python3 -B mock/data.py` counts and checks them.
- `python3 -B mock/build.py`: the page into `raw/page` (10 files, pictures packed in three scripts).
- `NICE=5 timeout 110 ../E-0674-*/heavy.sh node mock/look.mjs brave all`: opens and measures all 124, then takes the named pictures into `raw/look`; `python3 -B mock/ask.py brave`: Haiku looks for faults in them.
- The example company is the Roster's 48 people (E-0715). *In the mock only:* five workplaces moved, orientations, who the avatar is, which buildings stand.

## Result

Round 1, waiting for the designer: https://claude.ai/artifact/4hsse3ustefb9sGWib29af (slug `1e0084b7-e6dc-42fb-973a-b8d3cac7fa68`).

- **It is the good's popup:** same paper, head, cards and Back. The carving at its sides is that of the building the trait helps in; leaves for a trait with none.
- **Left, what it does, by kind:** attributes, work, Morale and gold, in a fight, with others, won over or made a thrall. Good is green, bad is red, whatever the sign. A building that does not stand yet is the grey dashed card.
- **The opposite** is "Clashes with", since that is what it does; a press opens it.
- **Right, who has it:** first those who work in its building now, with their +10%, then everybody else with their workplace. Up to twelve have their names, more are faces only. A press on a face opens the unit's page.
- **All kinds open:** personality, background, body, marks, mood, people, fighting style, orientation, the avatar. Not man or woman, and not the body type (no trait, 3938).

Measured: every popup fits (898 of 1,080 at most, Straight with 43 people), nothing cut. Haiku: no sign hides a face or a name; the "not built" card's words were pale (darkened) and one label wrapped (shortened).
