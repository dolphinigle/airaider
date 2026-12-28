---
id: E-0713
title: "Dragging a unit for v6: a playable mock of the person in hand"
date: 2026-12-28
status: done
type: lab
question: What do you hold when you drag a unit in v6, and how do the places say yes, best or no?
verdict: "Accepted (point 3286): the person themselves hangs from the pointer; their mood, the room's colour and a short note say yes, best or no; they land, cheer and answer"
decisions: [D-1103]
commit:
---

## Question

The designer (2026-12-28): "concept art dragging a unit. corner notes doesnt need one i think."

Settled before: picking somebody up on the fort switches it to the Jobs layer (point 921); green where they help with what they add, gold the best, the rest dark; two workers swap when both can (point 2853; the Jobs layer accepted, point 2861). Not settled: what is in the hand, how a refusal looks, what happens when it is let go.

## Setup

`mock/play/drag.js` and `drag.css` on top of E-0687's accepted Jobs mock (its code is read and patched by `mock/pack.py`, its pictures come out of its page's packs); the people are v5's sprite sheets, their answers the "Given a job" lines of archetypes.md. Nothing is drawn. `nice python3 mock/pack.py [code]` -> `raw/page` (from the disk) and `raw/out` (the artifact); `node look.mjs [url]` takes the nine tabs and plays every way to drag.

## Result

**Round 1.** *All Claude's, to be judged:*

- **The person themselves is in the hand,** not a card: they hang from the pointer by the scruff and swing. The place under the middle of their body counts.
- **A note beside them:** what they add; whose place they take and where that one goes (swap or no job); in red why a place refuses them (the skill struck out, "Mercs only", "No jobs here").
- **Their mood says it too:** cheering over the best place, angry over one that refuses. Frames of the sheet; no new pictures.
- **Let go over a good place:** they land in the room, cheer, "+22" and answer in a bubble; the fort goes back to its plain rooms if it came from there. Let go anywhere else: they fly back.
- **A free place goes before pushing somebody out;** on a worker only a real swap counts.
- Away or healing: they shake their card and say so, and cannot be lifted.
- A press picks up as well, the next press puts down; Esc puts back.
- The same hand on the Jobs layer and the Jobs screen.

Page: https://claude.ai/artifact/EQ1r8Bji5pzbbfsJBkVULj (slug `6c7d6e66-6057-4207-bcde-41a410af3ed4`). `look.mjs` plays 14 ways to drag, all right on the page and on the packed version. Haiku's first look found tabs 3 and 5 without anybody in hand (a press on a tab let go of the one before) and the "+22" over the figure's head; both mended, `look.mjs` counts the held figure now.

**Accepted** (point 3286): "yeah something like that works. good job." The question how often they answer got no word, so every drop stays (*Claude's reading*). Notes for building it: concept-art.md "Dragging a unit".
