---
id: E-0632
title: Dragonkin men, scale colours in the agreed mix and each his own tail
date: 2026-12-23
status: done
type: lab
question: Can the dragonkin men move to the approved scale colours, each with his own tail, with the approved heads untouched?
verdict: 'Yes: 107 men change colour, each has his own tail, heads untouched; approved ("their tails are proper"); 89 finished men keep the old plain tail.'
decisions: [D-1103]
commit:
---

## Question

D-1103 point 2097: too many green, teal and purple men (43%), too few red, black and white; 299 of 305 prompts said "a thick dragon tail". The designer on the looks: "dragonkin is fine, tahts a bit specific", so nothing else in the lines changes.

## Setup

- `people.txt`: all 305 men, one a line. One Opus agent reads them side by side and writes `cast.json` {id: colour, new scales or none, tail, why}. Code only counts.
- `recast.py count|write|check|save`: Opus low writes the new colours and the tail into the table line and the splash line.
- E-0620 `write.py`: his own tail stands where "a thick dragon tail" stood.

## Result

- **Cast:** red 64, black 57, blue or teal 43, green 34, white 33, gold or bronze 30, grey or silver 18, purple or pink 12, orange or copper 9, brown 5; tails: spikes 92, blade 42, flame or crystal 34, smooth 33, eastern 32, fins 29, crocodile 23, spade 20; medium 213, thick 51, slim 41. 107 men change colour, 49 of them already drawn. No tail phrase twice, no colour or tail kind three times in one job.
- **Written:** 305 rows and 107 splash lines; heads, builds and clothes untouched; every prompt passes and names his own tail.
- Ten drawn first for the designer, next to their old pictures.
- **The designer:** "otherwise thyer good, their tails are proper unlike the girls"; the chanting monk came out with one horn ("horns in one long backward curve"), so the prompt now asks for two matching horns. 27 more finished pictures whose colour changed are drawn again; 89 finished ones whose colour stayed are kept, with the old plain thick tail.
