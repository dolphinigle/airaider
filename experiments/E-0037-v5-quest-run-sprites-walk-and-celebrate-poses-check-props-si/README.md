---
id: E-0037
title: v5 quest run sprites: walk and celebrate poses, check props, side-view background
date: 2026-11-01
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one gpt-image-2 low call add walk and celebrate poses to the D-0314 hero sheet, and do the quest run sprites read better walking or gliding?
verdict: Yes. One gpt-image-2 low call at 1920x640 draws a splash plus idle, walk, attack, hurt and celebrate for $0.0037, one consistent character; props and a ground strip work too. Walk vs no-walk is up to the designer in the mock.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, on the UI mock's quest run (2026-11-01): "quest run bad. pls use the sprites we had earlier, those sprites should be in the screen. maybe we want a walking sprite? expeirment with both, unsure which is better. but in general my idea is the hero sprites are always on the left. then for combat enemies on the right, do combat. for skill checks something on the right (eg trap, treasuer chest, etc). for sprite i think also want a Celberating sprite, eg after combat, after succesfully opening a chest."

So: (1) does a six-figure sheet (splash + idle, walk, attack, hurt, celebrate) at 1920x640 stay one consistent character at low, for about the D-0314 price; (2) props for checks (chest closed and open, trap, rune stone) as one 2x2 call; (3) one side-view ground strip for the scroll. The mock then shows the quest run two ways: walking (idle and walk frames alternate) and gliding (idle sprite, the ground scrolls). If the six-figure sheet breaks the character or the poses, the walk and celebrate poses become a second call.

## Setup

- `gen.mjs` (prompts verbatim inside): `node gen.mjs hero wolf|lion|archer|boar` (1920x640, six figures: splash + idle, walk, attack, hurt, celebrate; the D-0314 prompt extended), `node gen.mjs props` (1024x1024, 2x2: chest closed, chest open, spike trap, rune stone), `node gen.mjs ground` (1536x640, side-view road). gpt-image-2, low, n=1 each.
- `cut.py`: keys the magenta (plus magenta shadows), splits a hero sheet into six PNGs by the six biggest parts (strays join the nearest within 40 px); the five poses share one vertical window so they scale together on one baseline. `cut.py props` cuts the 2x2 by quadrant. `face.py`: square faces cut from the splash, boxes set by eye.
- The mock: claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv (docs/ui-mock.html), Quest run screen; the ground is mirrored once so it tiles; foes are E-0033's undead (idle, attack, hurt), flipped.

## Result

| Call | Size | Output tokens | Cost |
|---|---|---|---|
| hero sheet (each of 4) | 1920x640 | 65 | $0.0037–0.0038 |
| props 2x2 | 1024x1024 | 196 | $0.0069 |
| ground | 1536x640 | 84 | $0.0031 |

Total $0.029. All four heroes held one design across six figures; every pose read clearly (walk mid-stride, celebrate weapon raised), first try. The cutter split all four sheets cleanly with no manual fixes. The prop sheet drew thin white panel lines and a magenta shadow under each prop (keyed out). The quest run in the mock: heroes hold the left; foes or a prop scroll in from the right with the ground; fights swap attack and hurt poses; wins and passed checks end in celebrate. Samples: `samples/hero-wolf-six-poses.jpg`, `heroes-lion-archer-boar.jpg`, `props-and-ground.jpg`, `faces.jpg`, `quest-run-mock.jpg`.

## Verdict

The D-0314 sheet can grow to six figures at the same price (1920x640 is cheaper per call than 1536x640 here: 65 output tokens). If the designer keeps walk and celebrate, a proposed decision amends D-0314's sheet to splash + five poses at 1920x640. Walk sprite vs no walk sprite is the designer's call from the mock's toggle.

## Next

Optional. The follow-up it suggests.
