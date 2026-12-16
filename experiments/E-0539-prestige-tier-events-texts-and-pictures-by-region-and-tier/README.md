---
id: E-0539
title: prestige tier events: texts and pictures by region and tier
date: 2026-12-16
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do two written events a region a Prestige tier (2-20), each fitting its tier's prize, make every tier-up its own moment?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "there should be an event for each prestige upgrade. to keep them varied, vary them by the region ... Have like 2-3 random options per region per prestige tier up to and including prestige 20" (D-1103 point 1604), then "can you do the event thing fast" (point 1606).

## Setup

- **Texts:** `texts-a.txt`, `-b`, `-c`: a region heading, then `tier|title|line`, written by Claude in one go (samples.md's plain voice). Two a region a tier: 342. Since point 1611 each story shows how well known we are at its tier (the fame names; the scale is in D-1103 point 1611) and names its gift, over the scene its picture was drawn from. The stories say "we" or "our company", never the tier's name (an adjective since point 1608).
- **Each fits its tier's prize:** tier 2 a healing potion; 3 and 5 a recruit; 4, 6, 11, 16, 19 a relic Unknown; 7, 9, 12, 14, 17, 20 a relic too, in a chest (point 1607: they were lootboxes; the texts name the relic since point 1611); 8, 10, 13, 15, 18 a captive Unknown. A captive prize pays a recruit while no Prison stands, so those texts fit both; the person's race, and mostly the gender, stays unsaid, and a relic's type too (both are Unknowns). `test/must-events.test.ts` fails when a prize's kind moves.
- **Build:** `python3 build.py` (18-45 words, no digits, no title twice, two a cell) writes `v5/src/engine/data/tier-events.json`.
- **The page:** `page.mts` + `page.html` -> `docs/design/prestige-ladder.artifact.html`, https://claude.ai/artifact/B6kPRT6k6rLGPeX2Roezpg.
- **Pictures:** `scenes.mts` (a Sonnet call a region writes one 50-90 word scene an event), `prompts.py` (E-0516's prompt form), `batch.py` (the OpenAI Batch API, medium, 1536x1024, the style reference attached) -> `<id>-t1.webp`.

## Result

342 texts in the game. Pictures: 342 of 342 drawn on the Batch API, none refused, $3.01 (with tier 5's 18 redrawn, point 1607); in the assets repo's `events/`. Not looked at one by one (the designer's rule for event pictures).

## Verdict

Waiting on the designer's read.

## Next

The designer's word on the tone, the names and the regions; then the pictures' state here.
