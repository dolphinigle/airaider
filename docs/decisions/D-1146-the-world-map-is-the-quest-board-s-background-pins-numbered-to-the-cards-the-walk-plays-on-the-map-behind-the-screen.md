---
id: D-1146
title: "The world map is the quest board's background: pins numbered to the cards with leader lines, the walk out and the walk home play on the map behind the screen, the sequential map walk removed"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer's ruling is D-1103 point 615 (quoted below); the design as drafted and built is Claude's, presentation only
supersedes: []
amends: [D-1125]
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 615, the designer, verbatim: "world map implementation is wrong. pls design so that the world map acts as like the background for theq uest screen, with the quests pointing to the locations it is from. the animation of them walking to it happens on the background. things like that instead of current "annoying" version where it happens in squence".

What was "in sequence" (D-1125 and D-1117 as built): Send ▸ played the send-off on the poster's stage (about 4 s), then a full-screen map overlay (`MapWalk`) where a ⚔ token walked from the base to the pin (2.6 s, a click skipped it), then the base opened: about 7.5 s of things to wait through or click past, the map only ever seen in that overlay or on its own screen. UI and presentation only: no rule, number, param or prompt changes.

## Decision

**Built** (`v5/src/web/screens/Map.tsx`, `Board.tsx`, `Reward.tsx`, `Report.tsx`, `map.css`, `board.css`, `results.css`; the engine read `questRoute` in `src/engine/world/index.ts`; the text UI in `src/cli/screens/quest.ts` and `src/cli/screen.ts`):

1. **One map drawing, three users.** `MapLayer` draws the painting and everything on it in one SVG in cell units over any view box (the painting is an SVG image now, so a view can frame part of the map): lands tint, homes, base, won marks, routes, pins, then every label on top, laid out in priority order (the hovered territory, the pins, the base, the homes), each at least 11 px (D-1143) and moved down off an earlier one. The World map screen (`WorldMap`) shows it whole as before; `MapBand` shows a framed band of it behind a screen.
2. **The board sits on the map.** Under the screen head, a band of the map frames the base and this week's pins (padded, never closer than 12 cells across, kept on the painting where it fits; its height grows with the places' spread, 240-440 px wide, 180-260 px on a phone). The cards come up 44 px over its lower edge, where the map fades into the page. Each pin carries its card's number (the board's order) and the place's name; each card (the posters, the picked poster, the shrunk tabs) carries the same number and its place in words: "1 The glasshouse · west of the base, 110 leagues". On a wide board (700 px and up) a dashed leader line runs from each card's top edge to its pin, under the cards so only its part over the map shows. The picked card's pin, its route from the base and its leader line are lit; hovering or focusing another card lights that one instead; the other pins stay quiet. A pin is clickable: it picks its quest (the listed selectQuest choice).
3. **The walk out plays on the map, at once.** Send ▸ starts the send-off on the poster's stage (D-1117, unchanged) and, at the same moment, the squad's faces (the unit art's faces, 30 px rings, the front merc first and the rest a step behind) walk the lit route from the base to the pin in 2.6 s, then stand there. If Send sits below the fold the board scrolls the band into view. Nothing covers the screen and nothing waits on the walk; the listed Send choice goes when the send-off ends (about 4.5 s after Send, was about 7.5 s), a click on the poster's stage or on the map above the cards skips it, and it goes only while still listed (a player who changed the plan meanwhile keeps the change). While they walk, their route stays lit whatever the pointer is over.
4. **The walk home plays on the map, beside the homecoming.** Under the reward's banner, a low strip of the map (140-210 px) frames the quest's pin and the base; the squad's faces walk from the pin back to the base in 3 s while the homecoming's yard and cards play below, with "🏠 Back from The glasshouse, west of the base, 110 leagues" under it.
5. **The way in words** (`questRoute`, display only: D-1125's "distance never matters" stands): the compass direction from the base to the pin, one of eight winds, and the distance in leagues, ten a map cell (`LEAGUES`), rounded to the cell. Text UI: each board card prints `map: pin <n> · <place> · <direction> of the base, <n> leagues · <biome>`; the reward prints `Back from ...`; the report's first line adds "the squad went to <place>, <way>, and back"; `show map` adds the way to each quest. Web: the report's quest chip reads "won · The glasshouse, west of the base, 110 leagues".

**Removed:** `MapWalk` (the full-screen dispatch overlay after the send-off, D-1125's "the dispatch walk") and its CSS; the HTML `<img>` under the map's SVG (one SVG draws all).

**Claude's choices** (presentation): the band rather than a full-screen backdrop (the cards are tall; a band frames the pins where they read and the cards stay where the player plays); leagues at ten a cell (a 300-league world reads as a world; the number has no rule behind it); the send-off kept (the designer approved it, point 182) but run beside the walk instead of before it; the board scrolls the map into view on Send, since otherwise the walk plays off screen; on a phone no leader lines (stacked cards would cross them) and no faction-home labels on the band, the numbers match the pins.

**Not built:** the walk with the unit sheets' walk frames (faces glide with a small bob); the squad standing at its pin when the player comes back to the board later in the week (the engine keeps no "sent" state; the planned pin keeps D-1125's white ring); a map behind the base screen; several squads in one week (the engine sends one; the band and walkers take any list).

## Consequences

- `test/gui/map-board.mjs` (with `map-board-save.ts`) checks the board on the map at 1366, 390 and 700 px: one pin a card matched by number, the words on each card, a leader line a card on the wide board, the picked pin and route lit, Send's walk on the map with nothing covering the board, the base after the send-off, the World map screen's pins, the walk home and its words on the reward (`--home`), no sideways scroll, no console errors. Screens: `v5/test/screens/map-board-*.png`.
- `test/world-map.test.ts`: the map text's new first line and way, and `questRoute` on seed 1's first board.
- `docs/design/world-map.artifact.html` ("In play") now describes the board on the map and both walks as built.
- `BriefingHandle` gains `skip()` (the map's click skips the send-off too).
