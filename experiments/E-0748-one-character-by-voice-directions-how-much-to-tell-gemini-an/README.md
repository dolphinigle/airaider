---
id: E-0748
title: One character by voice directions: how much to tell Gemini, and sounds without tags
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How should a line be directed so that Gemini acts it, and how does one get a sound without words?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-29 (D-1103 point 3810), verbatim: "next, try giving it voice directions. the i-its nothing and hte like are great btw. ok lets setup an experiment first, pls give me an artifact with epxeirments for just one character. things like <grunt> Ngh! its not good because they say it twice, the grunt, then the ngh. ok go ahead and experiment."

## Setup

One character, the tsundere woman of E-0747, Gemini 3.8, 88 clips; no tags in the lines.

- **Directions:** eight moods, each line with no direction, a few words, how it sounds, what is happening.
- **Sounds:** eight sounds, the same direction with a tag alone, a spelled noise, "Ah", a real word.
- **Her twelve clips** by direction only, nothing spelled out, two takes.

`trial.py` holds the texts; `batch.py send`, then `batch.py get` makes them through Google's Batch (the day's 100 single calls were used up); `page.py` builds the page and writes down what is heard.

## Result

Page, waits for the designer: https://claude.ai/artifact/FcBcK6gW4qDBqBZcP5Ddnz (slug `764982d8-44c0-4651-bff7-a79801268a1b`).

- **Batch works for this:** 88 of 88 clips in about five minutes, made voice and directions kept, $0.02 for the sound.
- What a second Gemini wrote down on hearing them (it is no judge of acting): three of the 24 directed lines gained a word, all under "how it sounds" ("Oh," twice, "I can't" in the laughing one); "how it sounds" brings the most laughs, sighs and stammers, "what is happening" fewer; a noise spelled out was heard as a word twice of eight ("God!" for "Ngh!", "Yeah" for "Haaah!"); sobs are often written down as laughter, on the pilot's crybaby too.

**Round 1, the designer (point 3819):** "direction definitely works. a few words looks best. how it sounds have the most expression"; a spelled noise with a direction is best; a change within a line is not played; stammers are spelled out. The rules: [voices.md](../../docs/design/voices.md), "How to ask".

**Round 2** (`round2.py`, 60 clips, Batch, about two minutes): these rules on the crybaby and the gentle giant, the twelve clips and eight new situations each; twelve noises of an orc, eight of a goblin. On the same page, waits for the designer. Two of the crybaby's noises came out very short (Shocked 0.1 s, Angry 0.3 s), one of the giant's long (Knocked out 7 s): the final run checks lengths and records such clips again.
