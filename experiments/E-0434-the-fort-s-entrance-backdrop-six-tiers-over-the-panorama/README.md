---
id: E-0434
title: The fort's Entrance: a six-tier backdrop over the panorama
date: 2026-12-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does one six-tier sheet of the fort's gate, cut out with a transparent sky, sit over the hold's panorama as the homecoming's backdrop?
verdict:
decisions: []
commit:
---

## Question

The designer (D-1103 point 889) wants the homecoming at the fort's Entrance, with the hold's panorama behind it. Claude's recommendation is a backdrop, not a building: six tiers like a room's, with the tier taken from the War Room's. Today the homecoming borrows a quest LOCATION's training yard (`web/present/scene.ts` HOME).

## Setup

- `entrance.mjs render|draw` adapts E-0428's room template to an outside view:
  - the fort's outer wall from edge to edge, the gateway open in the centre with a tower each side;
  - the ground filling the bottom quarter;
  - a transparent sky;
  - tiers from the hold's ladder: log palisade, timber, stone castle, sandstone manor, marble palace, enchanted dark marble.
- It keeps E-0428's STYLE line and its style reference (`E-0428 ref/style.png`).
- Request: gpt-image-2.5-sunburst, images/edits, 3072x2592, medium, transparent background, direct. It is a single sheet (a trial, D-0587).
- **Checked before the spend (D-1214):** one zero-context Opus reader on `prompt.txt`.
- **The cut:** E-0430 `cut.py`'s room grid with fixalpha, six 1520x855 panels, written to `/home/irvan/airaider-assets/hold/entrance/entrance-t<n>.webp`. One Haiku read.

## Result

## Verdict

## Next
