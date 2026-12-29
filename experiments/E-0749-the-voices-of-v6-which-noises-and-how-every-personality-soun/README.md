---
id: E-0749
title: The voices of v6: which noises, and how every personality sounds
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Which noises does every personality get, where and how often do they play, and how does each of them sound?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-29 (D-1103 point 3824): "pls propose in that artifact ALL the noises you want to make for each archetype/disposition, the new ones and existing, and where they are used and how oftne"; "we should start by TABLING the voices. including what their sound should look like -- and that this should be recorded in the core archetype/dispostiion table".

## Setup

- `noises.py`: 19 kinds of noise, 36 clips a set (today 9 kinds, 12 clips), with where, how often and the tsundere as an example. "Where" and "how often" of the existing ones are read from v5 (`v5/src/web/voice.ts`, `screens/Run.tsx`, `quest/beats.ts`) and [sound.md](../../docs/design/sound.md); of the new ones they are *Claude's* proposal.
- `voices.txt`: how each of the 199 personalities and dispositions sounds, him and her, 383 voices, written by one writer side by side from their entries in [archetypes.md](../../docs/design/archetypes.md). `python3 voices.py` checks (every name, the genders, no two the same); `python3 voices.py write` puts them into that document and `tools/pools/archetypes.json`.
- `python3 page.py`: the page, with the clips of [E-0748](../E-0748-one-character-by-voice-directions-how-much-to-tell-gemini-an/README.md) after the tables. https://claude.ai/artifact/FcBcK6gW4qDBqBZcP5Ddnz (slug `764982d8-44c0-4651-bff7-a79801268a1b`; send only `index.html`).

## Result

Waits for the designer. Then: one character recorded in full, heard, and only after that the lines of the others.
