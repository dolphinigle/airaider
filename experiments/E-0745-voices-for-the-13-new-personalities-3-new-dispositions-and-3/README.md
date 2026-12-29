---
id: E-0745
title: Voices for the 13 new personalities, 3 new dispositions and 3 missing genders
date: 2026-12-29
status: abandoned
type: lab
question: Can the 36 voice sets v6 still lacks be written and recorded the E-0365 way, and at what price?
verdict: "36 sets written the OpenAI way, never recorded: Gemini replaced it and every set is written from scratch (point 3837)"
decisions: [D-1103]
commit:
---

## Question

v6-todo B18. The designer, 2026-12-29, verbatim: "in the background, use do the voices and give me $ estimate for generating them first." So: the lines are written now, nothing is recorded before the designer's word on the price.

## Setup

- **36 sets, 432 clips,** counted from `tools/pools/archetypes.json` against E-0365's four files: the 12 new personalities for both genders, the bimbo (a woman), nice girl, ice king, cool girl, Oathbound, Repentant and Seasoned for both genders, and the **berserker** for both, which never had a set (no clip in the assets either).
- Written by one Opus writer to E-0365's and E-0494's `writer-brief.md` and `docs/design/archetypes.md`; `check.py` checks them.
- **Price, corrected 2026-12-29:** `run.mjs` assumed $2.50 text in and $10 text out; OpenAI's page says $4 and $24 (audio out $64, right). On the real token counts of the 345 recorded sets (a set: 1,542 text in, 685 text out, 298 audio out) a set costs **$0.042**, not $0.030, so 36 sets are about $1.50 and all 381 about $16; what was logged as $10.28 for the 345 was about $14.40.
- **Gemini 3.8 Flash TTS:** $0.50 text in, $9 audio out (25 tokens a second; OpenAI has 20), both double on 2027-01-01. The same 381 sets: about $1.60 now, $3.20 after; Batch is half. The designer, 2026-12-29: "its discounted until 31 december so i think we want to do it fast now". Designs a voice from a description (200 kept a project), takes a `style` a line, and has tags for sounds (`<grunt>`, `<gasp>`, `<sob>`, `<laugh>`, `<growl>`). The API: POST `v1beta/interactions`, voices at `v1beta/voices`.

## Result so far

- All 36 sets are written, `check.py` has no notes. Not recorded, not yet read by the designer. Least sure (the writer): berserker (may be refused), crybaby ("Waaah!" read as a word), hothead (volume), empty one (near the kuudere), chatterbox.
- **Which model (asked by the designer, 2026-12-29: "for the v6 we kinda want to use the best like how we use best on images"; "is it included in codex?").** Codex: no speech files found in OpenAI's pages. Artificial Analysis provider-voice ranking, read that day: Qwen-Audio-3.1-TTS-Plus 1365, Voxtral 3.1 1348, Fish S3 Pro 1345, Eleven v4 Turbo 1344, Eleven v4 1343, Gemini 3.8 Flash TTS 12th 1288, Inworld TTS-2 14th 1280, GPT-Realtime-2 69th 1074 (2.1 not listed). ElevenLabs and Gemini design a voice from a description; our sets share six OpenAI voices. *Claude's proposal:* hold the recording, a trial of three personalities on Eleven v4 and Gemini beside OpenAI's clips, then every v6 voice (about 380 sets) with the winner. Needs two keys from the designer.

## Next

The designer's answer on the trial, or on the price; then `run.mjs`, the check, the port to the assets, the listening page.
