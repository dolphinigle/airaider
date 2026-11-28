---
id: D-1150
title: "The quest board fits one screen: the quests first, the map behind the whole board with the places in the window the cards leave open; the walk plays as the units' sprites; the event banner goes, the Paper carries the events"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer's rulings are D-1103 points 627 and 634 and the two quoted below; the layout as built is Claude's, presentation only
supersedes: []
amends: [D-1146]
superseded-by:
evidence: []
sources: []
---

## Context

Four rulings from the designer, playing, on 2026-11-28, all quoted verbatim:

- D-1103 point 627: "should swap: quests at top, map at back" / "in quest board". D-1146 had built a map band under the header with the cards over its lower edge.
- "in general ui that requires scrolling is bad ui, in particular the ones you do every week like quest board." At 1366x768 D-1146's board ran to about 1,340 px tall with nothing picked and 1,580 px picked: Send sat below the fold, and D-1146 scrolled the map into view on Send.
- "the world map thing should use sprite not face cards". D-1146's walkers were 30 px face portraits.
- D-1103 point 634: "remove the notificaiton with the "got it" at top, now that we have the newsboard?" That is the event banner (`EventBannerBox`: the week's event cards with Got it, then folded pills) at the top of the board and the base.

UI and presentation only: no rule, number, param or prompt changes.

## Decision

**Built** (`v5/src/web/screens/Board.tsx`, `board.css`, `Map.tsx`, `map.css`, `common.tsx`, `Base.tsx`, `Paper.tsx`, `weekplan.css`, `styles.css`):

1. **The quests first, the map behind.** The map now lies behind the whole board, edge to edge (`MapBand` fills the board). The cards come first, at the top. The places (the base and this week's pins) are framed in the window the cards leave open (`.qb-hole`, measured, handed to `MapBand` as `clear`; a window shorter than 120 px lets the frame run on under the cards). The map continues at the same scale behind the cards, dimmed to 72% of the panel colour (the cards are solid; the dim keeps the gaps between them quiet), and the window has a thin gold rim. The pins, their numbers, the lit route and the leader lines are all as in D-1146. A leader line now leaves its card at the point on the card nearest its pin, so it fits any layout.
2. **The board fits one screen on a desktop** (1101 px wide and up, 600 px tall and up). The board takes the window's height under the top bar and the map's window takes whatever space the cards leave. Two columns: on the left the quests (the posters, or the picked poster over its squad panel); on the right the other cards (the locked places, or the quest tabs and locks) over the map's window. To make it fit, the cards are compact. A poster is a row: the art on the left, the words beside it with the skulls in the top corner, and the path and the pay along the bottom, all in smaller type. The squad panel is one block: the slots on the left, the odds and gold and then Skip and Send on their right. The squad faces stay 112 px (the designer's 144 ruling is unchanged). Measured with the GUI check's save: 1366x768 and 1920x1080, nothing picked and picked, the page never scrolls and Send is in view. If the cards cannot fit (four or five posters on a 768 px window, or 1280x720), the board grows and the page scrolls; nothing is clipped. From 701 to 1100 px the cards stack and the map's window comes after them; a phone stacks and scrolls down, never sideways. The Send handler's scroll-to-map now runs only when the window is off screen (a phone).
3. **Nothing moved to a hover.** Every fact on a poster stays written. Two things changed: the quest hook (AI flavour, D-0467) is shown on the picked poster only; and beside the picked quest each locked place is a one-line card ("🔒 Medium quest · War Room upgrade", its full line in the tip). Both full lines are on the week's first view of the board (the posters, nothing picked), which is where the board opens each week.
4. **The walk is the units' sprites.** The walk out on the board and the walk home on the reward show each merc's own sheet: its walk frames (`mercPlay(m, 'walk')`, the two frames at the sheet's pace), then idle once there. They are 52 px canvases with the feet on the route, mirrored when walking west, the front merc first and the rest a step behind, as before. A unit with no sheet keeps its ringed face.
5. **The event banner goes; the Paper carries the week's events** (point 634). `EventBannerBox` (the cards with Got it and the pills) and its CSS are removed from the board and the base. The week's popup (`EventIntro`) and the Paper are where events are read. The banner's Go ▸ moved to the Paper: each front-page headline whose answer has a screen (the engine's `target.screen`: the market, the unknowns, the board, the stock, the inventory, the factions) gets a Go ▸ that walks there with the listed choices (`eventPath`, built on `screenPath`). `FindBanner` (the rare finds' Got it) stays; it is a different notice.

**Claude's choices** (presentation): the map's window on the right under the other cards rather than a strip under the posters (a 768 px window leaves a strip too short to frame the places, while the right column's box fits the map's spread); posters as rows on a desktop; the hook and the locks' long lines kept to the week's first view; the 72% dim; 52 px sprites; the board's height rule `100dvh - --res-top - 36px` (the page's padding).

**Not built:** a 1280x720 fit (measured before the hook was dropped from the posters: the picked view about 25 px over, the posters view about 130 px; the page scrolls a little there); four or five posters on a 768 px window (they scroll); `KeyEventPopup`, which D-1126 had already stopped rendering, is left in `common.tsx` untouched.

## Consequences

- `test/gui/map-board.mjs` checks: the quests at the top of the board; the map behind the whole board; the pins inside the map's window; no page scrolling at 1366x768 and 1920x1080, nothing picked and picked, with Send in view; the walkers as sprites (walk/idle frames), on screen and covered by no card; the walk home as sprites (`--home`); no sideways scroll at 1024 and 390. Screens: `v5/test/screens/map-board-*.png`.
- `test/gui/keys.mjs`: its key-event part was stale (the key popup has not rendered since D-1126). It now checks The Inn Opens in the week's popup and on the Paper, that no event banner shows, and that a headline's Go ▸ on the Paper leads off to its screen.
- `docs/design/world-map.artifact.html` ("In play") describes the board, the sprites and the walk home as built.
