---
id: E-0794
title: "The curio check mocked anew: one merc at work on one thing, close and lit"
date: 2027-01-01
status: done
type: lab
question: What does a curio check have to look like so that the designer likes it, the whole room with the thing large and lit, or a close picture of the merc and the thing?
verdict: "Accepted as a moving mock: the whole room, a blade sharpened, three blows that drive the spark along a burning bar, painted fire, sound."
decisions: [D-1103]
commit:
---

## Question

The designer on film 3: "the curio thing is still bad, i think you should mock it. pls check concept art." (D-1103 point 4350; before that 4335: "the curio check thing doesnt look good, pls check concept art").

## Setup

Haiku laid the film beside `midquest-2-curio-check.jpg`: nobody is seen working, the thing stands small and dull at the edge, the light is flat, people and thing are small with empty floor between, the roll is over before it is exciting. Of 17 seconds about 5 are the check. Two pictures by Codex (`draw.sh`, `prompts/a.txt`, `b.txt`; the concept picture and the film's own frame attached): **A** the whole room, the thing large and lit, the merc right at it; **B** the picture moves in on the two.

## Result

Both right at the first try (Haiku: words, hands, blade, thread of fire). Page: https://claude.ai/artifact/XTHshpeuH3nn1x6KogiAD7 (source `airaider-data/curio-check-page/`).

The designer (point 4352): no line from the thing to the bar; "the core issue is lack of Oomph": sword sharpening sounds, particles on the bar.

**The moving mock** (`mock.html` on the same page, 1 January, 22:04; passes and fails): three plates by Codex from picture A (`ready`, `work`, `empty`; they lie on each other to the pixel), painted flames, bursts and splinters (`flames`, `burst`, `bits`; light painted on black is cut by `cut_light.py`). Seconds: blade sharpened .1 and .42; band drops .28; blows at 1.0, 1.42, 1.95, each drives the spark along the bar; the third goes past the line, or dies on it; "Passed!" at 2.1; prize hangs, then is pulled in, lands at 3.24; all gone at 4.5. Fire drawn by code alone did not read as fire (Haiku, nine stills of nine); painted tongues, changed ten times a second, do. In headless Chrome on the busy PC no frame over 50 ms.

Sounds: the archive behind E-0758 (`sound/by-hand/0833` sharpening knife against knife, `1795` whoosh; Kenney impact sounds: wood heavy 003, 004, metal heavy 003), and v6's own `element/fire-hold-1`, `fire-big-1`, `effect/heavy-thump-on-wood-1`, `wood-breaks-1`, `fire-crackling-1`, `glass-clinks-1`.

## Verdict

Accepted (D-1103 point 4354): "yup thats good and satisfying." What was missing was never the layout but the blows, the fire and the sound.

## Next

Folder 3 builds it. Pieces and the seven new sounds: `assets/v6/quest-ui/check`; times and places: `mock.html` in `airaider-data/curio-check-page/`; by skill: `skills.json` here (sounds of v6's own `effect` pool, chosen by name, unheard by the designer but for the blade's).
