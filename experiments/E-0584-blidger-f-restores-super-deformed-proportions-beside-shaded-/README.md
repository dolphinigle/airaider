---
id: E-0584
title: Blidger F restores super-deformed proportions beside Shaded Mini B and E
date: 2026-12-19
status: done
type: lab
question: Does restoring the exaggerated proportions and warm shading in F preserve the appeal of B with simpler directions?
verdict: F passed all 14 cuts after border removal. Its standing silhouette is wider than B and E. The designer chose F after E-0586 and E-0587 (pt 1802).
decisions: [D-1103]
commit: a0e50cbd5
---

## Question

The designer, “shaded mini is best. what do you propose next then” and “ok go try. ALSO pls check the original splash artstyle thing and pls propose if youd like to fix them too, if you do, propose here together with what it was before”. Compare the original Shaded Mini B with short E and the proposed F on Blidger. Review the illustration prompt separately.

## Setup

One Codex subscription sheet with the same template and E-0567 splash as B and E. [F](prompt.txt) swaps only the style block of [E](../E-0583-blidger-with-the-short-shaded-mini-style-beside-the-four-ear/prompt.txt). Both use the quiet idle. [B](../E-0580-merc-muscle-definition-in-four-full-sprite-styles-at-combat-/prompts/B1.txt) also differs in its second idle. F restores “super-deformed”, broad compact torsos, oversized hands and feet, and warm midtones. It omits the muscle-by-muscle instructions. Compare the whole style block, since multiple cues change together.

## Reproduce

Supply the first two files in `sources.sha256` in order to the built-in image tool with [prompt.txt](prompt.txt) and transparency off. Save the original as `raw/F1.png`. Run `bash check.sh` with the saved run, E-0580 and E-0583 cuts, Chrome, Playwright and ffmpeg. The v5 cutter runs without AI or effects. No paid calls or vision reads.

## Result

The returned sheet was 1413 × 1113. The initial cut reported ten edge touches and an extra cyan row line at the border. Excluding two pixels on each outside edge of the cutting copy, as in E-0580, cleared all flags. The source is intact. All 42 cuts are distinct and pass.

[Idle A comparison](samples/idle.png) and [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) with a 7.04 s synchronized loop and all 14 poses. The first view matches standing height. Each column in the motion and pose grids keeps a fixed scale across frames.

| Blidger | Idle A bounds, px | Idle A/B overlap |
| --- | ---: | ---: |
| B | 293 × 411 | 88.8% |
| E | 298 × 411 | 98.6% |
| F | 320 × 410 | 99.4% |

## Verdict

At equal height F has a 9.5% wider standing silhouette than B. The bounds include the cloak, sword and tail. Overlap is the intersection over union of the two masks at alpha above 80 on the game canvases. It measures idle steadiness. The designer chose F after E-0586 and E-0587 (pt 1802).

## Splash review, proposal only

The [first merc set](../E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/prompt.mjs) combined STYLE with RENDER_C for ink hatching and painted shading. All three sprite tests use the same hand-inked C source from E-0566 via E-0567. [Current Clean Cel B](../../v5/src/unitart/illustration-style.json) is the choice from E-0575 and E-0577. Live redraws, offline finishes and events share the file. Keep the clean shadows and “richly detailed”. Drop the generic quality adjectives. Separate character features, scene detail and the text exclusion from the drawing style. Preserve the rim light cue under lighting in the first test. No splash redrawn.

Proposed shared style, untested

> Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.

For characters, keep “Expressive anime eyes, bold simple shapes in the hair and fur.” Keep the full painted setting, textured materials, depth and small contextual props with the scene. Keep layered shadows, clear rim light and colours matched to weather, mood and hour under lighting. The no-text rule belongs with delivery.
