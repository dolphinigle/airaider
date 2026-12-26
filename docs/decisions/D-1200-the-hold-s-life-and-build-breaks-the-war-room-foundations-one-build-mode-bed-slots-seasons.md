---
id: D-1200
title: The hold's life and build - one break at a time, the War Room holds the quest squad, foundations mirror digging in one Build mode, rooms move freely, Dormitory and Prison slots of beds, a four-season panorama, decorations as Prestige rewards
status: accepted
date: 2026-12-01
decided-by: designer      # the rulings are the designer's (D-1103 points 829, 830); the prices, the 4 beds a slot, the gate's place, the timings and the season particles are Claude's
supersedes: []
amends: [D-1194, D-1195, D-1199]
superseded-by:
evidence: [E-0426]
sources: []
---

## Context

After D-1199 the designer listed the hold's undesigned systems (D-1103 point 829): decorations, the mercs' activities, a solid-stairs overlay, the backdrop, moving rooms with foundations, and anything else. Claude proposed each, and the designer ruled on all of them (point 830, verbatim there). E-0426 round 10 built them into the hold mock (page version 11) and tried the panorama.

## Decision

- **Decorations are trophies from achievements.** That waits for the final game (FT-062). For now they come as Prestige rewards. A Market catalogue is dropped.
- **Activities, flavour only, no clock:**
  - Workers stand at their posts most of the time. A merc moved to a job walks there.
  - Every 20 to 40 seconds one worker is picked at random. They walk to a Morale room for a short break, or to a Prestige room to admire it, then walk back. Only one is out at a time, and none while the Jobs layer is open.
  - Mercs with no job lounge in a Morale room (D-1194).
  - Mercs on a quest stand in the **War Room** with a ⚔ mark and keep their job; the seat shows them away.
- **Foreground: Full, Solid, Faded, Hidden** (point 829; Full makes the stairs solid too).
- **Backdrop:**
  - The sky is drawn by code per season; the real game uses what finished games use.
  - The land is one painted panorama per region, four seasons in one call (3840x2048, transparent sky).
  - Particles: season weather in code (petals, pollen motes, leaves, snow on the roofs and in the air), plus anchored effects read from the picture (chimney smoke, mist), as the rooms' fires are.
- **One Build mode** (Decorate merged in), covering every slot:
  - **Opening slots:**
    - a slot is earth, air, an open empty room, or a building;
    - above ground, a timber **foundation** stands on a built slot; below ground, a slot is dug from the ground or beside a dug slot;
    - ground-floor lots are always open;
    - one gold price table, mirrored up and down: 20 g one floor from the ground, 40 g two floors, 60 g three (sketch numbers; this replaces point 805's "building up costs only the building's own cost");
    - a building goes only into an open slot;
    - a new floor gets its stairs.
  - **Moving and swapping rooms** is free and instant in any week, and the left slot stays open. The placement rules still apply: Farm and Pasture on the ground floor, the Mine below ground.
  - **No demolishing.** (Changed: a Dormitory or Prison room can be, D-1103 point 2841; v6 also an empty slot, point 2721.)
- **Housing, Dormitory and Prison alike:**
  - A slot holds a set number of beds or cells (4, Claude's), and more housing means building another slot.
  - One upgrade raises every slot of that building at once; the tier belongs to the building type.
  - An extra slot costs about 4 times today's room price.
  - The price bands step every 12 beds (3 slots) instead of every 10 rooms, rounded up (ceiling). Manpower stays the real limit.
- **No gate for now** (D-1103 point 831: "gate looks bad, remove for now"); round 10's gate at the ground floor's end is taken out of the mock.
- **The panorama shares the rooms' art style** (point 831): one call per region, four seasons, the same style line as every room and icon sheet.
- **Decorations:** the twelve in the mock are samples; the game's catalogue is larger (Claude's sizing with the prompts).
- **The week's end** plays on the hold:
  - goods fly from the rooms to the stock;
  - Morale pops over the need rooms;
  - level-ups show over heads;
  - then the week turns.
- **Week events** are shown in the newspaper with the room's picture; no scene plays on the hold.
- **The text UI** is for the AI only; its form of the hold is Claude's.

## Consequences

The engine's housing changes when the hold is built:
- `base.dormRooms` and `base.cells` become slots of beds;
- the room price bands move from 10 to 12 (BT entry, paper only).

The art per region adds one panorama call (about $0.013 on Batch). Its prompt moves the river into the middle distance (E-0426 round 10: the bottom edge scored 5), and the room, chibi and panorama prompts are the next topic.
