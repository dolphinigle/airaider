---
id: D-1224
title: Raids on the base fought in the hold's own rooms
status: accepted
date: 2026-12-02
decided-by: designer      # the ruling is the designer's (D-1103 points 887, 888); the build's details are Claude's, flagged below
supersedes: []
amends: [D-1127]
superseded-by:
evidence: []
sources: []
---

## Context

A raid threat and a debt collectors' raid (D-1127) were quest cards fought at a camp LOCATION on the map. The designer asked: "is the "raid" thing happening inside your base done? i.e., it should use the base background", then "dont have to end in war room, makeit just random rooms for KISS for now" (D-1103 points 887, 888).

## Decision

- **Where:** both threat kinds 'raid' and 'debt' are fought in the hold. The escape threat stays out on the map.
- **Rooms:** each fight node's room is one of the hold's built rooms, drawn at random and hashed from the card (deterministic). Each room is used once while there are enough, then they repeat.
- **The stage** shows the room's painted art (`img/hold/rooms/<slug>-<above|below>-t<tier>.webp`), indoors.
- **No map:** a home raid has no pin, route or walk. The reward shows a home line in place of the walk back.
- **Unchanged:** the foes, difficulty, rewards and checks are dealt exactly as before.

**Claude's choices (flagged):**
1. The card's dealt LOCATION stays inside it. Its curios serve the checks and the hoard: the raiders' gear standing in the hold's rooms. Its weather and conditions stay too, so a home raid can carry a far place's weather (indoors it is muffled).
2. The treasure is in the last fight's room.
3. A hold with no buildings, or a missing room picture, shows the open-slot picture of that place, never the square building picture.
4. Footsteps: wood above ground, stone below. No ambience at home.
5. The room's place and tier are read at fight time.
6. **The wording** (text-UI parity: the board card, the reward line and the week report say the same):
   - "Raiders at the gates";
   - "Debt Collectors of <faction> at the gates";
   - "Fight them off in the hold by <date>".

## Consequences

- **Files:**
  - `QuestPlace.home`, `homeRooms()`, `atHome()`, `questDir()` (engine);
  - `holdRoomSpec` / `holdRoomSpecs` (web/hold/art.ts);
  - the Stage's `rooms` map in `setPlace`.
- **Tests:** `test/raid-at-home.test.ts` (6 tests). The full suite passed: 1,359 passed and 63 skipped, typecheck clean.
- **Not yet:**
  - Nobody has seen a home-raid fight in the GUI.
  - The homecoming still uses the borrowed training yard until the Entrance (E-0434, points 889 to 891) is wired.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
