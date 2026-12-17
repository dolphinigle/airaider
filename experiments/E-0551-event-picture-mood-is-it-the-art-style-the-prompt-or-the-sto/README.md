---
id: E-0551
title: Event picture mood: is it the art style, the prompt or the story
date: 2026-12-17
status: done
type: lab
question: Why do the event pictures read as happy: the art style, the mood words in the prompt, or the stories?
verdict: The stories make the happy look, not the art style; today's prompt also brightens every scene, so new events take the dark mood and colour lines (B) in the same art style
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-17): "way too many are happy vibes ... for the new ones we want to make, we want dark fantasy vibes, cool, gritty ... i think i want to ban happy", then "is it an artstyle issue? can you xperiment first? / rmb use codex sub for images". The set's prompt asks for "vivid saturated colors", "an ordinary everyday moment" and a bright room's palette. If a dark story already reads dark with today's prompt (A), the stories are the fix; if only B or C does, the prompt's mood and colour lines are; if only D does, the art style is.

## Setup

`prompts.py` writes five scenes (two existing events' scenes verbatim, three new dark ones) in four versions: **A** today's prompt; **B** dark mood and palette lines, the same drawing style and style picture (its colours not copied); **C** B without the style picture; **D** a painted, gritty style. `draw.sh` draws one through the Codex subscription (E-0516's call). 20 pictures, one draw each; chimney-A and prison-A are the game's own. Plus 48 existing event pictures (seeded random). Claude Haiku names each picture's mood blind (shuffled, no arm or title).

## Result

Page: https://claude.ai/artifact/81eyBxXDuCGmS2tu2HeV6z. Ratings: `moods.json` (blind, `key.json`); samples in `samples/`.

**The existing 48:** happy 14, cosy 10, tense 10, calm 8, sexy 3, sad 2, cool 1, dark 0. 26 have someone smiling. Of the 14 bad events, 5 read cosy.

| Scene | A today | B dark lines | C no room picture | D painted |
|---|---|---|---|---|
| cart (new, dark) | tense | dark | tense | tense |
| duel (new, dark) | dark | dark | dark | dark |
| king (new, dark) | tense | dark | dark | dark |
| prison (existing) | cool | cool | tense | tense |
| chimney (existing) | calm | calm | calm | calm |
| mean brightness (HSV value) | 48% | 29% | 27% | 24% |

## Verdict

The story sets the mood: every dark story read tense or dark with today's prompt, and the ordinary one stayed calm in every version, the painted one too. The prompt comes second: the same scenes are far brighter with today's lines. The art style need not change. Proposed for the new events: dark stories with B's lines. Limits: five scenes, one draw each, one cheap reader a picture.

## Next

The designer picks A to D; then sample events in that look.
