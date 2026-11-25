---
id: E-0404
title: Location hosts, which enemy types each location allows
date: 2026-11-25
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: For each of the 230 LOCATIONs (each designed and painted for one enemy type), which other enemy types can be fought there as painted?
verdict: Built (D-1103 point 339). Sonnet allowed 4 to 18 other enemy types per LOCATION (9.8 on average, so 10.8 with its own), and none of its answers held an unknown name. The deal now picks evenly among the location type's LOCATIONs that host the enemy type. The lists are a draft for the designer's review (hosts.md).
decisions: [D-1103]
commit:
---

## Question

D-1103 point 339. The designer: "right now each location has fixed enemy faction right? should be less strict." / "ask a cheaper model (eg sonnet) to propose, for each location, what factions is allowed to spawn there as enemies as well. then implement that." Each LOCATION is one (location type, enemy type) pair from E-0398, its rooms and curios made for that enemy.

## Setup

- `propose.mjs`: one Sonnet call per LOCATION (`claude -p --model sonnet`, no tools, single shot, 3 at a time). The prompt gives the LOCATION's name, type, the enemy it was painted for, its rooms (name and cover), its curios' names, and the 22 dealt enemy types with their `look` from foes.json. It asks for every other enemy type a player would accept fighting there as painted, and a one-line note. Answers land in `out/<type slug>__<enemy slug>.json`; unknown names are kept apart (`odd`) and dropped.
- Slavers (in the location data, no sprites) are never offered as an enemy; their 10 LOCATIONs are asked like the rest, so other enemies can be fought there.
- `v5/scripts/port-locations.mjs` merges the lists into `locations.json` as each LOCATION's `enemies` (its own enemy type first).

## Result

- All 230 answered on the first try (228 in the run, 2 in the trial before it). No unknown names.
- Other enemy types per LOCATION: 4 to 18, 9.8 on average (10.8 counting its own).
- LOCATIONs each enemy type can be fought at, of 230: Bandits 214, Ghosts 213, Cultists 202, Skeletons 176, Greenskins 171, Ensorcelled thralls 143, Beasts 142, Vampires 121, Inquisitors 112, Insects 106, Tribesmen 100, Spirits 98, Eldritch 95, Slimes 89, Soldiers 86, Demons 83, Gargoyles 81, Dragons 70, Plants 66, Mermen 44, Constructs 39, Unknown 24. Generalists (Bandits, Ghosts, Cultists) fit almost anywhere; Constructs, Mermen and Unknown stay close to their own places.
- The full table, with Sonnet's note for each LOCATION: [hosts.md](hosts.md).

## Built

- `locations.json`: each LOCATION's `enemies` (its own first), merged by `v5/scripts/port-locations.mjs`.
- `quest/board.ts` dealPlace: the location type by the enemy's leaning as before, then one of that type's free hosting LOCATIONs evenly (Claude's choice: the one painted for the enemy gets no extra weight). `QuestPlace.dir` names the LOCATION; the no-repeat rule (point 338) keys on it.
- Golden: every seed moves first at week 1 done (one more card rng draw); regenerated. The Blood Moon test read a 'normal' foe that a fight need not have; it now mirrors makeFoes's pick. Full suite: 1091 passed, 68 skipped.
