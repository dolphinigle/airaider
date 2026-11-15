---
id: E-0291
title: voice lines: OpenAI speech options, prices, one-call-per-merc test
date: 2026-11-16
status: done
type: research
question: Which OpenAI speech route can voice each merc's repeatable lines (job, quest, gift barks) in one call per merc that we cut ourselves, and what does it cost per merc and for the whole set?
verdict: "Yes: gpt-realtime-2.1-mini reads a merc's six barks in one call word for word (18 of 18) for about $0.0055, cut by whisper-1 word timings ($0.0014); gpt-4o-mini-tts is cheaper but shuts down 2027-01-06; gpt-audio-1.5 skips lines"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-11-16, verbatim): "chatgpt has a voice generation ai right? pls figure out what options and prices are there if we want to voice the repeatable dialogues (eg the \"assigned to quest\" or \"assigned to work\" dialgoues)", then "ideally they should be generated all together then cut by us -- so that the sound is consistent. but yea price first".

The lines: each merc's six barks (D-0625, D-0626: two each for a job, a quest, a relic; `src/engine/quest/dialogue.ts` `barkOf`), plus the 36 stock lines (4 voices x 3 events x 3). Read OpenAI's own pricing, TTS, models, deprecations and custom-voice pages, then voice three sample mercs, all of a merc's lines in ONE request per route, cut the clip on silence, and price it from the returned usage. What would change our minds: a route that paraphrases or skips lines in a joint read, cuts that don't split cleanly, or per-merc costs well above a cent.

## Setup

- Sources (OpenAI's own docs, read 2026-11-16 by a web-fetch agent): developers.openai.com/api/docs/pricing, /guides/text-to-speech, /deprecations, /models, /guides/custom-voices.
- `mercs.json`: three sample mercs, the stock barks of `dialogue.ts` (brash orc man / voice ash, warm elf woman / marin, timid catkin woman / shimmer), two lines each for job, quest, gift, and a one-line voice direction.
- `voice.mjs [tts|audio|rt|all] [ids]`: one request per merc per route, the six lines joined by blank lines, the direction plus "Leave a clear one-second silence between lines." Routes: `tts` gpt-4o-mini-tts on /v1/audio/speech (instructions, pcm, sse for usage); `audio` gpt-audio-1.5 on chat completions (system: read exactly, word for word); `rt` gpt-realtime-2.1-mini on the Realtime websocket (same system text). Usage from the response, priced from the pricing page; `cost.json`.
- `cut.py`: cutting on silence (the N-1 longest gaps). `align.mjs`: whisper-1 word timestamps, the script's words matched in order, each cut halfway between one line's last word and the next's first. `ear2.mjs`: a second transcription (gpt-4o-transcribe) for the disputed clips.
- Listening page: https://claude.ai/artifact/PWfteAra7oVyiwdYPKB6Xo (cut lines for rt and tts, whole takes for all three; loudnorm -16 LUFS after cutting).

## Result

**Options (OpenAI docs, 2026-11-16):** tts-1 $15 / 1M chars, tts-1-hd $30 / 1M chars, gpt-4o-mini-tts $0.60 text in + $12 / 1M audio tokens out: all three deprecated, shutdown 2027-01-06, replacement gpt-realtime-2.1-mini (not on /v1/audio/speech: a Realtime workflow). gpt-realtime-2.1-mini $20 / 1M audio out ($0.60 text in, $2.40 text out); gpt-audio-1.5 and gpt-realtime-2.1 $64 / 1M audio out. No Batch API for speech. 13 voices (alloy, ash, ballad, coral, echo, fable, nova, onyx, sage, shimmer, verse, marin, cedar), English-optimized; instructions steer tone. Prompt-made custom voices only in GPT-Live; cloning from a recording is sales-gated (eligible customers, 20 a org). The usage policy requires telling players the voice is AI-generated.

**Measured (one request per merc, six lines, about 12 s of speech; audio ≈ 20 tokens a second):**

| Route | Per merc | Lines read exactly |
|---|---|---|
| gpt-realtime-2.1-mini | $0.0049-0.0061 (mean $0.0055; reasoning text tokens are about 1/8 of it) | 18 / 18 |
| gpt-4o-mini-tts | $0.0028-0.0043 (mean $0.0036) | 18 / 18 |
| gpt-audio-1.5 | $0.0176-0.0275 (mean $0.0210) | 16 / 18: dropped the first line in 2 of 3 takes |

Cut step whisper-1 ≈ $0.0014 a merc. Per 100 mercs with the cut: realtime mini ≈ $0.69, mini-tts ≈ $0.50, gpt-audio-1.5 ≈ $2.24. The offline stock set (4 tones x 9 lines, each tone in all 13 voices = 52 calls) ≈ $0.36. Spent on the test: $0.126.

**Cutting:** silence alone fails: the voices pause inside a line ("Fine. ... I'll get started.") as long as between lines, so the longest-gap split put cuts mid-line on most clips (`cut.json`). Word timings found and cut all 36 lines on the two good routes.

**Direction:** "soft, ... quiet but clear" for the shy catkin made Realtime whisper half her lines almost inaudibly (the loudness trace near zero where they belong) while its own transcript listed every line; the transcriber heard 3 of 6. "always at a normal, even speaking volume, never whispering" fixed it (6 of 6). A route's own transcript is no proof the audio holds the line.


**Follow-up, 2026-11-16 (the designer picked option A of D-0761: a pre-made set per archetype and gender):**
- Voice sampler (`voices.json`): gpt-realtime-2.1-mini takes 10 voices; fable, nova and onyx are rejected ("Supported values are: 'alloy', 'ash', 'ballad', 'coral', 'echo', 'sage', 'shimmer', 'verse', 'marin', and 'cedar'"). Median pitch of the plain samples: ash 113 Hz, echo 116, cedar 140, alloy 144, verse 150, shimmer 153, marin 189, coral 197, ballad 209, sage 222 (autocorrelation, octave errors possible; which voice reads as a man or a woman is for the designer's ear).
- Set test (`sets-test.json`: tsundere woman / coral, gentle giant man / ash, ojou-sama woman / sage): six lines plus five wordless sounds in one take, 21 to 28 s, $0.0094 to $0.0119. All 18 lines read verbatim; one take opened with a spoken preamble ("Alright, let me step into her boots..."). The word matcher now lets a line's first word sit up to 40 words ahead (it had found 0 of 11 after the preamble); the sounds, which the transcriber spells unreliably ("Ohohoho!" heard as "Ha ha ha ha"), are cut from the tail after the last line at the (sounds - 1) longest quiet runs. Result: 33 of 33 clips, sounds 0.3 to 1.7 s.
- One take against one call per clip (`sets-one.json`, the same tsundere set): 11 calls cost $0.0187 against $0.0104 + $0.0024 cut for the one take; 1,237 reasoning tokens against 149; 2 of 11 single clips opened with chatter ("Sure, let me go ahead and read that out loud...") and one sound came doubled. One take cut by us is cheaper and cleaner.
- One voice, many characters (`combos.json`, `combos-measure.json`; the designer: "try to make one character voice several different combination of (race, gender, archetype) and see if you can instruct it so it sounds different"): the same four items (three lines and a laugh), only the direction changed; ash as six men and one woman, coral as six women and one man, verse as a man and a woman; 16 takes, $0.0041 to $0.0070 each. Median pitch: ash's men 97 to 135 Hz (the genki catkin highest; gentle giant, tsundere and laid-back wolf all about 100), ash's woman 123 Hz; coral's women 214 to 253 Hz (ice queen lowest, orc bruiser highest), coral's gruff man 176 Hz; verse man 140, woman 148. All lines verbatim; three laughs drifted (an extra "Haa!", a "chfftt", and one take described its laugh in words). Direction moves pace, energy and some pitch inside a voice, never across gender: the base voice sets the gender. Whether the same-voice characters sound distinct enough is the designer's ear (page section "One voice, many characters").
- Round 2 of one voice, many characters (`combos2.json`, `combos2-measure.json`). The designer on round 1, verbatim: "not great. i think your voice direction needs to be clearer, because the ones with clear ones (Like ice queen) is great, but the genki one isnt. Probably have to be specific, eg for genki, say something like Sound EXCITED, scream the xxx part, or something? can you try again? and you probably want to vary the dialogues too". Now every character has its own four items and every item its own acting cue in the instructions ("EXCITED, shout 'Yes!' at full energy"; "stuttering the 'I-it', voice cracking upward, too loud"). Median pitch (round 1 → 2): ash genki 135 → 185 Hz (range 72 → 176), tsundere 100 → 136 (range 53 → 108), blood knight 111 → 95, gentle giant 97 → 104, aloof prince 108 → 106, laid-back 99 → 109; coral genki 244 → 324 (range 132 → 208), ice queen 214 → 190, shy 233 → 211, onee-san 233 → 208, ojou 235 → 203, bruiser 253 → 247. ash's men now span 95 to 185 Hz (was 97 to 135), coral's women 190 to 324 (was 214 to 253). Slips: the genki woman dropped "Okay okay!"; the blood knight opened with a preamble (the cut drops it). Per-item cues are the method for the full set (E-0293 writer brief, added section).
- Voice quality grid (`timbre.json`, `timbre-measure.py`, `timbre-measure.json`). The designer, verbatim: "need to make the voice more varied. e.g. can try instructions like \"huskier\" etc? what kind of these stuffs you can try on each?" and "its like how IRL a voice actor can voice several characters and they sound different." 10 voices x 14 instructions (neutral, husky, raspy, breathy at full volume, smoky, nasal, vocal fry, booming, reedy, bright, purring, posh British, Scottish, Southern drawl), one two-line take each, $0.36. Measured per take against the same voice's neutral: median pitch, brightness (spectral centroid) and noisiness (spectral flatness). The words move voices, unevenly: husky took ash 137 → 83 Hz with noisiness x2.0 (but alloy's x0.4); smoky took cedar 142 → 98 Hz (x2.4); posh lifted alloy 145 → 211 Hz; nasal doubled coral's and echo's noisiness. 8 of 140 takes not verbatim: 4 strong qualities (husky, fry, reedy) dropped the first line, 2 read a stage note aloud ("pause", "[one-second silence]"), 1 opened with a preamble, 1 stretched "fi-ine". Which quality suits which voice is the designer's ear (page section "Voice qualities").
- The designer on the grid, verbatim: "ok doesnt really work, except raspy for men, and few others. ok lets go back to our original plan then. i think dialgoeu should do the heavy lifting. you should try to voice actor direct it as much as psosible, be as explicit as possible ... also this is the mini version right, therse another version? can you do a small test with that to see what voices it accept and whether it varies more?"
- Full model (`RT_MODEL=gpt-realtime-2.1`, `combos2-full.json`, `combos2-full-measure.json`): it takes the same 10 voices (fable, nova, onyx rejected). The 12 round-2 characters, same lines and cues: ash's men 98 to 218 Hz (mini 95 to 185), coral's women 166 to 358 Hz (mini 190 to 324); the pitch range inside a take about doubled on the calmer characters (aloof prince 55 → 102 Hz, laid-back 45 → 109); 12 of 12 verbatim (mini 10 of 12). $0.016 to $0.023 a take (about 3.5x mini; its text rates were not on the page read, gpt-audio-1.5's assumed: audio is most of the bill). 251 sets: about $9, $11 with redos.
- Quality words on the full model (the designer: "try raspy etc on high. dont need the full grid, just a try on a male and female voices."; `timbre-full.json`, `timbre-full-measure.json`): ash and coral x 14, $0.26, 28 of 28 verbatim. coral: husky 211 → 160 Hz and much darker (centroid -283 Hz), smoky 173 (-210), reedy 161, Scottish 180; ash barely moves (raspy 98 → 84 Hz; nasal, booming, Scottish about 120). Noisiness changes less than on mini.
- Spent in all: $1.19.

## Verdict

Voicing barks is cheap enough to ignore (under a cent a merc), and one call per merc cut by us works when the cut uses word timings and the direction fixes the volume. Use gpt-realtime-2.1-mini (current, verbatim in this test); gpt-4o-mini-tts only for files made before 2027-01-06. Voice quality is the designer's ear: not judged here. No decision yet: whether to voice at all is the designer's.

## Next

If the designer likes the voices: a voice-per-merc rule (which of the 13 voices by race, gender and tone, plus the direction line), the offline stock set (52 calls), and the online path (voice a merc's own lines on hire through the proxy). Other vendors (ElevenLabs and the like) not compared yet.
