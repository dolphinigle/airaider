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
2. [done] The frames: `places.jsonl` (260), `deal.py` (1,893), `deal_gifts.py` (280), `deal_factions.py` (225).
3. [done 2026-12-17, point 1675] The pilot: 36 pictures with stories, claude.ai/artifact/X8BeTLCxn7dNhqPNHFLSQ2 (`page.py`). What it taught: `BRIEF.md` rules 6-10 (points 1658, 1663, 1666, 1668, 1674), `docs/design/scene-art.md`.
4. [next] The one writing phase (point 1660): four (picture concept, text) pairs an event, as if four different events. Before the writers start:
   - deal the 130 thrall events' tones again (sources `thrall`, `merc and thrall`): about four in five menacing, fierce, tense, eerie, cool or strange (point 1666);
   - a telling with nobody in it must not be dealt "close on the faces", "waist up", "over one figure's shoulder" or "in profile" (`deals.jsonl` and `deal.py`);
   - then write the 1,853 events not in `out/`, the 274 gifts not in `out/p3.jsonl`, the 225 faction stories (`BRIEF-FACTIONS.md`, to `v5/src/engine/data/faction-events.json`); rewrite `out/p1`, `p2` by the new rules (their old scenes are still, a few stories sad); give the thrall pilots of `out-thralls/` their place in the list (T01-T08 are new events with one telling each; the N ones lack three tellings).
   - Opus writers, about 30 events each, each batch through `check.py` and read by the lead before the next ones start.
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
