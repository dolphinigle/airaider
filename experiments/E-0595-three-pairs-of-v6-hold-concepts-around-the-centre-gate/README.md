---
id: E-0595
title: Three pairs of v6 Hold concepts around the centre gate
date: 2026-12-20
status: done
type: lab
question: Can the central entrance and village atmosphere of B work with D’s instantly recognizable workplaces?
verdict: The designer chose 3B’s atmosphere and the entrance as the quest completion backdrop. Room scale and foregrounds go to E-0596.
decisions: []
commit: b0bb2337e
---

## Question

Start with the [previous B and D](../E-0594-four-painted-v6-hold-screens-built-around-reusable-rooms/README.md) and pt 1815. Compare two entrance silhouettes, two ways to group rooms, then test growth around the gate. Keep the game scale and let each room read without a label.

## Setup

Use the [shared Clean Cel and Shaded Mini wording](../../docs/design/art.md#prompt-lines) and the subject descriptions of E-0594 B and D. These are new text-only concept paintings. Take B’s road, architecture and summer light and D’s distinct workplace colors and silhouettes. Move the side controls out of the street view. Draw small mercs with independent poses and let furniture stand alone. Keep lettering to the imagined interface. Each prompt requests a 1920 × 1080 painting of the entire screen.

Run `python3 prepare.py` here to build the [six prompts](prompts/). Generate each once with the built-in Codex subscription, opaque background, no image references. Store each result in `raw/pics/` by its prompt stem. The subscription sets the output size. For these saved originals run `sha256sum -c sources.sha256` then `node review.mjs` with Chrome and the v5 Playwright dependency. It checks distinct source hashes, decoding, opacity, dimensions and board bounds. It exports JPEG copies at original dimensions and one smaller six-way board. No paid image calls or additional vision checks.

## Result

[Hold Page](https://chatgpt.com/space/page_c2936b5e4e7081919cb3a209146dc570) · [Comparison](samples/index.jpg)

| Question | A | B |
| --- | --- | --- |
| What belongs over the arch? | [Open footbridge](samples/1A.jpg) | [Gatehouse with map room](samples/1B.jpg) |
| How can joined rooms change the outline? | [Wide Mess Hall](samples/2A.jpg) | [Stacked bunks and tall forge](samples/2B.jpg) |
| Can the entrance stay recognizable across growth? | [First buildings](samples/3A.jpg) | [Full company](samples/3B.jpg) |

Each source was 1672 × 941 with zero transparent pixels. All six originals total 21,213,113 bytes. The new Page uses 6,106,749 bytes of JPEGs including its overview. The earlier gallery stays separate.

## Verdict

The designer liked the general direction and picked 3B for atmosphere (pt 1818). Use the central gate for homecoming. [E-0596](../E-0596-working-behind-room-foregrounds-in-the-3b-hold/README.md) studies the workers. The first two pairs use a Week 19 brief. The third pair shares landmarks across Week 3 and Week 58. These are independent drawings, so scenery, room counts and HUD details may differ. The central gate does not decide slot capacity, costs or placement rules.
