---
id: E-0611
title: Pose census of every unit in Live A Hero, NIKKE and Fate Grand Order, for the splash design
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: How are the units of Live A Hero, NIKKE and Fate/Grand Order posed: how many in big movement, how many in a held pose with attitude, how many still?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The splash design needs a mix of dynamic and other poses (D-1103 points 1954, 1958). The old census (E-0048) counted bodies, archetypes and clothes, never poses. The designer: "do it properly so its a one off ... pls check for nikke and live  ahero that it checks ABSOLUTELY all the units, one by one, no exceptions". The shares set the guide for our splash poses; if the three games differ widely, the games' own shares are shown side by side instead of one average.

## Setup

1. `list.py`: every unit from the game's own list. Live A Hero 385 units (the wiki's 373 roster icons and 12 unreleased pages), NIKKE 214 playable, FGO 489 servants (Atlas Academy, JP roster, all stages and costumes). Nothing missing.
2. `fetch.py`: each picture 768 px high on grey. Left out: Live A Hero dialogue portraits (ADV) and NIKKE's aim and cover pictures, which are play states, not card art.
3. `same.py`: a Live A Hero skin with its base picture's silhouette takes the base's answer.
4. `read.py`: Haiku (low effort), eight numbered pictures a call, one entry a picture: body, energy (still, attitude, action), doing, eyes, scene, who, and the pose in a few words. `read.py again`: a second blind read of 300, to measure how far the answers can be trusted.
5. `count.py`: the shares.

## Result

Running.
