---
id: E-0553
title: "About 1,900 new events, each with four tellings dealt by place, tone, people and cause"
date: 2026-12-17
status: running
type: lab
question: Do about 1,900 new events, four tellings each, stay varied when each telling's place, tone, people, kind of moment and trigger are dealt before anyone writes it?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "just draft the list of alle vents from scratch again, and make them vary by tone, location, everything that was already varied" (D-1103 point 1651), after "WAY TOO MANY have samey vibes, either locations, expressions, etc." (point 1645). The first list (E-0516) left place and tone to its writers: 80% of its pictures stood at the fort and 90% showed exactly two people. If the checker or a reader still finds sameness in the pilot, the deal changes before the rest is written.

## The steps (the designer's, D-1103 points 1652, 1653)

1. [done] The old pictures stay as placeholders; the old 2,107 events stay.
2. [now] Draft the new events: `places.jsonl` (260, done), `python3 deal.py` (done), then the writers: the first 40 (`frames/p1`, `p2` to `out/`), the rest after the pilot's OK.
3. Pilot of about 20 with pictures and stories, as an artifact, until the designer's OK. Pictures: Codex only, nothing attached, E-0551's G wording (`prompts3.py`), E-0551's `draw.sh` as the form.
4. Four (picture concept, text) pairs an event: all men, all women, two mixed, as if four different events.
5. Variety checks (`check.py`; races even, orc women at half, point 1655), then a table with samples for the designer.
6. The pictures, Codex only.

**One of each (point 1656):** 280 more events (`deals-gifts.jsonl` by `deal_gifts.py`, `BRIEF-GIFTS.md`), one telling each, on top of the 1,893; six are in the pilot (`frames/p3`).

**Not done yet:** in the engine, a star's one-of-each events sharing 10% of its good weeks, and row 20 fixing the race and gender or the relic subtype; also the "last week's quest went to a place of kind X" trigger is not in the engine (D-1103 point 1643).

## Setup

1. `places.jsonl`: 260 places with their own look, from the 50 buildings' stages and the 360 quest locations (an Opus writer).
2. `deal.py`: 1,893 frames (`deals.jsonl`), four tellings each, seeded; `names.json` is the game's own names (E-0516 `names.mts`).
3. `BRIEF.md`: the writers' brief; Opus writers, two at a time. A pilot first, shown to the designer, then the rest.
4. `check.py`: the variety checker. Text only: no pictures are drawn (D-1103 point 1650).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
