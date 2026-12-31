---
id: E-0780
title: The newspaper on the day a merc retires and on the day one comes back, a mock for v6
date: 2026-12-31
status: running
type: lab
question: How does the week's paper look on the day a merc retires and on the day one comes back?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 31 December 2026: "next lets mock how newspaper look on retirement / return day". Settled before: retiring is a special event with a title, the picture of the new home without the person and a big button "Read epilogue" (D-1103 points 4164, 4171, 4203); coming back shows the same place (4164).

## Setup

No drawing. `nice python3 mock/build.py [code]` -> `raw/play/`: the accepted paper (E-0764 `g-3`, `g-1`) with its middle emptied by its own bare paper, the homes (Farm final; bakery and cave are early pictures), the game's sprites, live text over it. `../E-0674-*/heavy.sh node mock/look.cjs` shoots and measures all eight cases.

## Result

**Waits for the designer:** https://claude.ai/artifact/LtXLrvtXwKvJeWt34wX5Kk (slug `a10f4418-4aed-4e38-a989-9331be89dabf`, version `1798734143-c88a`). *All Claude's proposals:*

- **It never takes the week's event slot and never waits in the queue:** it stands beside the event. 1★, 2★: where the engravings or adverts are; 3★, 4★: half each; 5★: first item under News, with the same button. No stars, no BREAKING.
- **Retires:** headline (the job), empty home, one line of facts, the first lines of the letter on letter paper with a stamp of their face, a friend's comment, "1 bed free", the black button "Read epilogue".
- **Comes back:** "Dagg Is Back!", the same home, the merc stepping out of the picture over its frame, their own line, "Low Morale, 16 weeks", the button "Give Dagg a job" (opens Jobs).
- **Two or three at once** stand in equal columns, each with its own button and without the friend; more than three: three are shown, the others named under them.

Checks: nothing cut off in the eight cases, no overflow on a phone; Haiku on six: no seam in the paper, clear 7 to 8, pretty 8.
