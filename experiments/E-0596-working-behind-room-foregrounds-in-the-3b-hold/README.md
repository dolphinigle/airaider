---
id: E-0596
title: Working behind room foregrounds in the 3B Hold
date: 2026-12-20
status: done
type: lab
question: Can a table, bench or crop row make a merc look busy while keeping their pose readable at room scale?
verdict: The designer liked the foreground and preferred three rooms across for close play with free zoom.
decisions: []
commit: eb50d0de4
---

## Question

Use the golden hour and terraced fort of [3B](../E-0595-three-pairs-of-v6-hold-concepts-around-the-centre-gate/samples/3B.jpg). Test foreground props at two scales, study the War Room in detail and bring the returning squad through the same entrance. See pt 1818.

## Setup

Use the shared Clean Cel and Shaded Mini wording and carry the landmarks and menu text forward from E-0595 3B. Keep the light warm, with blue shadows and distinctive workspaces. Draw the scene from the side so the worker, near prop and public path can overlap in that order. A and B include imagined controls. C–F are the artwork within the screen. The War Room has no assigned Job ([base](../../docs/design/base.md)). The captain is briefing the company. The entrance already serves as a separate stage for the prototype’s [homecoming](../../v5/src/web/present/scene.ts). In v6 that picture should come from the gate at the centre of the Hold.

From this folder run `python3 prepare.py` to rebuild the [prompts](prompts/). Each prompt requests a 1920 × 1080 opaque illustration. Run each once through built-in Codex image generation, subscription only, text alone. Keep the original PNGs by letter under `raw/pics/`. Check these originals with `sha256sum -c sources.sha256`. With Chrome and the v5 Playwright dependency installed, `node review.mjs` checks distinct sources, dimensions, alpha and layout and produces the JPEGs. `node size.mjs` presents C at two sizes and checks the rendered rectangles. No paid calls or separate vision pass.

## Result

[Hold Page](https://chatgpt.com/space/page_c2936b5e4e7081919cb3a209146dc570) · [All six](samples/index.jpg)

| Study | What to look for |
| --- | --- |
| [A](samples/A.jpg) and [B](samples/B.jpg) | Does the gesture read from the five-bay overview or when three rooms fill the width? |
| [C](samples/C.jpg) and [D](samples/D.jpg) | A briefing behind the War Room table, then an empty table, two poses and a change of occupant. |
| [E](samples/E.jpg) | Farm crops, a carpenter’s bench, a smith’s anvil and the Mess Hall serving bench. Which keeps the movement easy to see? |
| [F](samples/F.jpg) | A returning squad against the gate. Keep the clear path in front for independent sprites. |

[Scale comparison](samples/size.jpg) uses C twice. In [the prototype](../../v5/src/web/hold/geom.ts) the room is 480 × 270 world units and the merc frame is 140 units high. At 1920 pixels of play width, five equal bays give a 384 × 216 room and a 112 px frame. Zooming to three bays gives 640 × 360 and a roughly 187 px frame. The diagram compares those room rectangles, without extra gutters, at one pixel per display unit in the exported file. Page viewers may scale it. A and B independently explore composition and do not constrain the game to show every storey at once.

Six unique opaque originals at 1672 × 941, totaling 19,349,997 bytes. The six same-size JPEG copies total 4,484,654 bytes. The separate 1096 × 454 scale sheet places both room images on the same baseline.

## Verdict

The designer liked the foregrounds and preferred the scale of three across while keeping free zoom (pt 1822). [E-0598](../E-0598-eleven-storeys-of-the-hold-and-a-three-room-zoom/README.md) tests a crowded overview and the corridor foreground. These are still paintings. D illustrates the changes in a sprite pose or occupant. It does not verify animation, hand contact or exact layer registration. F suggests the framing for homecoming. The final game can reuse the actual gate art behind any squad.
