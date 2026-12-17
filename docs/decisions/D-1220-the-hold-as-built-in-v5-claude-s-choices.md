---
id: D-1220
title: The hold as built in v5 (Claude's choices)
status: accepted
date: 2026-12-02
decided-by: claude
supersedes: []
amends: [D-1194, D-1200]
superseded-by:
evidence: [E-0428, E-0430]
sources: []
---

## Context

D-1103 point 850 ("do both art and code, ALL of it") asked for the hold to be built in v5 as D-1193 to D-1207 set it. It was built on branch `build/hold` in five packages, each verified by a second agent. They are: the engine grid; housing and decorations; the painted scene; Build mode; and the life layer. The designer chose to merge it now and start a new company (point 880). The Jobs layer waits for the other session's jobs board, so the two screens share one module (D-1198).

## Decision

**The grid**
- Five columns.
- Floors run from 3 below ground to 2 above; floor 0 is the ground.
- Opening a slot costs 20 g × its distance from the ground (20/40/60), from the engine's `openSlot` choice.
- Above ground, floor +1 needs a building below it, and higher floors need any slot below. Floor −1 is always open to digging. Deeper floors need a slot above or beside them.
- Support is checked only when a slot opens; nothing collapses later.
- Moves and swaps are free (`move`). A building with no slot sorts last.
- The player sees columns 1-5.

**Placement**
- Farm and Pasture go on the ground floor only ("needs an open ground-floor slot").
- The Mine goes below ground only.
- Every other building goes anywhere, the Torture Chamber included (point 828).
- A build lands in the first open slot it may use. "+ Build here" then moves it to the chosen slot.

**Housing**
- A Dormitory or Prison slot holds 4 beds or cells; the start Dormitory is 4 beds.
- An extra slot costs 4 × the half-tier price. Price bands step every 3 slots.
- One upgrade raises every slot of the building.

**Decorations**
- Every Prestige ladder prize rung also gives the next of the 48 catalogue decorations, so no balance number changes.
- Won decorations wait in a chest. In Build mode the player places them on a walkway (on the ground floor, also on the dirt walk), moves them, or stows them.

**Art tiers**
- The art tier is the engine tier (1-4), plus 1 when the building's T5 node is bought.
- Tier 6 never shows in play; a dev URL (`?tier=`, `?season=`) shows any tier and season.
- Pillars take the higher neighbour's tier.

**The scene**
- Layers: sky, panorama, earth, rooms, workers, pillars, dirt walk, walkways, roof, end pieces, stairs, walkers, decorations (D-1205).
- Room particles come from `img/hold/particles.json`: Haiku's reads of every room panel and panorama strip (E-0430). The particles follow the game's graphics setting.
- Season weather is drawn in code behind the hold, with roof snow in winter.
- Toggles:
  - Rooms or Build layer (Jobs comes later);
  - Painted or Chibi art;
  - four foreground levels;
  - labels: All, Titles or Off;
  - zoom, plus flying into one room and back.

**Life**
- Workers stand at their posts.
- Idle mercs lounge in a Morale room picked per week.
- The quest squad stands in the War Room under a ⚔ mark.
- A reassigned merc walks there by the walkways and stairs.
- Every 20-40 s one worker takes a break in a Morale or Prestige room.
- At week end, goods fly to the stock, Morale pops over the need rooms and level-ups show over heads; then the week turns.
- Each week now opens on the hold, with the quest board one door away (D-1199).

**Art storage**
- `v5/public/img/hold` is a gitignored link to `/home/irvan/airaider-assets/hold`, as `loc` is.
- A missing room or icon falls back to the building's old picture.

**No save migration**
- A save without the hold starts a new game.

## Consequences

- Left for the Jobs layer: the job card on each room, drag from the merc cards, "on the way" refusals, and resting a merc by dropping it on the Dormitory.
- Some GUI scripts older than the hold still fail on screens that changed earlier (`.qstage`, `.endbar`, the Materials tab). They are listed in the build's verify reports.
- The text UI draws the hold one line per floor, and takes `open`, `move` and `stair` commands.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
