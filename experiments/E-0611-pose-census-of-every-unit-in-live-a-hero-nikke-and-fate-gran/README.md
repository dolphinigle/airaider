---
id: E-0611
title: Pose census of every unit in Live A Hero, NIKKE and Fate Grand Order, for the splash design
date: 2026-12-22
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: How are the units of Live A Hero, NIKKE and Fate/Grand Order posed: how many in big movement, how many in a held pose with attitude, how many still?
verdict: Standard art is a held pose (2 to 10% in movement); the showpiece art moves (Live A Hero evolved 77%, FGO final 27%); two in three or more look at the viewer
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

**Coverage.** All 1,088 units have at least one read picture (Live A Hero 385, NIKKE 214, FGO 489); 3,933 pictures have an answer: 3,562 read one by one, 371 Live A Hero skins taking the answer of the picture with their silhouette. Not read: 4 skins whose files the wiki no longer has, and one more skin and one dialogue portrait that got no answer when asked twice. 111 pictures show a machine, animal or monster alone and are left out of the shares. Every row: `samples/pose-census.csv`.

| Art | Pictures | Big movement | Held pose with attitude | Still | Eyes on the viewer | Sits, kneels, crouches or lies |
|---|---|---|---|---|---|---|
| Live A Hero, standard hero | 209 | 2% | 90% | 8% | 78% | 0% |
| Live A Hero, evolved hero (its showpiece) | 162 | **77%** | 23% | 0% | 73% | 10% |
| Live A Hero, sidekick | 171 | 2% | 82% | 16% | 83% | 0% |
| NIKKE, standard | 205 | 3% | 86% | 11% | 79% | 8% |
| FGO, stages 1 to 3 | 466, 471, 461 | 10% | 77 to 80% | 10 to 13% | 77 to 82% | 1 to 2% |
| FGO, final art (its showpiece) | 467 | **27%** | 57% | 16% | 67% | 41% |

- **Two jobs, two kinds of art.** The standard art presents the person: standing, a pose with character. Movement is kept for the showpiece.
- **Even the still showpieces are not plain stands:** 41% of FGO's final arts sit, kneel, crouch or lie.
- **Builds (Live A Hero evolved):** bara 90% in movement (21), bear 80% (15), hunk 77% (26), musclegut 65% (17). Small groups.
- **Men and women (FGO final):** 30% and 24% in movement, 31% and 49% in a low pose.
- **How far to trust it:** a second blind read of 300 pictures gave the same energy 87% of the time, body 88%, eyes 81%, scene 85%, doing 75%. Of the energy differences, 24 of 38 were attitude against still, 13 attitude against movement, 1 movement against still. All reads are Haiku's; nobody checked them by eye.
- **Not covered:** NIKKE's burst cut-ins and its aim and cover pictures; so NIKKE has no showpiece row.

## Verdict

Our splash is the character's one big picture with a painted place, so its match is the showpiece art, where the two games differ widely (77% and 27%). Proposed guide for our splashes, midway between them: about half in big movement, about 40% a held pose with attitude, about 10% quiet; about one picture in four sitting, kneeling, crouching or lying; about three in four looking at the viewer. Waiting for the designer.
