---
id: D-1210
title: Every image layout uses cyan separators only, never borders; equal rows; template samples stand on the cell bottom at the unit's height in a fixed box; for mercs, thralls and enemies alike
status: accepted
date: 2026-12-02
decided-by: designer      # the rulings are the designer's (D-1103 points 850, 851, 853); 3 px lines and the 640 x 504 canvas are Claude's, flagged
supersedes: []
amends: [D-1208]
superseded-by:
evidence: [E-0429]
sources: []
---

## Context

Every unit art pipeline (mercs E-0206/E-0211/E-0213/E-0354, thralls E-0358/E-0359, enemies E-0388 to E-0403) laid out its images as cyan boxes around every part: the splash-and-faces prompt asked for "five parts, each outlined with a thin solid cyan line", and the sprite templates (E-0211 make-pose-template2.py, E-0391 make-template.py) drew a cyan rectangle around every cell. On magenta this held. On a real transparent background (D-1103 point 283) the model drew the outlines as 30-180 px bands that clipped the splash and faces, and the sheet's outer border shrank the cells so units came out 10-20% tall (E-0429). The template's ground also sat 8 px above each cell's bottom, which taught the model floating feet.

## Decision

The designer, verbatim: "no how about you test it by just asking it to draw the line between the splash and the faces? and not making it surround, just make it as SEPARATOR."; "same for sprite, i think you dont want it to SURROUND"; "the cyan should be full all the way, and the sample character fills the entire slot"; "for the character splash with faces try to have cyan separating the faces too"; "no template for splash. template only for sprites."; "also you MUST make all the cells have the same height between the three rows"; "the feet is \"floating\" which is why the ai draws floating feet"; "isnt the height depends on the merc height?????"; "ok just make sure these are applied to all image generations that use cyan, yes?".

For every image generation that uses cyan layout lines (mercs, thralls and enemies; splashes, faces and sprite sheets):
- **Separators only:** cyan lines go between parts, never around them; no border on the image, no box around any part.
- **Full length:** each separator runs from the first pixel to the last (or to the separator it meets, as above a double-wide attack cell).
- **Splash and faces:** one image drawn from text, no template; one vertical separator between splash and faces, three between the faces.
- **Sprite sheets:** a template (built on demand, D-1103 point 852); all rows exactly the same height; each cell a fixed 220 cm box (one scale for every unit, E-0211's rule); the yellow head line at the unit's height above the cell bottom (none in the attack cell, as E-0211); the stand-in samples' hair tops on the head line, their feet on the cell's bottom edge, nothing shrunk.
- **Prompts** describe the same layout (separators, no outlines), and cutters split by the separators and by shape.
- **Claude's choices, flagged:** separators 3 px at the 640 x 504 template (sheet 1280 x 1008, untried with the API) so the rows divide exactly.

## Consequences

- E-0206's prompt-final layouts, E-0211's and E-0391's template makers and the v5 cutters (cut-unit-v3.py, cut-foe-sheets.py) change when each art type is next run; art already in the game was drawn on magenta and stays unless the designer asks.
- The template carries the height, so the head-line read (D-1208) becomes a check on the head (horns, ears, hair).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
