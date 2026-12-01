---
id: E-0427
title: The jobs board redesign - a survey of 40+ games on assigning workers, and a mock of the board as the hold's twin
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How should the jobs board, now the main way to move workers (D-1103 point 803), make assigning about 30 mercs and thralls to about 30 buildings in the hold satisfying, not a spreadsheet?
verdict: v6 (D-1103 point 823) makes each card its chibi room under a dark wash, and the board scrolls and zooms (5 to 8 cards across); awaiting the designer. v5 (D-1103 point 820; one artifact, tabs) adds the whole picture, the tier numeral, reordering, every building on one screen (38 at eight across) and the level caps (amber at rest, numbers on the one picked). v4 (D-1103 point 819) keeps the grouping by function and the game's own art, shows five things a building with the detail on the one picked, and lists the company on the right; awaiting the designer. v3 (point 818, six dense districts) was overwhelming. v1's verdict, since overruled on the layout - Its own one-screen board laid out as the hold's twin (the same floors and places), every slot visible; picking up a face lights every slot with the level it would work at, a star on the best and a ghost of the gauge's change; a quick juicy drop; a loud bench of idle units with one Fill bench button that never moves anyone placed; the board opens on what changed. No priority grids, presets or sliders. Awaiting the designer.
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

## v2 (D-1103 point 815)

The designer, verbatim: "jobs board looks terrible: no indication how much WP, tiers, etc. essentially the job screen should be a screen that player spend a LOT of their time so pls imageine what players likely going to put thigns around?" v2 (`page/v2-source.html`, https://claude.ai/artifact/XshkvMZQxdkTR9d9gbmx5c) is built as the screen a player keeps open: the company on the left (filters with the idle count; each merc's best skills with levels, morale, hurt, away, NEW, level-up this week, likes and dislikes, current job), the hold's rooms as job cards in the centre (tier numeral, room picture strip, area colour, work points this week against the tiles it can use with last week's tick, effectiveness, goods a week and stock in weeks, each worker's level and fit pips, empty slots, alerts), the picked room's ledger on the right (how the work adds up, goods made, used, stock and what they wait on, who could work here ranked with the work they would add, the next tier and its price, place and show-in-hold buttons), and the week underneath (each need made against wanted, work points by area, Prestige held, rooms below full effectiveness, goods running out, Fill bench, End week). Picking a merc lights their level on every card, a star on the best. Haiku on the render: readable, dense; rotated floor labels removed (no rotated text).

## v3 (D-1103 point 818)

The designer, verbatim: "its still bad, grouping by LOCATION is incorrect, should instead group by function, e.g., base production, crafting, etc. the icons look bad / small. the informations are not there. pls re--propose."

v3 (`page/v3/index.html`, https://claude.ai/artifact/LjPqbjBW3rdqKxzuAyKXAK) is one 1920 x 1080 screen in the game's own look (ui-language.md tokens), playable by click:

- **Six districts by function:** Gathering and Crafting as two rows of big cards (the buildings with many places), and the one-seat posts as small cards beside them: Needs, Prestige, Company, Thralls. Each district's header carries its total (work and open places, Morale, Prestige held).
- **The game's own art, no emoji:** the building's picture, the Job's skill icon (the same icon on every face that has the skill), the goods pictures, the unit faces. `page/v3/assets.py <dir>` copies them, downsized, beside the page.
- **A production card:** skill and Job, work points this week (held face: `-> after`), the tiles the work fills and the spare work past them, each good made with its stock and whether the stock rises or falls after the company's use, the goods a workshop uses (red when short), each worker's face with the level in the Job's skill and the work added, the quest squad greyed with the place held, open places as dashed seats showing the skill, one more place at its price when full.
- **A one-seat post:** a need's Morale and the goods it serves with their stock (unmet pulses red), a Prestige building's Prestige held, the Company's and Thralls' one number, the seat's skill as a badge and by name, "mercs only".
- **The unit tray (D-0700):** best skill large, the next two beside it, where they work or Idle / On quest / Hurt / New, filters with counts.
- **Both directions of fit:** a held face lights every job it can take with the level, the work added and "Best fit"; a picked job lights every face that fits with the same two numbers. A good, clicked anywhere, lights who makes it and who uses it. The top bar leads with what is wrong (an unmet need, a good about to run out, posts the squad left empty, unruly thralls), each chip lighting its chain. Fill the idle seats only the idle.
- The numbers are examples in the engine's units, shaped on a real week-23 game (work = base x effectiveness, a worker's work from the level they work at, tiles, places, the needs' goods).

Checks: in code, no element clipped or off the screen in four states, every image loaded, the page holds at 400px; two Haiku reads of the render's crops (point 807; `page/v3/read.py`, $0.007): the first found the two production rows 30px too tall (the bottom seats clipped), fixed and measured; the second found a header and one skill name overflowing in the Thralls district, fixed and measured.

Claude's drafts in it, for the designer: the six names (the build menu says Morale, Farmland, Industry, Prestige, Quests, Thralls); two card sizes against one; the top bar leading with what is wrong; a district paging when the late game outgrows one view (eleven workshops, eight Prestige buildings). Not in the mock: dragging, tile painting, upgrades.

## v4 (D-1103 point 819)

The designer, verbatim, on v3: "thats overwhelming. -- i think in general we want the merc list to be on the right like before? can you figure out / draft way to make it not that crazy?"

v4 (`page/v4/index.html`, https://claude.ai/artifact/MX6XdHhJUx2897piZhUWPY; the art from `page/v3/assets.py`) keeps v3's grouping by function and its real art, and shows far less at once:

- **A building at rest shows five things:** picture and name (with the upgrade pips), the skill it wants as its icon, ONE number (work, a need's Morale, Prestige, Control), the goods it makes or serves as pictures only (red frame: none left), the faces with their level in that skill and "+" for open places. A flag only when something is wrong (unmet, unruly, squad away).
- **Four plain rows:** Gathering, Crafting, Needs, then Prestige, Company and Thralls sharing the last; every tile the same size on a seven-column grid. Group labels are plain text; colour means state only (red needs action, green fits, gold is held).
- **The company is a list on the right:** Idle first, then Working, then Away; each row a face, the name, where they are, their three best skills with levels. It replaces the bottom tray on this screen.
- **Detail for the one building picked:** clicking a building turns the right panel into that building: its number, the tiles filled and spare work, each good made with stock and trend, what it uses and where that comes from (red when short), who works there with the work each adds, and who fits, best first, with the work they would add; one click places them.
- **The top bar says one thing:** what you are doing (moving a unit, with the best fit named), or what needs action; each chip opens the building that fixes it ("Clothing unmet" opens the Tailor).
- A held face lights the buildings it can take, the best flagged, with the number's `from -> to` and the work added on the seat; the rest dim.

Checks: in code, nothing clipped, spilling or off the screen in the rest, held, picked, placed and filled states and with six different buildings picked; one Haiku read of four crops (`page/v4/read.py`, $0.005): nothing cut off, "busy but orderly" for the board, "mostly calm" for the list; low-contrast greys raised after it.

Claude's drafts in it, for the designer: the right list replacing the bottom tray on this screen only or on every screen (D-0700 put the tray at the bottom); what a building shows at rest (the goods pictures are the next to go if it is still too much); the group names.

## v5: tabs, every building, the caps (D-1103 point 820)

The designer, verbatim, on v4: "(1) instead of spamming artifact just make tabs. (2) ok i think it looks fine. player eyes likely going to be locked into the left side (goods) i think. the IMAGE should be adjusted so most fits i think. needs the TIER too on each, eg kitchen [II]. the notices like "squad away" are kinda useless. make sure player can move / change the ordering too. can you try with ALL buildings, how does it fit?" and "i think some info are missing, e.g., the skill level caps, the level caps for the units, etc pls figure out which are deserve dto be placed where".

v5 (`page/v5/index.html`, art by `page/v5/assets.py`) is published to v4's artifact, now named Jobs Board, https://claude.ai/artifact/MX6XdHhJUx2897piZhUWPY, on two tabs; later rounds go there as tabs.

- **The tile:** name with the tier as a numeral ("Kitchen II"); the whole picture, square and uncropped, with the Job's skill icon pinned on it; one number and its label; the goods as pictures; the faces. No notices: an unmet need is a red tile and number, the quest squad is greyed.
- **Reordering:** a building dragged onto another of its group takes its place. A face dragged onto a building is placed (click still works).
- **Every building (tab "Everything built"):** the 38 buildings with a Job fit one 1920 x 1080 view at eight across in five rows (Gathering + Thralls; Crafting; Crafting's last three + Company; Needs; Prestige). A tile goes from 203 x 220 to 177 x 169, its picture from 104px to 76px, a face from 54px to 48px. The nine buildings with no Job are not on the board.
- **32 units do not fit as rows** (56px each, about 1,800px against the panel's 1,000). Draft: the idle stay full rows; the working and the away fold into faces with their level; a click on a face opens its card.
- **Where the caps live** (the star's cap on a skill: 4 levels a star plus 1, D-0298; Morale's cap on the unit's level; skill XP faster far under the cap, D-1158):
  - at rest, the exception only, in amber: a unit's row shows "Lv 5 of 7" and turns amber at Morale's cap; a skill on a row and a worker's level badge on a building turn amber at that skill's cap;
  - a picked unit: every skill with its star, level of cap, the bar to the next level and the weeks on the job, then where the unit fits, best first, with the work added;
  - a picked building: each candidate's level of cap in the Job's skill and weeks to the next level beside the work added.

Checks: in code on both tabs (rest, a held unit, eight buildings picked, Fill the idle): nothing clipped, spilling, overlapping or off the screen, every image loaded, both drags work, 400px holds; one Haiku read of five crops (`page/v5/read.py`, $0.006): nothing cut off, "mostly calm" and "dense but organized", the working faces grid the most crowded spot of the list.

Claude's drafts in it, for the designer: the working folding into faces late in the game (against two pages of rows); reordering only inside a group; amber with no number for "at its cap" at rest.

## v6: the card is its room; scroll and zoom (D-1103 point 823)

The designer, verbatim, on v5: "everything built looks bad. i think its fine if you have to scroll DOWN or have an option to zoom in/out. image will help a lot too i think, try instead of having the square image tiny, pls check the chibi room images generated (by another session) (only few, just use as samples, its fine to copy paste) and make them as the BACKGROUND for the cards (with dark opacityo rsomeng)."

v6 (`page/v6/index.html`, same artifact, https://claude.ai/artifact/MX6XdHhJUx2897piZhUWPY):

- **The card is its room:** the chibi room tile (E-0426 round 6, `chibi8-t1..8.jpg`, copied by `page/v6/chibi.py` from the other session's worktree) fills the card under a dark wash (lighter over the middle, darker under the name and under the number and the faces); name and tier, the skill and goods on light chips, one number, the faces with their level. Seven cards carry their own room (Library, Guild Hall, Dormitory, Kitchen, Tavern, Smithy, Mine); the other 31 borrow one of the eight as a stand-in.
- **Scroll:** the board scrolls down; so does the company list, which is full rows for everyone again (v5's fold into faces is dropped).
- **Zoom:** − and + in the top bar set the cards across, 5 to 8 (card 286 x 254, 237 x 214, 202 x 188, 176 x 166). Mid game at 7 across fits with no scroll (four rows). Everything built opens at 6 across: nine rows, 2,174px of board against 1,024 visible; at 8 across 1,193px; at 5 across 2,796px.
- **Groups flow:** each group is as wide as its cards, so small groups share a row when they fit (Prestige, Company and Thralls in mid game).
- Kept: tier numeral, one number, goods, faces, the caps (amber at rest, numbers on the one picked), drag a face to place, drag a card to reorder inside its group, the detail panel on the right.

Checks: in code on both tabs at 5, 6/7 and 8 across (rest, held, eight buildings picked): nothing spilling, overlapping or running past its card, every image loaded, scroll heights as above, no sideways scroll, both drags work, 400px holds; one Haiku read of four crops (`page/v6/read.py`, $0.006): rooms still recognisable under the wash, "easy to scan"; the dim 0.0 values and the red number on a red wash were the weak spots, both fixed after it (brighter zeros, the unmet number on a red pill, no red wash).

Claude's drafts in it, for the designer: how dark the wash is; zoom as four "cards across" steps against a free zoom; reordering inside a group only; amber for "at its cap".

## Next

The designer's read of v6.
