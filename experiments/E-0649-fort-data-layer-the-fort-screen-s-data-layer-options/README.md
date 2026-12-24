---
id: E-0649
title: The fort screen's data view, options
date: 2026-12-24
status: done
type: lab
question: How should the fort look when the player switches from the pretty view to the data view, as in Civilization?
verdict: "C, the colours: each room filled with one colour for how well it runs, with its key icon and one big number (D-1103 point 2217)."
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 2214): a "data" version of the fort screen, like Civilization's toggle between the pretty map and the data layer.

## Setup

- Facts from v5: the hold's layers (`web/hold/Hold.tsx`: Rooms, Jobs, Toggles, Build, Decorate), the Jobs layer's card (`web/jobs/JobCard.tsx`: name, tier, one number, the workers' faces with levels, empty places), the Toggles layer's card. D-1199: the hold's layers are like Civilization's lenses.
- Drawn over the accepted `screens/fort-4-one-row.jpg` (its rooms read by Haiku): `compose.py`, `drawall.sh jobs.txt`.
- **A** plates: the painted fort sinks back, a data plate on each room. **B** the plan: the whole world becomes a parchment plan, rooms as board-game tiles coloured by kind (Civilization V's strategic view). **C** colours: each room filled with one colour for how well it runs, one big number, a row of buttons for what is shown. **D** the flow: goods as rivers between the rooms.
- *Claude's:* the layer switch becomes three buttons, the pretty view, the data view, Decorate: the data view takes in the Jobs and Toggles layers. The numbers on the rooms are examples.

## Result

Round 1 drawn first try, about two minutes each. The page: https://claude.ai/artifact/Re9TJdqKZeh6SG5Mczp4zA (a tab an option, a button flips to the pretty view).

Haiku's read: names, numbers and the interface round the fort hold in all four; everyone adult. C reads easiest; A's second lines and level discs are small. Slips: A has extra empty places in five rooms; B's Smithy is yellow, not green, and its Cellar not faded; D kept a fourth layer button, has wrong tiers, and its books ribbon runs under two other rooms, so it reads as feeding them.

## Verdict

C (D-1103 point 2217): "i think C is good enough. in particular, it "reuses" the production building key icons." Saved as `docs/img/concept-art/screens/fort-5-data-view.jpg`. C shows no workers, so the Jobs and Toggles layers still need a place.
