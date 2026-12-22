---
id: E-0619
title: "Splash and faces for the 105 wolfkin men thralls, the first thrall table"
date: 2026-12-22
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the merc splash method, with the thrall brief loosened to full freedom, give a whole thrall table of varied, likeable pictures?
verdict: Yes, once each picture is a slice of thrall life now, not of the old trade. The designer: "ok yes they look good now" (pt 2010).
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 2003: the pilot (E-0618) is fine, the disposition need not be provable from the picture, and the writer's freedom is best. This writes the first whole thrall table that way. If many pictures repeat one another, or the ten drawn disappoint, the brief changes before the other tables.

## Setup

1. `write.py`: E-0614's method with E-0618's thrall brief. "The disposition leads" is gone: the writer (Opus low) is told the disposition as one part of the person and chooses pose and kind freely, no mix given. Five batches of 21, jobs spread over the batches; 1 to 3 at once, then 4 and 5, each told every plan on disk. -> `batches/`
2. Checks on the text only: `count` (code), then `alike` (four Opus low reads: poses against each other, poses against the 201 mercs of E-0614, face sets, and whether restraints, clothes and hands allow the pose). What they name is rewritten through `notes.json` and `redo`, and read again. -> `alike-N.json`
3. Ten drawn at random (`sample.py`), E-0564 `lean()`, the Codex subscription. The 28 large-bulge men are written, not drawn here.

## Result

**The table.** 105 of 105 written: 40 big movements, 40 attitudes, 25 quiet, chosen freely (the pilot's 28 were 7/13/8); 27 low; 76 look at the viewer. No body shape over 13 of 105, no plan, place or pose twice.

**The checks,** all on the text (`alike-1..3.json`; earlier texts in `batches-1`, `batches-2`):

| read | 1st | 2nd | 3rd |
|---|---|---|---|
| pictures alike inside the table | 2 | 3 | 0 |
| pictures like one of the 201 mercs | 15 | 16 | 6 |
| restraints or hands that do not allow the pose | 1 | 0 | 0 |
| face sets like another man's | 40 | 17 | 20 |

24 pictures were rewritten (16, then 8) and 49 face sets on top of those. The merc read names other pairs each time; what is left shares a trade and a moment (an archer at full draw, a lounger with a key ring) and stays. The last 20 face sets are men of the same temperament and stay. `faces` was new here: the first sets were all "calm level gaze, quiet smile"; asked to start from the twist and use the whole wolf face, the writer gave each man his own. "A tiled bathhouse" became plaster; two neutral faces with shut eyes were opened.

**The pictures.** Ten at random from the 72 plain-build men not drawn before: 4 movements, 4 attitudes, 2 quiet; no job or disposition twice (7 hunks, 2 bara, 1 musclegut). All ten drew first time with the scene to every edge (`frame.py`). Real transparency failed on two: `artistry-4` and `magic-3` had a half-clear haze behind the faces (`alpha.py`). So, as point 1997 allows, the faces went on magenta: those two and two more as a test (`negotiation-2`, `spirit-5`), keyed by `facekey.py` with the game's sprite key: 4 of 4 clear, no magenta in the scene; what magenta is left is one man's violet eyes. One see-through puff of breath had come out pink and is now soft white. **Magenta is the standard from here** (E-0564 `lean()`). The page shows the four on magenta and the other six as first drawn. `prompts-1/`: the ten as first sent; `prompts/`: the four redraws. No vision read of the art; Haiku only named the breath.

**The designer: the splashes "doesnt make them feel like thralls" (pt 2010).** They read as free tradesmen in a collar. A new brief is proposed; these 105 lines are then rewritten.

## Round 2: a slice of thrall life (D-1103 point 2010)

The designer: "making them show a slice of life in THRALL LIFE is the way", "instead of what they were before becoming a thrall", "go ahead, rewrite them then demo again". The brief's "who they are" part became "a slice of thrall life" (`write.py`): one moment only a thrall has; labour, serving, the arena, the hold, their own hours; swagger and joy kept; the restraints take part and may be fixed to something; `before` no longer sent; what they hold may be the thing of the moment; the four faces start from the twist. The first writing is kept in `batches-3`.

All 105 written again: 43 movements, 36 attitudes, 26 quiet; 29 low; 72 at the viewer. First read (`alike-1`): 3 alike inside, 14 near a merc, 4 impossible poses, 13 face sets; 10 pictures and 11 face sets rewritten. Second read (`alike-2`): 0 impossible, 4 pairs near each other (a lash and a pickaxe overhead; a bowl through bars and a cup in a cell; two servers among tables; two men slumped with a drink or soup), 12 near a merc, 14 face sets of like temperaments. Those four were rewritten after the designer's yes (`alike-3`).

`demo.sh`: the same ten men drawn again, all on magenta (`prompts-life/`, `raw/life`, keyed `raw/lifek`): 10 of 10 first time, scene to every edge, clear behind every face. No vision read. The page shows new and old together.

**The designer: "ok yes they look good now".** Next: the same pilot on the elf women (E-0620).
