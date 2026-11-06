---
id: E-0092
title: Can the production cheap model (Luna) draw ASCII commission sketches that a fresh reader can decode?
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Can the production cheap model (Luna via the Codex subscription login) draw ASCII commission sketches that hide three themes so that a fresh reader can decode them, with difficulty rising as the sketch gets vaguer?
verdict: Luna's freehand ASCII carries little information (sketch-only readers get 1.67 / 1.0 / 0.92 of 3 themes on Plain / Sketch / Vague against chance 0.75), while its riddle note carries most of the signal (2.75 / 2.33 / 2.25 with the note); use engine-stamped glyphs for the picture and Luna for the riddle
decisions: [D-0399]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0399, verbatim there): the Artistry commission could be a guessing game, where the client sends an ASCII sketch hiding a secret answer (for example Fire + Nature + Earth) and the player picks Inspiration materials to match; harder means vaguer. "Failure is part of the fun"; the designer asked to try the cheap model on subscription. If a fresh reader cannot beat chance on the plain tier, freehand AI art is out and the engine must stamp the scene from a glyph library.

## Setup

`lab.mjs` calls `codex exec` with the same isolated flags as v5/src/ai/codex.ts (gpt-6-luna, low effort, ChatGPT login, no API key). 12 fixed answers (3 of 12 themes each) x 3 tiers (Plain, Sketch, Vague) = 36 sketches with a client note. `prep.mjs` checks validity and shuffles blind items. Four zero-context Opus readers decode 18 items each: A with the note, B sketch only. Chance for 3 of 12 themes is 0.75 hits. Raw outputs in `raw/`.

## Result

36 sketches, 0 call failures, about 7 s and 141 output tokens each (cheap). All ASCII-valid and within 44 columns; 4 of 36 ran over 14 lines; no theme word appeared inside a sketch. Notes leaked: an answer-related word (including generic ones such as ground or green) appeared in the note in 10 of 12 Plain, 8 of 12 Sketch and 4 of 12 Vague notes.

Blind decode by zero-context Opus readers, 12 items per cell, mean themes found of 3 (chance 0.75; scorer `score.mjs`):

| Tier | With note | Sketch only |
|---|---|---|
| 1 Plain | 2.75 (10 of 12 fully solved) | 1.67 (2 of 12) |
| 2 Sketch | 2.33 (5 of 12) | 1.00 (1 of 12) |
| 3 Vague | 2.25 (4 of 12) | 0.92 (0 of 12) |

Sketch-only recall by theme (of 9): Water 7, Sky 7, Holy 5, Earth 5, Ruin 5, Glory 4, Frost 3, Fire 2, Nature 2, Grief 2, Dark 1, Lightning 0. The art reads for things that have a shape in text (waves, clouds, peaks); it fails for Lightning, Dark, Fire and Grief. A good sample: Holy + Water + Nature at Sketch drew a cross over waves and a hill, and the reader guessed Holy, Water, Earth. A bad one: Fire + Nature + Earth at Plain drew a flame over a trunk-like column that read as a tower. The Vague riddle ("What climbs without a ladder, returns in every season, and rests beneath every foot?") lifted decoding from 0.92 to 2.25.

Caveats: n = 12 per cell; one prompt, low effort; the reader saw the 12-theme list; one reader per item; no prompt iteration.

Follow-up sample (`sample.mjs`): Luna wrote client notes and a result line for Fire + Water with the theme words forbidden; the designer then asked for as little text as possible, so the pictures carry the puzzle and the engine stamps them.

## Verdict

The picture cannot be left to Luna freehand: at Sketch and Vague difficulty it is near chance without the note. The riddle text works, and it should do the hiding at hard tiers. Proposal for D-0399: the engine stamps the scene from a fixed glyph library (deterministic, free, the same on reload, decodable by design), degrading it with difficulty; Luna writes the client's voice and riddle, with a leak check so the note never names the answer at the harder tiers. Lore's text twin works as is.

## Next

If the designer wants the picture to carry information: have Luna design a 12-glyph library once, compose scenes in the engine, and rerun the blind decode (sketch only) to compare. Also fix the note prompt so Plain and Sketch notes do not name the answer.

