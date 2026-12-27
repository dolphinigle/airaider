---
id: E-0700
title: The land round the fort for v6: ground, background and weather by country and season, first concept pictures
date: 2026-12-27
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How do the fort's ground, the land behind it and the weather look in each country and season?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Key list item 2 (D-1103 point 2879), ordered in point 3054 with the weather added: how the country (biome) changes the fort's grounds and its background, in four seasons and in different weather. The fort (E-0674) and its rooms (E-0691) are decided and used as they are.

## Setup

1. **The fort:** `python3 ../E-0674-*/pack4.py <folder>`, then `node bare.mjs <folder> raw/bare`: the real fort at tiers 1 to 4 with its 28 finished rooms, spring and winter, on flat magenta, 1672 x 941. Its land, ground, turf, loose rocks and the stand-in white bust are left out.
2. **The countries:** `lands.txt`, 13 rows, v5's thirteen: behind the fort, the ground, below the ground, four seasons, the weathers. *Claude's draft;* the land grows out of v5's panoramas (E-0430 `data.mjs`).
3. **The prompts:** `words.py` joins a country, a season and a weather. *Claude's:* nine kinds of weather, those the quests have sounds for (point 301) and a blizzard; the weather stays outdoors and never enters a room.
4. **Drafts on Codex; the final land on the paid API, since it must be huge** (point 3062); size and price are proposed first.
5. **Drawing:** `./draw.sh <id> 1672x941 raw/bare/bare-t<n>.png`, Codex, free, about 150 s each.
6. **Checks:** `python3 look.py <id>:bare-t<n>`: how far the fort moved (edges against edges), magenta left, and Haiku's comparison with the real fort. `python3 page.py <out>`: the page.

## Result

### Round 1: six countries, each in its own season and weather

Page: https://claude.ai/artifact/TfyEr3ia6qsRdmaTD6KtTV (slug `d7fe86d9-cf6a-4dd7-95fc-60c32919e0cc`; files in `airaider-splash/pages/fort-land/`). Six pictures, first try each: desert in a sandstorm (tier 4), taiga in snow (2, the snowy fort pieces), jungle in a downpour (1), volcanic under falling ash (3), waterside on a clear day (4), forest in autumn fog (2). The last tab is `lands.txt`, all 13 countries.

- **The fort holds:** 0 px moved in all six, no magenta left, no weather inside a room; the people unchanged (`people.py`, 18 crops).
- **Haiku's weak point, five of six:** the cut earth at the bottom is busy or reads as a flat block. Not changed before the designer has seen it.
- **Not tried yet:** one country through its four seasons; the other seven countries; the same land in two weathers; the land as layers for the game (point 1852).

**Waiting for the designer.**

### Round 2: a tall fort, five floors above ground and two below

The designer: "for the sample, try with a building with 2 undergrouna and 5 uperbround floors". `tall.py <folder>` fills it with 20 different finished rooms (`node bare.mjs <folder> raw/bare tall`; whole fort about 10% of a room's real size, 0.12). The same six countries, seasons and weathers, `<country>-2`. One line new in the prompt: the cut earth is one calm mass, darker and plainer than the rooms (*Claude's*, after round 1's weak point).

Drawn at one go, first try each; page updated (version label "Tall fort, 5 up, 2 down"). Again 0 px moved, no magenta, no weather indoors.
- **At this size (0.12 of a room's own size, a person about 50 px) the painter softens the people.** So `rooms.py <id>:tall-t<n>` lays the real finished rooms back in, tinted to the painter's light by at most 15%: `raw/pics/<id>r.png`, what the page shows. Haiku reads five of six as one picture; the forest's rooms look lit a little apart from its walls.
- **Haiku's weak points now:** the two lowest rooms sit in the earth with a hard edge; the forest's and jungle's big side trees draw the eye. Left for the designer.
