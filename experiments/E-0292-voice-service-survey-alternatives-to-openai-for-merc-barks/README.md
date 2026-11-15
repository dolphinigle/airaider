---
id: E-0292
title: voice service survey: alternatives to OpenAI for merc barks
date: 2026-11-16
status: done
type: research
question: Is any voice service or open model clearly better than OpenAI gpt-realtime-2.1-mini (E-0291) for voicing merc barks, offline and on demand, in a sold Steam game?
verdict: "Probably yes, untested: Gemini 3.8 Flash TTS, Inworld TTS-2 and ElevenLabs v4 rank about 200 to 270 leaderboard points above OpenAI's realtime voice and design a new voice from a text description (one voice per archetype and gender, not 10 shared), at a similar price; a small listening trial needs accounts the designer must create"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-11-16, verbatim), after E-0291: "ok gpt realtime 2.1 mini is great, lets do that. what voices are available?", then "i heard tiktok has a free api for this?", then "actually pls do a survey about what services alternatively might be good for our purpose", then "if gpt is best im ok with it, we can direct the voices to sound a certain way."

Three Opus researchers (briefs: `research/brief-common.md` plus each task): paid cloud APIs (`research/commercial.md`), open-weight models (`research/open-models.md`), games that shipped AI voices plus Steam, union and TikTok questions (`research/games.md`). What would change our minds: a service with clearly better character voices (anime-fit, voice design from a description) at a similar price and with clean commercial terms, or a free open model good enough for the offline set.

## Setup

Desk research only, 2026-11-16, three Opus researchers on the web (no paid call, no sign-up): `research/commercial.md` (paid APIs, 20 providers), `research/open-models.md` (open-weight models, about 30), `research/games.md` (13 games, Steam's rules, unions, TikTok). Every fact carries its URL in those files. Quality from the Artificial Analysis TTS leaderboard (blind listening Elo, read 2026-11-16); not our own listening.

## Result

**The leaderboard gap.** Artificial Analysis (provider voices): ElevenLabs v4 1340 (#1), Gemini 3.8 Flash TTS 1284 (#6), Inworld TTS-2 1268 (#9); OpenAI GPT-Realtime-2 1072 (the realtime mini we tested is not listed). About 200 points is roughly a 3-to-1 listener preference. Not our ears: a trial must confirm it.

**Voice design.** OpenAI's realtime mini has 10 fixed voices (E-0291), so 251 archetype sets would share 10 timbres. These make a new voice from a text description: Gemini 3.8 Flash TTS (saved voice ids, 200 a project), Inworld TTS-2 (saved: 100 to 30,000 by plan, or designed inside the same call, Preview), ElevenLabs (Voice Design; slots by plan), MiniMax ($3 a voice). The set files are kept, so a voice can be deleted after its set is made: slot limits only pace the work.

**Price per set of six lines (120 chars, ~12 s), against OpenAI $0.0055:** Gemini Flash TTS $0.0027 ($0.0014 batch; doubles 2027-01-01), Inworld TTS-2 $0.0019 to $0.003, ElevenLabs v4 $0.0096 (Turbo $0.0048; any paid plan, from $6 a month), MiniMax $0.007 to $0.012. All 251 sets cost a few dollars on any of them.

**Cutting.** Inworld and ElevenLabs return word or character timings (no extra transcription); Gemini documents none (our whisper-1 cut works on any audio).

**Terms and status.** Hume Octave shut down 2026-11-13; Resemble closed to new customers (Aug 2026); PlayHT, Replica, LMNT gone. ElevenLabs' default voices expire 2026-12-31 and a shared community voice can vanish (designed voices are ours). Gemini's AI Studio terms bar apps "likely to be accessed by individuals under the age of 18" (fine for shipped files, a question for an online proxy; Vertex terms not checked). Inworld assigns output rights to us.

**Open models** (`open-models.md`): best free-for-commercial with voice design: Ming-3.0-tts 0.5B (MIT, AA 1182), Qwen3-TTS 1.7B (Apache-2.0, design-then-clone documented), VoxCPM2 (Apache-2.0). Need a GPU (rented RTX 4090 about $0.34 an hour: the whole offline set under $1). Not usable in a sold game: XTTS v2, F5-TTS, Spark-TTS, Llasa, Fish S2 and others (non-commercial); Chatterbox retired.

**Games and rules** (`games.md`): AI barks are accepted when short, repeated and disclosed (Embark's The Finals and Arc Raiders, both Very Positive; Arc Raiders re-recorded some lines with actors after criticism, keeping TTS for callouts); backlash comes from replacing actors in story roles or copying a real voice. Steam (Jan 2026 wording): pre-made voice files are disclosed pre-generated content; on-demand voicing is live-generated (written guardrails, players can report). TikTok: no official TTS API; the GitHub wrappers use TikTok's internal endpoint with a login cookie, against its terms (reverse engineering, automation, commercial use): unusable. ByteDance's official route is BytePlus Seed Speech (price pages unreadable; resellers about $0.0036 to $0.0072 a merc).

## Verdict

OpenAI works and is ready (E-0291), but it is probably not the best: three services rank far higher on blind listening and give every archetype set its own designed voice instead of 10 shared ones, for the same few dollars. The designer said "if gpt is best im ok with it", so before making the 251 sets (D-0761 option A) a small listening trial of Gemini 3.8 Flash TTS, Inworld TTS-2 and ElevenLabs v4 on the three test sets is worth it. It needs API keys only the designer can create.

## Next

The trial: the same three test sets (tsundere woman, gentle giant man, ojou-sama woman), each with a designed voice, one take each, cut, on the listening page beside OpenAI's. Then the designer picks a service and the 251 sets are made.
