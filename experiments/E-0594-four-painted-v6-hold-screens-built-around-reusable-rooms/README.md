---
id: E-0594
title: Four painted v6 Hold screens built around reusable rooms
date: 2026-12-20
status: done
type: lab
question: What could a finished v6 home screen look like with the company's actual scale and reusable parts?
verdict: Take B’s central gate and atmosphere and D’s room recognition into the next round. Layout stays open.
decisions: []
commit: 0a198a26e
---

## Question

The designer, verbatim, “...i asked you for CONCEPT ART. what you did was prototyep art.” Paint complete original screen visions. Use the five-column side view, roster, resources, room layers and independent sprites as constraints. E-0593 is a feasibility check.

## Setup

Use the midgame mercenary company for all four ideas. Keep the five-column cutaway, staffing scale, goods, portraits and week controls in the brief. Paint the interface with the world. Use Clean Cel’s rendering, characters, setting and lighting fields and Shaded Mini F for the occupants. Limit lettering to the imagined controls. No v5 screenshot, reference picture or interface overlay.

From this folder, `python3 prepare.py` builds the [four prompts](prompts/) from the style files. Each saved prompt went to the built-in Codex subscription once with an opaque background. No paid API calls or separate vision review. Save the four original PNGs under `raw/pics/` by letter. To check the saved run use `sha256sum -c sources.sha256` then `node review.mjs` with Chrome and v5’s Playwright installed. The script checks unique images, decoding, opacity and bounds and makes the JPEG review copies.

## Result

[Compare all four](samples/index.jpg) or open the full-size paintings on the [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). The four opaque originals total 13,124,742 bytes. A–C are 1672 × 941 and D is 1717 × 916. All requested 1920 × 1080. The review board fits each complete image in its cell.

| Concept | Idea to judge |
| --- | --- |
| [A · The Hearth](samples/A.jpg) | Does a warm shared Mess Hall make the lodge feel like home? |
| [B · The Hidden Street](samples/B.jpg) | Would you keep a view through the middle as the wings fill up? |
| [C · The Deep Hold](samples/C.jpg) | Does the unfinished rock below the forge make you want to dig another room? |
| [D · The Company Banner](samples/D.jpg) | Can color and silhouettes distinguish workplaces while the roster and goods stay visible? |

## Verdict

The designer preferred B’s atmosphere and central entrance and D’s recognizable workplaces and fidelity to the game. They disliked D’s layout. See pt 1815 and [the next concepts](../E-0595-three-pairs-of-v6-hold-concepts-around-the-centre-gate/README.md). These are independent paintings at a comparable stage of growth. Room counts, exact footprints, staffing and interface details can vary. The pictures do not establish placement rules or asset layers. [E-0593](../E-0593-a-modular-hold-screen-with-real-moving-workers/README.md) separately tested reusable rooms, foregrounds and worker movement.
