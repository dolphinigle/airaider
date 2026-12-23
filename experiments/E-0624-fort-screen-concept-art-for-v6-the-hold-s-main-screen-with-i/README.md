---
id: E-0624
title: Fort screen concept art for v6: the hold's main screen with its data, menus, goods, layers and units
date: 2026-12-22
status: running
type: lab
question: What does the fort (the hold's main screen) look like in v6, painted as concept art, with its data at the top, its menu links, the goods list, the fort's own controls (layers) and the units list?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-23, after the screen finals (pt 2056), verbatim: "next: we want to get the fort screen UI. pls check v5, then design them for v6. use the concept art for the fort. key point: datas at the top, links to various menus, list of goods, ui for fort like switching layers, and units list". So the fort screen is drawn as concept art, the way E-0615 drew the paper and the quest screens: one painting of the whole screen as the finished game would show it, over the Hold concept art, carrying v5's content. The designer's verdict on each picture decides the next round.

**What v5's base screen holds** (read from the code, 2026-12-23):
- **Top bar** (`web/shell.tsx` TopBar): the date (week, season glyph, the year's pips, the next threat), gold, Prestige (tier badge, free Prestige, gauge with the next rung's gift, grace shield), Morale (mean, projection, "can level"), Manpower (used / limit, mercs and thralls), and once thralls are held Terror, Control / Defiance, Captives (held / pens); at the right the End-week warning chips, End week and Settings.
- **Menu links** (`hold/Hold.tsx` DOORS): Quests, Week plan, Jobs, Roster, Unknowns, Inventory, Relics, Morale, Terror, Stock, Prestige, World map, Paper, Market, Last week's report, as icon buttons over the stage's top-left, with badges (no quest this week, unknowns, items, relics) and locks.
- **Goods** (`shell.tsx` ResourcePanel, the left rail): one group per maker building, its icon only (pt 1105), a colour band each (pt 1111), the total, this week's change, out and shortage marks (pt 1065); a group opens in place, a closed group still shows its short goods; a row opens the good's card.
- **The fort's controls** (`hold/Hold.tsx` bottom bar): Layer (Rooms, Jobs, Toggles, Build, Decorate), Art (Painted, Chibi), Front (Full, Faded stairs only, Faded, Hidden), Labels (All, Titles, Off), zoom, More, New building. On the rooms: a name plate, the output chip, badges (idle, low efficiency, not served, upgrade, needs a tile).
- **Units** (`tray/Tray.tsx`, the right panel, pt 0700): filters and one sort, the faces in a grid, marks as overlays; a pick or drag puts a unit to work (the Jobs layer).

## Setup

Round 1, `make-r1.py` writes `prompts/F1A.txt`, `F1B.txt`, `F1C.txt`; `draw.sh <id> raw/ref-fort.jpg raw/ref-ui.jpg raw/ref-03G.png` draws each on the Codex subscription (from E-0615), 1672x941. Refs: the fort is the accepted T3 zoom of the mixed company (`hold/detail-1-zoom-2x3-mixed-T3.jpg`; T3 is autumn, Week 14 is autumn), the interface style the accepted assignment screen (`screens/quest-2-assignment.jpg`), the sprite sheet `ref-03G.png`.
- One content for all three: the top bar as v5's, the company name added (*Claude's*); the goods list as v5's rail with real groups (Farm, Pasture, Hunter's Lodge, Work Yard, Mine, Workshop, Tailor, Smithy, Kitchen, Brewery); the units list as the accepted unit selector, three across, the fact line the unit's workplace; the fort's Rooms layer, three bays by two storeys and one basement, with plates, output chips and badges. Dropped from v5 (*Claude's*): the Chibi art switch (a prototype stand-in), the Front setting's four steps become one eye button, the Labels' three one tag button, Morale, Terror, Prestige and Stock links (their top-bar blocks and the goods list open them), More.
- **The three layouts differ in the menu links and the fort's controls:** A a row of ten labelled icon buttons over the fort, the layer tabs at the bottom centre; B a dock of ten round medallions at the bottom, the layer tabs as a column on the fort's left edge; C bookmark ribbons on the units list's left edge, the layer tabs as a pill at the top centre.
- Two zero-context Opus prompt readers before drawing; Haiku reads after.

## Result

Round 1 (2026-12-23, pt 2063): `make-r1.py` + `fix-r1.py` (the two readers' fixes: storey heights per layout, unit counts that add up (twelve mercs and eight thralls, 16 / 18 manpower, the first fifteen of twenty cards sorted by workplace), totals on the open goods groups, distinct band colours, cross-proof icons (an hourglass for Plan, a round seal for Control, a medal for the Prestige gift, a plain shield on the threat chip, barrels for crates, round zoom knobs), adult cues on the captives and short-named women). All three drew first try (about 2 minutes each).
- **Haiku reads:** every label right on all three (top bar, ten menu links, goods numbers, fifteen cards, five layer tabs, nine room plates); everyone adult; the fort clearly visible between the panels, three bays by two storeys and the basement.
- **Fixed after drawing** (zoomed reads): sword crossguards on the Smithy's racks, rails across the Prison's bars, two four-pane roof windows (A), the Training Pit's weapon racks (B), and B's upgrade badge drawn as a warning triangle: one edit each (`fix-r1b.py`, the picture as its own reference), merged back in the rooms' boxes (`merge2.py`, boxes from a Haiku grid read, padded); checked clean, no seams.
- **Left:** a walker on B's and C's ground walkway wears a sword with a small crossguard at her hip.
- Samples: `samples/F1A.jpg`, `F1B.jpg`, `F1C.jpg`. On the Quest concept art page as "Fort screen, round 1" (`page-r1.py`).

Round 2 (2026-12-23, pt 2064), quick and dirty, the designer's ask: `make-r2.py`, six fresh designs in one frame like Civilization's (the numbers in a slim top bar with End Week; the menus along the bottom, Build first; the view controls in the bottom-right corner around a small overview of the fort). They differ in the goods and the units: A an open ledger book (goods grid and faces), B a bottom console (goods with tabs, the selected room, faces), C the fort is the goods list (each room's goods under its plate, a ribbon of what runs short), D pull-out drawers, E pinned goods in the top bar and a full ledger over the fort, F slim icon rails with a group's flyout. Units are faces only, marks on the corners. No prompt readers; all six drew first try (about 2 minutes each, two at a time).
- **Haiku reads (full pictures):** all six follow the frame (the same eleven bottom labels, the corner cluster), no garbled words; the goods grids hold about 40 to 60 icons, not 120. Left as drawn: four-pane dormer windows (A to D) and swords with crossguards on the forge wall (A, B). A small blonde woman carrying linen in F was flagged and read again at 4x: adult (profile, jaw, figure), about 4 heads tall.
- Samples `samples/R2A.jpg` to `R2F.jpg`; on the page as "Fort screen, round 2" (`page-r2.py`).

Research (2026-12-23, pt 2065), two Opus web surveys, the reports in this folder: `research-goods.md` (how 15 games show many goods, RimWorld in depth, from its decompiled code: a see-through icon-and-number column about 110 px wide with no panel, owned goods only, names in tooltips, an optional collapsible tree, shortages in the alert stack, players' top complaint its size, the popular mods adding pins and hiding) and `research-hud.md` (17 games' main screens). What they agree on: the world gets about 88-94% of the screen; the HUD is a thin top bar (3-4% of the height), a thin bottom menu bar (4-6%) and one small corner cluster; big lists stay closed and rise from the bar that opens them only while open; state sits in the world (bubbles, room badges). Patterns for 120 goods: a see-through column (RimWorld), group chips in a strip that drop down (Timberborn), pinned goods plus a full ledger (Oxygen Not Included, Against the Storm), shortages as alerts. For about 20 units: a small portrait strip of two rows (RimWorld), no list with faces on the rooms (Fallout Shelter), a column only in the Jobs layer (Darkest Dungeon's roster, on demand). Note: Civilization VI keeps its minimap and lenses at the bottom left; the designer's frame keeps the view controls at the bottom right.

Round 3 (pts 2064, 2065), `make-r3.py`, four designs from the research, the HUD about a tenth of the screen, the fort running under thin bars (four bays, two storeys and a basement): A RimWorld (a see-through goods column, two rows of heads at the top centre, alerts at the right), B Timberborn (group chips in the top bar, one dropped down; faces on the rooms' plates, an idle tray), C pinned goods and the Jobs layer (seats on the rooms, a face column slid in for this layer only), D the Goods tab open (the full ledger risen from the bottom bar over the lower third). The bottom bar carries a Goods tab in all four. All four drew first try; a quick Haiku read: everyone adult, no crosses, no garbled words; it puts the interface at about 20% of the screen (A to C) and 30% with the ledger open (D), above the 6-12% band. Samples `samples/R3A.jpg` to `R3D.jpg`; on the page as "Fort screen, round 3".

Round 4 (pt 2067), `make-r4.py`, refs the fort, R3A and the interface finish: A v5 polished (v5's full top bar, the goods column at the left with the weekly change, about 30 rows, the units at the right as faces two across grouped by workplace with filters and sort, scrolling, the menus at the bottom, only four layer icons at the bottom right), B the full goods list open at the left, C the units as cards along the bottom (Sultan's Game) with the menus down the right edge. All drew first try. Haiku: everyone adult, labels clean; left as drawn: possibly crossed weapons on the Smithy racks (all three), a crossed pickaxe-and-hammer goods icon (C), a likely misspelt small goods name "Spints" in B's list. Samples `samples/R4A.jpg` to `R4C.jpg`; on the page as "Fort screen, round 4" (`page-r4.py`).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
