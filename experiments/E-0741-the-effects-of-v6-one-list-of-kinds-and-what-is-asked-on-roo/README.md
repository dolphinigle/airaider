---
id: E-0741
title: "The effects of v6: one list of kinds, and what is asked on rooms, curios and things"
date: 2026-12-29
status: running
type: research
question: Which effects does v6 need, in one closed list, and does a cheap look place them on rooms and things?
verdict:
decisions: [D-1103]
commit:
---

## Question

The list is part of the question asked once of about 20,000 pictures; a kind added later means looking again. So: which kinds are missing, which are double, and does the question for rooms and things work?

## Setup

- `list.py`: the list and every table of `docs/design/particles.md`; writes `particles.json`.
- Words counted by code in 93,489 texts (74,544 sprite pictures, 4,320 rooms, 4,680 curios, 9,393 curio skills, 392 fort rooms, 160 decorations).
- E-0738 `openwords.py`: 1,000 of them by chance to Haiku with no list ("what would keep moving by itself?"), `raw/openwords.json` there.
- Other games: the Minecraft and Terraria wikis' particle lists, Darkest Dungeon 2's states. Stardew's, Don't Starve's and RimWorld's pages could not be read.
- `places.py` (seed 4): 10 quest rooms, 3 fort rooms, 6 curios; a text call for what, one look each for where; `raw/places.json`, `raw/p-<n>.jpg`. Eight fort rooms were drawn by chance, five fell out for want of a file by that name.
- E-0738 `columns.py` with the new list on the 32 trial people, `raw/columns-list58`.

## Result

- **Texts that name something of the list:** sprites 51%, rooms 66%, curios 75%, fort rooms 90% (a wide search by words, so an upper bound).
- **No list shown,** Haiku named 150 different things; the commonest: dust, spark, flame, steam, smoke, leaf, droplet, feather. Without a home in the old lists: thread, shard, straw and hay, grain.
- **58 kinds, 48 for people.** Nothing fell outside on 32 people and 19 pictures.
- **The look at eight rooms,** judged by Haiku again: about 5 of 48 places wrong, a lamp or window missed on five of the eight.
- The text step calls coins, seeds and threads on still pictures; code drops kinds that only burst.
- The moving stand-ins (`fx.js` of the page): named without their labels, about two thirds were the first or second guess.

Page: https://claude.ai/artifact/WgrYCm2c75AzUqHUaoV1A7 (source `docs/design/effect-points-page/needs/`).

## Next

The designer's word on the list and on what is asked. Then E-0738's columns and folder 1's read start again with it.
