---
id: E-0739
title: The open rooms of the fort in other seasons
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the accepted open rooms be painted again in other seasons without anything else changing?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

v6-todo B26, D-1103 points 3755, 3756, 3760: rooms open to the sky need a picture for winter, some for spring and autumn too. The accepted picture must stay itself.

## Setup

1. `rows.txt`: room, season, what is different, in plain words from what the accepted picture shows. `python3 make.py` makes the prompts.
2. `bash draw.sh <room>-<season> ...`: Codex, no money, four at once, 60 to 100 s each. Attached: the usual picture, outdoors still magenta (E-0691 `raw/final`).
3. `python3 cut.py [ids]`: how far the picture moved, the outdoors cut away (E-0651 `open.py`), pink specks between twigs taken off (spring and winter), and a look over the Plains of that season.
4. `python3 page.py OUT`, `node look.mjs OUT SHOTS`. Haiku looks.

## Result

Pilot: Orchard Farm (tier 2) and Captive Yard 2 in four seasons, Watchtower 3 and Port 2 in winter. Page: https://claude.ai/artifact/Y5MT2Qh72QcqbSZLsvVYJm.

- **Everything stays in place:** 0 or 1 pixel moved in all eight, at 1774 x 887.
- **What the row does not name stays summer:** full fruit crates in spring, white flowers in the pots under the snow. Four pictures drawn again with these named. For every row: look for stored fruit, pots and flowers in the usual picture first.
- **Blossom and twigs leave shaded pink specks** in the small gaps, and loose grey flecks in the sky. `cut.py` has its own cut for spring and winter: the share of magenta in a pixel is how see-through it is, and flecks that hang loose go. Measured after it: no pinkish pixel in the branches, one connected piece. Autumn keeps the usual cut, since the grapes are purple.

## Verdict

Waits for the designer's look.

## Next

On their word: the full table of the 85 pictures (place-art.md, "Seasons"), read and shown, then the other 77.
