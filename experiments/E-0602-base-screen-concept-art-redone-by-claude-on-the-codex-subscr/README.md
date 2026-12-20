---
id: E-0602
title: Base screen concept art redone by Claude on the Codex subscription
date: 2026-12-20
status: running
type: lab
question: Does a carefully checked prompt set give a Base screen concept that looks like a finished game, on the rulings the designer gave in their own words?
verdict: Every interface word right on the first draw. Round 1 left out the room shape and the designer saw narrow rooms. Round 2 states 16:9 bays. Waiting for the designer's read.
decisions: []
commit:
---

## Question

The designer, verbatim (2026-12-20): "I want to continue concept arts for the game. Pls find any info you have. it was done by codex before, and im switching over to you. Pls redo them since codex isnt doing a great job. Start with concept art for Base screen. Put as artifact." Then: "use codex sub for generating art" and "treat codex experiments as unreliable ... you should just do it properly so it BECOMES reliable".

So the earlier Codex records (E-0592 to E-0601) are not taken as true. The brief comes only from the designer's verbatim words in D-1103 points 1808, 1810, 1812, 1813, 1815, 1818, 1822, 1824, 1826 and 1827, and from the shared style files:
- the whole imagined v6 screen, interface included, as concept art, not prototype art (1813);
- the Gate, an open arch, in the middle of the ground floor, with mercs walking in from far down the road (1815, 1826);
- every room recognizable at a glance (1815);
- rooms may take 2x1 or 1x2, and stacked Dormitories share one special picture (1810);
- each room has its own foreground piece (crops on the Farm, benches in the Mess Hall), with mercs working behind it (1810, 1818);
- four layers: the room, the room foreground, the corridor, the corridor foreground (1822);
- zoomable: three rooms across up close, and a crowded fort of five storeys and five basements in the overview (1822);
- 3B's golden-hour atmosphere (1818), Clean Cel B for the scenery and Shaded Mini F for the mercs (1827).

It fails if the pictures do not read as a game screen, or the Gate, the rooms or the panels do not come out as asked.

## Setup

`node prepare.mjs` writes the four [prompts](prompts/) from `v5/src/unitart/illustration-style.json` (rendering, characters, setting, lighting; the "no text" constraints line is left out because the screen has interface lettering) and `sprite-prompt.json`. Following OpenAI's image guide, each prompt describes a finished game screenshot as if the game already exists, and quotes every word of interface text.

| Id | View |
|---|---|
| A | Play zoom, three bays across, the ground floor around the Gate (Farm, Smithy, War Room above) |
| B | Play zoom high in the fort: a 2-bay Mess Hall and a 2-storey Dormitory hall among 1x1 rooms |
| C | The whole crowded fort, 5 storeys up and 5 down |
| D | Week 3: the young fort in the Build tab, with empty plots |

Before drawing, a zero-context Opus reader went through all four rendered prompts. It found an open-arch contradiction in A, four bays of width in B's three-bay view, unquoted numbers against "only quoted lettering", example props that would spread into the wrong rooms, faces asked for at overview scale and week 19 numbers in D. All were fixed in prepare.mjs, then a second fresh reader checked the result.

`bash draw.sh <id>`: one text-only `codex exec` image call on the ChatGPT subscription for each prompt, passed verbatim, opaque, two calls at a time. Originals go in `raw/pics/`.

## Result

[Base screen concept art](https://claude.ai/artifact/7wM1UY2H9woDuXdiMBt5d7), tab Round 1 · Round 1: [A](samples/round-1/A.jpg) · [B](samples/round-1/B.jpg) · [C](samples/round-1/C.jpg) · [D](samples/round-1/D.jpg)

4 of 4 calls fine, no re-rolls, no cost: about 2 to 2.5 minutes each. Four distinct opaque RGB PNGs at 1672 × 941 from 1920 × 1080 requests (`sha256sum -c sources.sha256`). The page copies are native-size JPEGs at quality 90, 2.9 MB in all. The page was checked in Chrome: four images decoded, captions and paging work, no overflow at 360 px, no script errors.

There was one Haiku read per picture, on the whole picture plus 1:1 crops of the four screen edges, because text badges must be read at 1:1 (UI rule). It transcribed every word and number in all four: Week, gold, Prestige and Morale numbers, goods counts, portrait levels, the three tabs and End week. All are spelled right, the right tab is highlighted, and there is no lettering in the scene.

| | Gate and road | Storeys × bays | Off the brief |
|---|---|---|---|
| A | yes, centre | about 3 in view, 3 to 4 across | none of note |
| B | not asked (high storey) | 3 and a strip; the Dormitory spans 2 storeys | castle towers beyond the fort |
| C | yes, centre | 5 up, 5 down, 5 across | two corner towers and a curtain wall |
| D | yes, centre | 2 × 5, four scaffolded plots with gold plus signs | the arch is stone, not timber; perhaps more than 3 mercs |

Haiku read the rooms in every picture without labels (farm, smithy, war room, infirmary, bunks, library, mess hall, tavern, training dummies, kitchens, brewery, armoury, treasury, crystal mine).

### Round 2: wide rooms

The designer on round 1, verbatim: "aare you sure you want the rooms to be that narrow?" The game's rooms are 16:9 (D-1197; `v5/src/web/hold/geom.ts` 480 × 270), but no round-1 prompt gave the room's shape. Round 2 adds "Each bay is a wide landscape room, 16:9, nearly twice as wide as it is tall", says the close views are three bays by three storeys (48:27, exactly the frame), and says the overview fort is "a little taller than wide" (5 × 11 bays is 80:99). A zero-context reader checked the geometry. It flagged words that pull toward narrow rooms ("tall arch", "tall Dormitory", "crowded and tall") and a Gate named in B's view. All were fixed before drawing. Round-1 prompts are kept in `prompts/round-1/`.

4 of 4 calls fine, 130 to 141 s each, 1672 × 941 opaque RGB. [A](samples/round-2/A.jpg) · [B](samples/round-2/B.jpg) · [C](samples/round-2/C.jpg) · [D](samples/round-2/D.jpg)

A Haiku read measured one typical single bay per picture against 100 px grid overlays, by eye (about ±15%; 16:9 is 1.78):

| | Round 1 W÷H | Round 2 W÷H | Bays × storeys seen (round 2) |
|---|---|---|---|
| A | 1.9 | 2.5 | 3 × 3 |
| B | 1.7 | 1.6 | 3 × 3 |
| C | 2.6 | 2.7 | 6 to 7 × 10 (5 asked across, 11 storeys asked) |
| D | 1.2 | 1.7 | 4 × 2 (5 asked) |

Round-2 lettering, read at 1:1: all correct, with no text in the scene. The level tags are written "Lv.17" in some pictures and "Lv. 17" in others. The Gate with its road is in A, C and D.

## Verdict

Open: the designer judges the look. What the reads settle: a lean prompt, checked twice by a zero-context reader, described as a finished game screenshot with every word quoted, gets a faithful interface and layout on the first draw.

## Next

The designer's read of Round 1; the next round goes on a new tab of the same page.
