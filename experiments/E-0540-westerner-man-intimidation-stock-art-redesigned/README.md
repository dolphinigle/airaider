---
id: E-0540
title: westerner man Intimidation stock art redesigned
date: 2026-12-16
status: done
type: lab
question: Does a new concept drawn by the game's own art tool replace the western man's Intimidation stock picture the designer finds ugly?
verdict: A charming debt collector replaces the bellowing drill sergeant, drawn in one go by the game's own tool ($0.07); waiting on the designer's eye.
decisions: [D-1103]
commit:
---

## Question

The designer: "repalce the western human itnimidation merc art/concept, its ugly. check my seave: Ealhhere hendon" (D-1103 point 1610).

Which picture: the AI log has Ealhhere Hendon (m1964) as a westerner man, top skill Intimidation, archetypes born leader and zen master. Born leader's look is `westerner-man/intimidation-2` (the pit marshal), not drawn yet, so he shows the stock set `img/units/westerner-man/intimidation`: the cashiered drill sergeant (shaved head, red-faced bellow). The browser's save was not opened. By the mapping, 114 of the 127 archetypes of a western man with Intimidation show this stock set today.

## Setup

- `spec.py` writes the new concept over the `intimidation` row of E-0354 `specs/westerner-man.json` (the stock set's spec: server/unitart.ts `setLook`, so the in-game pose redraw reads it too); the old row is `old-spec.json`.
- `draw.mts`: the game's `regenerate`, part `splash` (an opaque full illustration, point 1599) then part `sheet`, GPT medium, 184 cm.
- `install.py` copies the run over the stock files and clears two specks beside the idle frame. The old set: `raw/old-set` and the assets repo's history.

## Result

The European silk-voiced debt collector: swept-back chestnut hair, green eyes, an open black silk shirt, a burgundy brocade waistcoat, a black walking stick with a silver wolf-head knob. One run, no re-roll. Haiku's read: handsome, crisp lines, the same man in all twelve cells, two arms everywhere, nothing cut off, no letters; it could not count the splash's fingers.

For folder 2: `v6/tools/merc-looks/looks.json` `westerner-man/intimidation-1` still describes the drill sergeant, and `install.py --check-stock` will see other bytes for this one set.

## Verdict

In the game. Waiting on the designer's eye.
