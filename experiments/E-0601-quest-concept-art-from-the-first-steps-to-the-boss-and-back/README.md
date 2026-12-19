---
id: E-0601
title: Quest concept art from the first steps to the boss and back
date: 2026-12-20
status: done
type: lab
question: Can a watched quest make each merc’s contribution clear as effects grow from drifting ash to a frost critical?
verdict: Seven paintings ready for designer review, including an ordinary hit and a frost critical.
decisions: [D-1103]
commit: 62b181d09
---

## Question

Pt 1827. Paint a quest in the chosen Clean Cel direction, with Shaded Mini F characters and the effects drawn into the frame for review. Can the viewer identify the place, who acted and what changed?

## Setup

Use the Sky Isles from [locations.json](../../v5/src/engine/data/locations.json), a real Otherworld × Dragons location. Its weather allows ashfall. Smithing can bend the storm rod to earth the sparks. The Red Colossus is a Heavyweight with Heavy Attack in its pool and Dragons are weak to Frost. The kobold tax barrel holds gold. These are selected moments and example values, not a recorded run. The [quest presentation](../../docs/design/presentation.md), D-1116 and D-1117 supply the staging. The [Hold](../E-0598-eleven-storeys-of-the-hold-and-a-three-room-zoom/README.md) supplies the gate.

Run `node prepare.mjs`. Use each [prompt](prompts/) on its own with Codex subscription image generation, opaque, text only, requested 1920 × 1080. Save the seven original PNGs as `raw/pics/A.png` through `G.png`. The full screen includes interface text and effects. These are independently drawn figures based on three [E-0586](../E-0586-shaded-mini-f-across-four-mercs-and-two-thralls-before-choos/README.md) looks. The game will draw the actual sprites, controls and particles separately. Use `sha256sum -c sources.sha256` and `node review.mjs` with Chrome and v5 Playwright for the native-size JPEG copies and overview.

## Result

[Sky Isles Page](https://chatgpt.com/space/page_178235cf0b588191aea8365cabefa4b3) · [All seven paintings](samples/index.jpg)

| Moment | What to look for |
|---|---|
| [A · Chain bridge](samples/A.jpg) | The wind carries ash and mist past the squad. |
| [B · Storm rod](samples/B.jpg) | The smith steps out of line. The discharge follows the rod to ground. |
| [C · First fight](samples/C.jpg) | Blidger’s sword leaves a short arc and sparks at contact. |
| [D · Boss entrance](samples/D.jpg) | The Red Colossus scatters coins and dust with one claw. |
| [E · Rimefall](samples/E.jpg) | Trace the attack from the elf to the critical hit on the drake. |
| [F · Hoard](samples/F.jpg) | Coins fly from the opened barrel to the bag. |
| [G · Homecoming](samples/G.jpg) | The level-up ring belongs to the elf at the Hold gate. |

Seven distinct opaque originals, 22,101,227 bytes in total. B and F returned at 1717 × 916 and the others at 1672 × 941. The overview fits each picture inside its cell without cropping. Checked file hashes, dimensions, opacity and board bounds. No paid calls or separate vision reads.

## Verdict

Review C and E together for impact size, then B and G for whether the right merc gets credit. The designer has chosen Clean Cel for the overall illustration direction. The framing, screen controls, character scale and intensity of these effects are proposals. Character details, route icons and numbers can vary between drawings.
