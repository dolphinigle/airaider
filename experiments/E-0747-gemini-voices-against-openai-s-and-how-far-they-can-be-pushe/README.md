---
id: E-0747
title: Gemini voices against OpenAI's, and how far they can be pushed
date: 2026-12-29
status: running
type: lab
question: Does Gemini 3.8 Flash TTS act our lines better than OpenAI's clips, and how far can it be pushed?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-29, verbatim: "since its cheap, lets try this: first we figure out if the quality is better or worse first and how far we can push it. Then, if its good, since its cheap we can expand the things we make it says i think. add to more situations. but yea test first."; then "go ahead and pilot some. it has about 20$"; then "pls first research how to make it do what we want."

## Setup

- `gem.py`: the calls (a voice from a description, a line with a `style`); the key is `GEMINI_API_KEY` in `.env`. `pilot.py`: the first plan, stopped before any clip for the research; it is rewritten from the findings.
- Seven voices made (about $0.07). "crybaby woman" was refused by the safety filter: "Generated voice prompt was flagged by safety policies."
- The pilot: about 20 voices and 260 clips, about $0.30. Nine personalities with the twelve clips, six of them beside OpenAI's; one line in ten feelings; whole sentences; sounds by tag; what failed on OpenAI (fast speech, age, accents, screams).
