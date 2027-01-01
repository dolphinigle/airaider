---
id: E-0788
title: "Combat Start: two swords cross over the stage as a fight begins, animated, with sound"
date: 2027-01-01
status: done
type: lab
question: How does a fight announce itself, in this game's own look, without holding the player up?
verdict: "Two drawn swords fly in and clash behind the red ribbon \"Combat Start!\", 1.3 seconds, with the game's own sword sounds"
decisions: [D-1103]
commit:
---

## Question

The designer, 1 January 2027 (D-1103 point 4336): "also at start at combat probably best to have a COMBAT START something. pls ask codex to cocnept art it and just do it.", "like a corssing sword ANIMATED or somethiing", "with sound effects".

## Setup

Codex subscription, one call each, both used as they came: `start` (an edit of `midquest-1-fight`, the ribbon of `midquest-11-quest-complete`; 1672 x 941) and `swords` (two swords level on one transparent sheet, 1536 x 1024). `draw.sh`, `prompts/`, `cut.py` cuts `cut/sword-red.webp` and `cut/sword-blue.webp` (1444 and 1446 wide, lossless). Haiku looked at both and at five moments of the preview.

## Result

- Concept: `docs/img/concept-art/screens/midquest-17-combat-start.jpg`. Haiku: the words exact, the X with its points up and a flash, the ribbon level, no face covered. Off: the orc still swings his axe (in the game everybody stands ready), one hilt a little beside its blade (the game uses the cut swords).
- **The preview that moves, with sound:** https://claude.ai/artifact/Jk2znhj7hMdwbWYgzCFjL9 (source `airaider-data/combat-start-page/`). Its numbers are the ones to build.

**How it goes** *(Claude's numbers)*, in seconds; the preview's stage is 1600 wide, so lengths x 1.2 for the game's 1920:

| From | To | What |
|---|---|---|
| 0 | .2 | the swords fly in from both edges, turning, with speed streaks; the stage keeps its light (point 4337: no darkening). Heard: `effect/sword-drawn` at .7 |
| .2 | .36 | they clash in an X (each 41 degrees up, 640 long, crossing at y 330 of 900): a short white glow, the drawn burst `quest-ui/clash` that grows from 260 to 640 wide and fades until .62, 46 sparks that fall; the stage shakes 13 points and the swords spring back a little. Heard: `effect/swords-clash` exactly at .2 |
| .26 | .44 | the drawn `quest-ui/ribbon`, 904 wide, unrolls from its middle, level: each half keeps its outer end and is uncovered towards the middle; the words land from 1.35 times their size |
| | 1.05 | all stands |
| 1.05 | 1.3 | the swords leave the way they came, the words go, the ribbon rolls up; the first blow may fall |

## Verdict

Goes into every fight: after the squad has come in and has spoken; with a boss after his entrance. A press skips it, and it runs at the speed the player has set.

## Next

Folder 3 builds it with the next quest film.
