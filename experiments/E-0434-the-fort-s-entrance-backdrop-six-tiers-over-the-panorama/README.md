---
id: E-0434
title: The fort's Entrance: a six-tier backdrop over the panorama
date: 2026-12-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does one six-tier sheet of the fort's gate, cut out with a transparent sky, sit over the hold's panorama as the homecoming's backdrop?
verdict: "Yes, both ways: the gate-wall backdrop sits over the panorama once its bottom is set under each tier's wall line (Haiku 8), and the standalone gatehouse cuts clean (Haiku 7, a little flatter than the painted fort); both built (D-1225), tier by the ladder (D-1226)"
decisions: [D-1225]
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

- **(B), point 891: the gatehouse.** A standalone gatehouse cut-out for the right of the hold's grid. `entrance.mjs render|draw gatehouse` uses the same tiers, with a road in place of the ground, and everything around the gatehouse transparent, with empty space between the panels.
  - A zero-context reader found 8 problems. All 8 were fixed:
    - gutters against transparency;
    - "side-view" against the front view;
    - "beside the fort's rooms" against standing alone;
    - "ground" read as a plaza (now a road);
    - glows against crisp edges;
    - "the same gatehouse" against different towers;
    - tier 3 having no gates;
    - "panel" used for the reference and the grid.
  - `cut-gatehouse.py` splits the sheet at the empty gaps and trims each tier to its figure, base on the bottom edge. Output: `hold/entrance/gatehouse-t<n>.webp` and `gatehouse.json`.

## Result

- **(A) the backdrop:** drawn direct for $0.0509.
  - The zero-context reader found 5 problems before the draw, all fixed:
    - "the same gate" against tiered pieces;
    - "light" per tier, which no tier gave;
    - the sky seen through the gateway;
    - "lashed" read two ways;
    - "actors on a stage".
  - Gutters were found at x 1529-1543 and y 845-859 and 1716-1730.
  - Every tier's top row is 98-100% transparent and its bottom quarter 100% opaque.
  - The wall line (the first row 90% opaque) per tier is 444, 429, 284, 286, 306, 326 px of 855. It is in `hold/entrance/entrance.json`. The panorama's bottom goes 20 px under it.
  - **Haiku, first read:** quality 7. The panorama sat low, so sky showed between the wall and the land.
  - **Haiku, second read** (panorama under the wall line): quality 8, sits well 7, no leftover sky. Each tier looks good: 7 to 8. T3 and T4 are the closest neighbours (6).
- **(B) the gatehouse:** drawn direct for $0.0506.
  - All six tiers cut clean: nothing on the split lines, each 1,462-1,526 px wide and 767-868 px tall.
  - **Haiku:** quality 7, edges 6, nothing cut off, bases flat. T1 and T2 (6) and T3 and T4 (6) are the closest neighbours. T6's spires come near its top.

## Verdict

Both Entrance versions work from one sheet each ($0.05 each, direct): the backdrop over the panorama, and the decorative gatehouse right of the hold. Both are in the game for the designer to compare (D-1225). Their tier now comes from the Prestige ladder (D-1226).

## Next

- The designer picks or keeps both in play. The gatehouse reads flatter than the painted fort (Haiku 5 of 10 for fitting the scene); a style pass if it stays.
- The homecoming backdrop has not been seen on screen yet.
