---
id: D-0551
title: Goods icons are transparent images shared by the tiles and every goods icon
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0550 (icons drawn on a coloured panel) and D-0549 item 8 (the crop-icon chip)
amends: [D-0550]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0198]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The production-tile mock (D-0549) drew each good's icon on its own flat coloured panel (D-0550's 3x3 recipe), separate from the emoji goods glyphs (`GOOD_GLYPH`) used everywhere else in the GUI.

The designer, verbatim (2026-11-13, while the tiles builder ran):

> the same icons should be used as the goods icon too. In particular, i think you want to create the ICONS with transparent backgrounds. THEN, you can manuallya dd the bakcgrounds when neeeded and not have when not needed.

Same session, on the tile card (verbatim): "the "no hands" one should probably use the same as the partial greyed out thing. with the icons the previous visibility issue hould be gone. the top right "zzz" or "warning" thing should be larger too its too small not visible". So a No-hands tile is greyed like the unworked part of a part-worked tile (the icon chip keeps it readable), and the tile's status badge is much larger (about a third of the tile). Relayed to the tiles builder.

## Decision

1. One icon image per good (all 71 ledger goods), drawn on a **transparent background**, is THE goods icon: the tile's icon chip and every goods icon in the GUI (rail, stock, chips, report, toasts' icon) use it.
2. A background is added in the UI when wanted (the tile chip, a tile's icon-art view: a per-good colour behind the transparent icon), and left off elsewhere.
3. Images live at `v5/public/img/goods/<good>.png` (the good's name, spaces as hyphens). The emoji glyph stays as the fallback when an image is missing, and stays in text-only places (tooltip strings, the text UI).
4. The 3x3 recipe (D-0550) still applies; the shared per-panel rule says a transparent background instead of a flat colour, with even spacing in place of gutters (E-0198 records how the transparency was got).

## Consequences

- The Farm/Kitchen icon sets of E-0196 run 2 and E-0197 become superseded by E-0198's for the chips; their top views stay.
- The GUI needs one `GoodIcon` component replacing the string `goodIcon()` where an icon is drawn (UI-only change, FAST check level), done after the tiles branch merges so the two do not collide on `Building.tsx`.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
