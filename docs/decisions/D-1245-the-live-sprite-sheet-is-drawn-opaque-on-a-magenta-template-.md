---
id: D-1245
title: The live sprite sheet is drawn opaque on a magenta template with a black outline and no effects, and cut.py keys it; the splash stays transparent
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-05
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1214, D-1215]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0462]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0462 found that asking gpt-image-2.5 for transparent output is what makes the live sprites soft at quality medium (every 2.5 and 2.6 model; the template, the background words and the splash's background change nothing). Opaque output on magenta with a near-black outline asked for in the last line gave heads 1.6-2x sharper than today's transparent sheets. The drawn attack burst was the one place the model left un-inked and a pink rim survived the key; telling it to draw no effects removed the burst and closed the outline round every cell (16 of 16 Haiku reads with no effect, fringe 0 by code).

## Decision

The designer's ruling (D-1103 point 1057), verbatim: "ok i think in that case, i made up my mind. lets' keep 2.5 with magenta, but instruct so it has clear black borders, so that the magenta is very very sharp contrast. i DONT WANT ANY MAGENTA COLORED borders in my sprites." / "(1) try instructing the model to not DRAW any effects (on sprites) (splash still use transparency so its fine) -- effects will be done by particles anyways." / "for the splash image do you give them magenta splash or transparent splash? because for splash we want transparent, transparent splash is good. i think it only becomes blurry for sprites".

How the engine does it (Claude's):
- **The sheet call** (`v5/server/unitart.ts`): `images/edits` with `background: 'opaque'` on `server/unitart/t-v76-mag.png` (t-v76 with its clear px made flat #FF00FF, E-0462's `t-K-mag.png`), the transparent splash as the look reference. gpt-image-2.5-sunburst, medium.
- **The sheet prompt** (`sheetPrompt`, E-0462 `prompt-noeffects-*.txt`): the first line drops "the cells' backgrounds transparent" and calls the stand-in's burst a reach marker ("leave no stand-in and no burst"); the wind-up and attack are "shown by the pose and the weapon alone"; the sheet's ink line drops its cut-out words (`INK_SHEET`); then an Effects line (draw no effect; the game adds every effect) and the magenta Background line, last (AGENTS.md: a keyed background line goes last), which asks for the near-black outline all round every figure and bans magenta and near-magenta hot pink on the character.
- **The pose sources:** the writer's attack rule and the sheet slots' pose ideas (`data/poses.json`: idle, wind-up, attack, hurt, victory, serious, leisure, rest, work) lose their drawn effects (arcs, bursts, trails, sparks, spell glows, steam, smoke). The splash and face ideas keep theirs. E-0206 `pose-writer-rules.md` says the same.
- **The cut** (`cut.py`): an opaque sheet is keyed by `server/unitart/magenta_key.py` (E-0462's key_magenta2 and key_magenta3 word for word: border-connected magenta, enclosed pockets found by hue, rim un-mix and despill; about 5 s a sheet), the cyan lines kept for the cell finder and every faint px within 3 px of a line cleared (the key turned the line's soft edge into ghost strips beside it); a sheet that already has alpha (art drawn before) is cut as before. The image check sees the keyed sheet.
- **Unchanged:** the splash (transparent output, its full INK line and Background line), `tools/fx-read.py` (it reads body points, held items and their glow circles from the cut frames, which do not depend on drawn effects; fewer drawn `sources` is expected).

## Consequences

- AGENTS.md's global "real transparency, never magenta" rule (D-1103 points 281-283) and the word-for-word ink line rule (point 924) get the live sprite sheet as their one exception; point 864's "a short burst" is replaced for sprites.
- unit-redraw.md sections 4 and 5 say so.
- Open: a merc in pink or purple clothes (the ban is on #FF00FF and hot pink only), a ranged or magic merc under "draw no spell", a stand-in with no burst. They fold into the v6 prompt trim (point 1058).
- The live redraw (E-0462 "Live port", a dragonkin caster): every step ran (169 s); no effect drawn on the wind-up or attack (Haiku); 7 magenta-ish px left on the keyed sheet, none at an edge, 17 over all frames.
- Open: the key's outer-edge despill greys the edge band of a rose, purple, plum or pink garment (E-0462 pocket follow-up), to fix before such a merc; the spec check rejects a pose that names its gear in other words ("the dark orb" for "the black-water orb": all ten poses fell back to the dealt ideas in the live redraw), older than this change, for the v6 prompt pass (point 1058).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
