---
id: E-0427
title: The jobs board redesign - a survey of 40+ games on assigning workers, and a mock of the board as the hold's twin
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How should the jobs board, now the main way to move workers (D-1103 point 803), make assigning about 30 mercs and thralls to about 30 buildings in the hold satisfying, not a spreadsheet?
verdict: Its own one-screen board laid out as the hold's twin (the same floors and places), every slot visible; picking up a face lights every slot with the level it would work at, a star on the best and a ghost of the gauge's change; a quick juicy drop; a loud bench of idle units with one Fill bench button that never moves anyone placed; the board opens on what changed. No priority grids, presets or sliders. Awaiting the designer.
decisions: []
commit: 6d08baa26         # main at the start; nothing in the game changed
---

## Question

D-1103 point 803, verbatim: "i think its fine for it to be complicated and not concise, BUT, you have to gamify / redo the jobs menu to compensate so job menu is the main way we move around workers etc." Earlier (point 10): "right now workplace assignemnt etc doesnt feel satisfying". Today's Job board (ui-ai.md): four foldable sections of building tiles with one output gauge, worker faces with level badges, '+' slots, an idle tray, drag or a picker sorted by working level.

## Setup

One Opus research agent (web, about 70 searches and fetches; Reddit, Fandom, the Hooded Horse wiki, Paradox and Sports Interactive forums unreachable, so search extracts or mirrors; Darkest Dungeon, XCOM 2, Marvel Snap and EA FC interaction details from memory; Ratopia's job screen unverified). Claude built three SVG mock screens with today's building pictures and 18 merc faces (`page/source.html`), checked on Haiku (point 807).

## Result

- **The chore is redoing, not assigning:** Arknights added presets because morale forces shifts; Princess Maker 2's monthly re-plan is "excruciating" over 96 cycles; Sultan's Game added Quick Execution; airaider's workers stay put.
- **Dragging in the drawn base breaks near 30 units:** Fallout Shelter's dwellers "hide behind other dwellers" and wander, players use the assign window; Against the Storm's assign overlay "overlaps heavily in dense industries"; Ratopia's reviews: "Assigning beds ... requires slowly searching names".
- **Fit before the drop:** Fallout Shelter's live ±N and green outline (its most-cited tip), Tiny Tower's dream job with stars, EA FC's chemistry pips, Football Manager's role stars; Cultist Simulator refused highlighting (Kennedy: players would stop reading) and Book of Hours made suitable cards glow.
- **Idle units loud:** XCOM Chimera Squad's idle warning, Frostpunk's idle widget, Two Point's overview "to catch any idle staff".
- **Automation the player can trust:** Football Manager's Quick Pick follows the player's guidelines; Surviving Mars' auto-assign ignored fit and players asked to lock workplaces; Frostpunk 2's pool left reviewers "more detached from your people".
- **Grids are the spreadsheet:** RimWorld's work tab "the worst part of this game", ONI "priorities are so broken", Dwarf Fortress "three menus deep".
- **The page:** Jobs Board Proposal, https://claude.ai/artifact/UMmKiafPBwGKMvcdmf3azv: the board as the week opens (an injured smith's slot pulsing, two NEW recruits, a new Brewery, fit pips, ghost candidates, the bench and Fill bench), mid-drag (levels on every slot she can take, a star on the best, dimmed slots, the gauge's +3.2 ghost) and the drop with the week's payoff over the workers.

## Verdict

Proposed: the jobs board as its own screen, the hold's twin; fit shown on every slot when a face is picked up and, without dragging, as pips, ghost candidates and best-job icons; a quick drop with a tick-up; a bench with Fill bench that never moves placed units; open on the week's changes; no grids, presets or sliders. Nothing built.

## Next

The designer's read of the page.
