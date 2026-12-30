---
id: E-0757
title: Everything in v6 that needs a sound effect: planned and not planned
date: 2026-12-30
status: done
type: research
question: "Which moments of v6 need a sound effect, and which of them have one planned?"
verdict: "881 moments: 218 have a planned sound, 256 only a general one, 343 nothing, 64 stay silent on purpose; the curios' own sounds are not in the count"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (point 3907): "first i want you to scour everythign that requires sound effects, then create an artifact with the full list, including what was planned and what was not". Sounds are settled before the code.

## Setup

- Four Opus readers with [BRIEF.md](BRIEF.md): concept-art.md in two halves; the 24 module pages, rules, goals and wishes; particles.md, the land, the decorations, rooms and fights. Each wrote one row a moment (`found/`).
- `merge.py` takes out what was told twice, joins like rows and puts them in the game's order: `list.json`. `words.txt`: clearer words. A fifth reader held the merged list against the four ([check.md](check.md)): 19 lost or half lost, 20 wrong marks, 19 doubles; mended.
- `clips.py` makes small mp3s of the sounds we have; `page.py` builds the page.

Page: **https://claude.ai/artifact/NPi2mm6FmUbRP1L5c5mNq5** (slug `ad3b8f8e-ce61-4aa3-a208-45016a63c358`).

## Result

- **1,447 rows found, 881 moments left:** 218 planned, 256 where only a general click or another moment's sound plays, 343 with nothing, 64 silent on purpose. *The marks and the words for what one would hear are Claude's.*
- **Emptiest:** the fort alive (crowds, animals, seasons, night), the decorations (none of the 157), the paper's stories, the week's report, how a quest ends, the enemies' powers.
- **For the code** (`gaps.json`): sounds hang on what happens, not on buttons; a room needs several running sounds (one is allowed today, and 113 of 489 room pictures lose something); backgrounds change with season and hour; some sounds follow a movement while it runs.
- Eight sounds of people at rest and four running work sounds were planned but have no usable file.
- Not in it: each curio's own sounds (FT-180), voices ([voices.md](../../docs/design/voices.md)), music.

## Sorted again (point 3910)

The designer: interface and content apart. The page has three tabs: **Content** (ten kinds, how many of each, what Haiku says), **Interface** (one small set, all of it exists) and the full list with a switch: 267 rows are content, 614 interface. The rule: [sound.md](../../docs/design/sound.md). `gaps.json` now holds the first two tabs. The earlier advice that each menu could have its own opening sound is withdrawn. Fourteen enemies borrow another's background, not thirteen as first said.

## Verdict

About two thirds of what a player would expect to hear had no sound of its own. The designer picks from the list next.
