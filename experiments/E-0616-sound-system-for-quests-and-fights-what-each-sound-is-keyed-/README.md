---
id: E-0616
title: "Sound system for quests and fights: what each sound is keyed to"
date: 2026-12-22
status: done
type: lab
question: Should footsteps be keyed to the room, curio sounds to the action, and fight sounds to labels an AI picks once per unit from a closed list, and do two AIs pick the same labels?
verdict: "Room, action and own-look labels hold: two AI labellers agreed on 88% of grounds, 96% of curio actions, 93% of curio objects and 99% of weapons; v5's step rule was wrong in 69 of 107 agreed rooms. Proposed to the designer"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 14a0d0672
---

## Question

The designer, 2026-12-22: "design the system first, in particular, whether you want to map location OR rooms to footstep sounds (probably room?), for curio whether its based on the curio or the action, for combat how to make ai pick the correct sounds, and whether it should be different depending on the enemy, etc. system first. then prospoe via an artifact". The sound picks themselves are Claude's ("ill leave to you, i wont check them").

The system leans on an AI labelling every room, curio action and weapon once, offline, from closed lists. It would change if two separate labellers often disagree, if many items need a label outside the lists, or if the labels often contradict what the drawn weapon is.

## Setup

- `sample.mjs` draws evenly spaced samples, no choosing: the 121 rooms of ten locations (one a location type), 120 curio actions of the 10,848, 80 enemy looks of the 1,680 and 40 fighting mercs of the unit table (`samples/key.json`, `samples/items.txt`).
- Two fresh Opus agents labelled `samples/items.txt` by `prompt.md` (closed lists), neither seeing the other's answers (`samples/a`, `samples/b`). `node score.mjs` compares them, v5's `stepSound` rule in clear weather, and the drawn weapon shape in each enemy's `.fx.json`.
- Limits: the labellers read names, not pictures, and are the same model, so agreement shows that the lists are clear, not that each label is right.
- The page: `clips.py` (first-draft sounds by file name), `page.html` + `sys.html/css/js`, `build.py`, `check.mjs`. It replaces E-0610's page on the same artifact, https://claude.ai/artifact/BZM3yjjbYj4iYPnfb9bYpR.

## Result

| Label | Two labellers agree |
|---|---|
| Ground of a room | 107 of 121 (88%) |
| Action at a curio | 115 of 120 (96%) |
| What the curio is made of | 111 of 120 (93%) |
| Weapon, enemies and mercs | 119 of 120 (99%) |

- **v5's footstep rule** (location type, roof, weather) differs from the agreed ground in **69 of 107 rooms**. One location holds 2 to 7 grounds.
- The weapon label fits the drawn shape for 75 of 79 enemies; the four others are flagged for a look by hand.
- Outside the lists: one ground (a hide floor, now under carpet) and one action (sniffing metal), both labellers alike.
- v5's checks play nothing while the merc works (`roll-tick` exists but is never played), then a lock, or a door for a person.
- The ten weather loops and a background for each location already exist (E-0405, D-1118); docs/now/3.md had wrongly said they did not. The location's background is not muffled indoors; the weather is.
- The particle reads mark fire, water, steam, drips, lava, bubbles, a swarm or sparks in 1,223 of the 2,778 rooms that have a read, so a room's detail sound needs no AI.

## Verdict

The proposed system, waiting on the designer:

1. **Footsteps by room:** one ground label a room (dirt, grass, gravel, sand, stone, wood, metal, carpet, mud, water, snow); outdoors, snowfall gives snow and rain turns dirt to mud; three takes a ground.
2. **Curios by action, then object:** each skill's line gets one of about 20 actions, each curio one material; people answer with a voice; the effect's own sound comes last.
3. **Fights by each unit's own look, not its type:** weapon (swing and landing), body, voice; pitch lower with height; at most three sounds a blow.
4. **The AI labels once, offline, from closed lists,** checked by a second labeller and by the drawn weapon shape; a missing label falls back to today's rule.
5. **Weather and places stay;** the place is muffled indoors and visible fire, water and the like get a soft loop.

## Next

On the designer's go: footsteps and places, then curios, then fights, in v5; v6 reads the same labels. Claude picks the sounds. For the full run, let the labeller see the room's picture (cheap vision) where the name does not settle the ground.
