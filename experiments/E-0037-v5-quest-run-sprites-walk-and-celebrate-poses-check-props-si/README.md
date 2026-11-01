---
id: E-0037
title: v5 quest run sprites: walk and celebrate poses, check props, side-view background
date: 2026-11-01
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one gpt-image-2 low call add walk and celebrate poses to the D-0314 hero sheet, and do the quest run sprites read better walking or gliding?
verdict: "Run 1 (six in a row at 1920x640) was softer than the four-figure sheet: fewer output tokens per figure. A splash-left, 3x2 pose grid at 2048x1024 ($0.0060) matches or beats the four-figure sheet with six poses (idle, walk, attack, hurt, celebrate, down). Accepted as D-0319 at low."
decisions: [D-0319]             # decisions it led to or proposed, e.g. [D-0005]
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

## Run 2: the wolf, by canvas size (designer, 2026-11-02)

The designer: "the images are worste then before though? the 4 ones are better right? pls compare? is it because of size? what if you make it larger? pls experiment until we have a good one. use the wolf for baseline."

`gen2.mjs` (prompts verbatim; `four` is E-0035's prompt, `six` is run 1's, `extra` draws walk and celebrate from a four-figure sheet through images/edits). Results (low; cost from usage):

| Sheet | Size | Out tokens | Cost | n |
|---|---|---|---|---|
| 4 in a row | 1536x640 | 84 | $0.0042 | 2 |
| 6 in a row | 1920x640 | 65 | $0.0038 | 2 |
| 6 in a row | 2400x800 | 79 | $0.0042 | 3 |
| 6 in a row | 2880x960 | 96 | $0.0047 | 3 |
| 6 in a row | 3072x1024 | 103 | $0.0049 | 2 |
| 6 in a row | 2400x640 | refused (ratio above 3:1) | | |
| 4 + extra call | 1536x640 + 1024x640 edit | 84 + 107 (+960 image input) | $0.0163 | 1 |

At low, detail follows output tokens: six in a row at 1920x640 got fewer tokens than four at 1536x640, so each figure was softer (the drop the designer saw). From 2400 up, rows were as crisp as four figures; 3072 drew a see-through pink walking leg in both samples. Comparison page: claude.ai/artifact/7Wrf98x6yqNenyoUfuENAH (`wolf-test.html`).

## Run 3: splash left, poses in a 3x2 grid

The designer: "alternatively make the sprite 2d, eg one big splash art at left, then the sprites are in grid of 3x2". `node gen2.mjs grid <size> <tag>`; six poses: idle, walk, attack, hurt, celebrate, and down (kneeling, for a merc at 0 HP, D-0305). `cut.py grid` assigns each part to the splash third or its cell by centroid and pads the poses to one canvas height, feet on the bottom edge.

| Size | Out tokens | Cost | n |
|---|---|---|---|
| 1536x1024 | 158 | $0.0068 | 1 |
| 2048x1024 | 132 | $0.0060 | 2 |
| 2560x1280 | 169 | $0.0071 | 1 |

Poses come out about 400 px tall at 2048x1024 and the splash spans the full height. At equal figure scale the 2048x1024 grid matches the four-figure sheet or beats it (`samples/run3-closeup-idle-baseline-vs-row-vs-grid.jpg`). 1536 is narrow for wide poses; 2560 is pricier and its pink background tints the shading. Every grid sheet cut cleanly.

## Run 4: the working pose, and low vs medium vs high

The designer: "instead of downed pose, the last pose should be a WORKING pose i think. eg pick their strongest non battle skill (eg doctoring) then picture them doing that. grid looks best yea, for the size pls pick which one seems the best. then try with medium and high once so we can see". Claude picked 2048x1024. `node gen2.mjs gridw 2048x1024 <tag> low|medium|high` (the sixth pose: smithing at an anvil, Varg's best work skill). `cut.py grid <sheet> <prefix> work`.

| Quality | Cost |
|---|---|
| low | $0.0061 |
| medium | $0.0375 |
| high | $0.1437 |

The working pose drew cleanly at every quality (the anvil cuts with its cell). Low stays close: high has cleaner lines and finer detail (fur, chain), medium sits between. Samples: `samples/run4-closeup-low-medium-high.jpg`, `samples/run4-grid-working-pose-low.jpg`. D-0209 keeps game images at low; medium and high were the designer's look.

## Run 5: the mock's four heroes on the D-0319 sheet

`node gen3.mjs wolf|lion|archer|boar` (2048x1024, low, the working pose per hero's best work skill: Smithing at an anvil, Lore reading a tome, Nature cutting herbs into a basket, Mining with a pickaxe). $0.0060–0.0061 each, $0.024 in all; all four clean on the first try, cut with `cut.py grid <sheet> <prefix> work`. Icons: `face2.py` crops a tight square on the splash's face, ears may clip, a little shoulder, keyed onto a warm gradient, after Live A Hero's unit icons (designer: "for crops look at live a hero crop, those are good"; the search found no reference image, so the crop follows the game's look as remembered). Samples: `samples/run5-d319-four-heroes.jpg`, `samples/run5-icons-live-a-hero-crop.jpg`.

## Next

Optional. The follow-up it suggests.
