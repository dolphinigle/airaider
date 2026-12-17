---
id: E-0556
title: Try event illustration style on three thrall splashes
date: 2026-12-17
status: done
type: lab
question: Can the event illustration finish work with full-body splashes and their four portraits?
verdict: The ferryman came closest to the event lighting. Two panels missed card framing and one missed opacity. No production change.
decisions: [D-1273]
commit: 250034f12
---

## Setup

The designer asked “looks ok. artstyle i dont like though. can you check the images generated for events in /1/ (its doing events image experiments) and try more like that. ALSO, blood marks is ok on garments/weapons/surroundings if needed.”

Use E-0553's actual event paintings from folder 1 and E-0551's G style. Three separate one-off subscription draws via the built-in image tool with Sol low. No paid API, sheet, reroll or replacement. Keep the E-0555 actions, dimensions, clothing, surroundings and portrait instructions. Preserve all prepared production jobs.

## Comparison and trial

One combined subscription Luna medium read compared the actual E-0553 kitchen, storm-lit pit and mushroom cavern (N0898-2, N1606-4, N1097-3) with the installed smith, knife thrower and ferryman. The events have mottled light on worn materials, softer transitions, depth and light reflected onto the figures. The splash renderer explicitly requested flat colour blocks, saturated colours, bold outlines, dense hatching and a strong rim light. These directions fight the event look.

`prepare.py` preserves the original character, task, square layout, four face portraits and painted panel instructions. It replaces the writing, style and rendering lines with the exact E-0553 style line, which already covers text. Each scene gets its own light and materials. Only the catacomb calls for dried blood on the knife and stone. The cold Luna text reader identified all three scenes, layout and expressions. It flagged the rivet grip and the ferryman’s imaginary rowing as tricky, both retained from the original poses for comparison.

Use the original E-0450 subscription worker with the splash role only. No style images were attached. E-0556 keeps the three original PNGs, source IDs, exact prompts, hashes and receipts in its ignored raw directory. The original worker’s validation and the normal splash-only cutter ran on the new drawings. Run `python3 -B experiments/E-0556-*/check.py` to check the same sources with the E-0548 gate. Do not repeat a draw.

| Subject | Words before and after | Native canvas | Result |
| --- | --- | --- | --- |
| Orc smith | 706 to 696 | 1254 × 1254 | 888 × 1254 painting, 5.58% card loss |
| Orc knife thrower | 726 to 730 | 1254 × 1254 | 883 × 1254 painting, 6.11% card loss |
| Southern ferryman | 725 to 713 | 1254 × 1254 | Transparent areas in the left panel |

The first two have four separate portraits and unchanged native painting pixels. Both exceed the existing 5% card limit. The third failed the original opacity check before export. The private comparison Page “Airaider · Event lighting on thrall splashes” shows two event references, the first two painting pairs and the uncut ferry pair. A single combined Luna medium read of the three trial views identified the ferry’s reflected light as closest to the event finish, with fading near the edges. The other two still have some cel-like shading on the figures. The reader could make out a small red floor mark but could not confirm any blood on the knife.

Three independent drawings give a style comparison only. They do not establish what caused the layout failures. The full run stays paused, all existing game files are unchanged, and the designer can judge the finish separately from delivery.
