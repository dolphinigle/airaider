---
id: E-0551
title: Event picture mood: is it the art style, the prompt or the story
date: 2026-12-17
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Why do the event pictures read as happy: the art style, the mood words in the prompt, or the stories?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-17): "way too many are happy vibes ... for the new ones we want to make, we want dark fantasy vibes, cool, gritty ... i think i want to ban happy", then "is it an artstyle issue? can you xperiment first? / rmb use codex sub for images". The set's prompt asks for "vivid saturated colors", "an ordinary everyday moment" and a bright room's palette. If a dark story already reads dark with today's prompt (A), the stories are the fix; if only B or C does, the prompt's mood and colour lines are; if only D does, the art style is.

## Setup

`prompts.py` writes five scenes (two existing events' scenes verbatim, three new dark ones) in four versions: **A** today's prompt; **B** dark mood and palette lines, the same drawing style and style picture (its colours not copied); **C** B without the style picture; **D** a painted, gritty style. `draw.sh` draws one through the Codex subscription (E-0516's call). 20 pictures, one draw each; chimney-A and prison-A are the game's own. Plus 48 existing event pictures (seeded random). Claude Haiku names each picture's mood blind (shuffled, no arm or title).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
