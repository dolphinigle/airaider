---
id: D-0545
title: A unit's card opens as a popup from any unit face
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, 2026-11-11 (verbatim): "on any screen should be able to click a unit to see its card. maybe as popup like in rimworld". The card was a full screen (the merc card) or the compact inspector, shown only on the Base and the quest board (hover or pin). Elsewhere a face either did nothing, or opened the full card by walking away from the screen.

## Decision

Display only; no rule, number or screen changes (the WP golden is untouched).

1. **One popup, held by the shell.** `UnitCardHost` (`v5/src/web/unitcard.tsx`, around the game in `App.tsx`) holds which unit is open; `useUnitCard().openUnit(id)` (the kit, `kit/portrait.tsx`) opens it. It is the kit's Modal (centred, narrow; Esc, a click outside or × closes; focus trapped and handed back; fits a phone's width) holding the inspector card (MercInspect) of that unit, drawn from the live state, so it follows the state under it. While the run plays, it reads the state as it stood at departure, as the top bar does. A captive in the pens or a met Stranger shows OtherInspect (the captive card's parts: price, attributes, skills, traits; no Job, level block or Power). A unit that no longer exists closes the popup. Its **Open card ▸** walks listed choices only (back, the Roster or Pens door, then the unit's open choice) to the full card; where no walk is listed (the Reward, the report, the run) the button is not shown.
2. **Who opens it: every face drawn by the kit's PortraitCard.** A face with no press of its own opens the popup on a click or tap (the Report and Reward faces, Needs, Housing, Pens, Training, Contracts, Market, Stock, Forge, the Week plan, the End-week dock, the Building cards). A face whose press only opened the unit's full card (the Roster cards, the Pens' captive faces, the Needs level rows, the Housing beds, the Week plan faces) now opens the popup in its place. A face that does something of its own (the quest board tile toggles the squad, an assign or loan pick, a Base or Job board worker slot that picks the unit up, a Training seat that switches the lesson, any face inside a Slot or a button with a press) keeps that press and opens the popup on **right-click or a press-and-hold** (500 ms, cancelled by a drag), its tip ending `right-click or hold: card`. The rule lives in PortraitCard and Slot (a Slot with a press tells the faces inside it), so no screen handles it. The quest run's merc actors open it on a click too. The Base and Board hover/pinned inspector stays as it was; the board tile's ⋯ still pins (right-click on the face now opens the popup).
3. **Text UI: nothing to add.** The text UI already opens every unit's card through its listed open choices (`show roster`, then `do m<n>` for a merc or `do th<n>` for a thrall; the board's `m<n>`; the Pens' `cpo<n>` for a captive), and a popup is a GUI way to look, not a new action, so the parity holds.

## Consequences

- One place decides what a face press does; a new screen gets the popup by drawing PortraitCard.
- GUI scripts that reached the full card by clicking a Roster or Pens face now press the popup's Open card ▸ (art, food, pens, pull, starup, screens).
- `test/gui/screens.mjs` checks the popup on the Base slot (right-click), Roster, Board (click still toggles, right-click opens), the run, Reward, Report and phone width.
- ui-language.md (units: a click is the card) and NOW.md carry it.
