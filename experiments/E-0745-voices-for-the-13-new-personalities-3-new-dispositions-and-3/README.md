---
id: E-0745
title: Voices for the 13 new personalities, 3 new dispositions and 3 missing genders
date: 2026-12-29
status: running
type: lab
question: Can the 36 voice sets v6 still lacks be written and recorded the E-0365 way, and at what price?
verdict:
decisions: []
commit:
---

## Question

v6-todo B18. The designer, 2026-12-29, verbatim: "in the background, use do the voices and give me $ estimate for generating them first." So: the lines are written now, nothing is recorded before the designer's word on the price.

## Setup

- **36 sets, 432 clips,** counted from `tools/pools/archetypes.json` against E-0365's four files: the 12 new personalities for both genders, the bimbo (a woman), nice girl, ice king, cool girl, Oathbound, Repentant and Seasoned for both genders, and the **berserker** for both, which never had a set (no clip in the assets either).
- Written by one Opus writer to E-0365's and E-0494's `writer-brief.md` and `docs/design/archetypes.md`; `check.py` checks them.
- **Price:** the full model, one call a clip, as before: $0.0299 a set (2026-11-17), $0.0286 (2026-12-06), $0.0311 (2026-12-11), from E-0365 `cost.json`. 36 sets: about $1.10, at most $1.50 with retakes. The rates in `run.mjs` were the ones of November.

## Result so far

- All 36 sets are written, `check.py` has no notes. Not recorded, not yet read by the designer. Least sure (the writer): berserker (may be refused), crybaby ("Waaah!" read as a word), hothead (volume), empty one (near the kuudere), chatterbox.
- **Which model (asked by the designer, 2026-12-29: "for the v6 we kinda want to use the best like how we use best on images"; "is it included in codex?").** Codex: no speech files found in OpenAI's pages. Artificial Analysis provider-voice ranking, read that day: Qwen-Audio-3.1-TTS-Plus 1365, Voxtral 3.1 1348, Fish S3 Pro 1345, Eleven v4 Turbo 1344, Eleven v4 1343, Gemini 3.8 Flash TTS 12th 1288, Inworld TTS-2 14th 1280, GPT-Realtime-2 69th 1074 (2.1 not listed). ElevenLabs and Gemini design a voice from a description; our sets share six OpenAI voices. *Claude's proposal:* hold the recording, a trial of three personalities on Eleven v4 and Gemini beside OpenAI's clips, then every v6 voice (about 380 sets) with the winner. Needs two keys from the designer.

## Next

The designer's answer on the trial, or on the price; then `run.mjs`, the check, the port to the assets, the listening page.
