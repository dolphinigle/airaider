---
id: E-0553
title: The event list from scratch: 4,000 events dealt by place, tone, cast and cause
date: 2026-12-17
status: running
type: lab
question: Do 4,000 events stay varied when each one's place, tone, people, kind of moment and trigger are dealt before anyone writes it?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "just draft the list of alle vents from scratch again, and make them vary by tone, location, everything that was already varied" (D-1103 point 1651), after "WAY TOO MANY have samey vibes, either locations, expressions, etc." (point 1645). The first list (E-0516) left place and tone to its writers: 80% of its pictures stood at the fort and 90% showed exactly two people. If the checker or a reader still finds sameness in the pilot, the deal changes before the rest is written.

## Setup

1. `places.jsonl`: 260 places with their own look, from the 50 buildings' stages and the 360 quest locations (an Opus writer).
2. `deal.py`: 4,000 frames (`deals.jsonl`), seeded; `names.json` is the game's own names (E-0516 `names.mts`).
3. `BRIEF.md`: the writers' brief; Opus writers, two at a time. A pilot first, shown to the designer, then the rest.
4. `check.py`: the variety checker. Text only: no pictures are drawn (D-1103 point 1650).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
