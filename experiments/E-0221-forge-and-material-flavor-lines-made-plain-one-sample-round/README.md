---
id: E-0221
title: Forge and material flavor lines made plain: one sample round
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: With "a little wry" gone and a twelve-word cap, do forge and material flavor lines come out plain?
verdict: Yes. 16 of 16 lines plain, no jokes; 10 to 14 words.               # one line, filled in when done: the answer
decisions: [D-0636]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer rejected the wry flavor lines ("forge material flavor do fix. wtf if that"). Does removing the tone word and giving a word count leave plain lines? A joke, a metaphor about a person, or a line built to be quoted in the round would mean the instruction needs more.

## Setup

`lab.mts` in this folder: the game's own forge and material prompts from the sample builder on seeds 1 to 8 (16 calls), Sonnet as the game-AI stand-in, single-shot, the engine's own check. `LINE` = "line: one plain sentence, under twelve words, on how it looks or feels." Prompts as sent: `samples/prompts-round1.txt`; replies: `samples/round1.md`.

## Result

16 of 16 pass the engine's check. No joke, no comparison to a person. Lines run 10 to 14 words (5 of 16 go one or two over the asked twelve; before, 17 to 27). Samples: "Red silk cords wrap its stone head, warm to the touch." / "Dark, slick leather that stays warm and smells of smoke." / "Carved bone head with a glowing edge, set on a fluted handle." One mild simile stays: "glows like banked coals".

The sample builder gives the same Material on every seed (fire, Rustic, oily hides), so the eight material lines read alike; that is the test input, not the prompt.

## Verdict

Removing the tone word and giving a word count is enough; the lines are plain descriptions. D-0636 records the ruling.
