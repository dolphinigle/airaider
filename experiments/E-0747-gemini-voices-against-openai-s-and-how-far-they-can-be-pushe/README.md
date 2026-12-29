---
id: E-0747
title: Gemini voices against OpenAI's, and how far they can be pushed
date: 2026-12-29
status: done
type: lab
question: Does Gemini 3.8 Flash TTS act our lines better than OpenAI's clips, and how far can it be pushed?
verdict: "Far better than OpenAI to the designer's ear; 3.8 chosen over the more expressive 3.1 for being consistent; spelled noises and tag plus spelling fail"
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-29, verbatim: "since its cheap, lets try this: first we figure out if the quality is better or worse first and how far we can push it. Then, if its good, since its cheap we can expand the things we make it says i think. add to more situations. but yea test first."; then "go ahead and pilot some. it has about 20$"; then "pls first research how to make it do what we want."

## Setup

- `gem.py`: the calls (a voice from a description, a line with a `style`); the key is `GEMINI_API_KEY` in `.env`.
- `pilot.py --slow`: 20 voices, 380 clips, resumes what is missing: Gemini 3.8 Flash TTS with voices made from a description, Gemini 3.1 Flash TTS (preview) with its stock voices, the same words as OpenAI's clips. `check.py`: length, silence, the words heard (Gemini Flash writes them down). `page.py`: the listening page, https://claude.ai/artifact/5QGVeiQSgd6JbCw1q2WL2S (slug `23a435b8-9957-4d34-9fea-f9fe4b7f2d97`).
- **Limits met:** free tier 3 requests a minute and 10 a day for each model; tier 1 (billing on) 10 a minute and 100 a day for 3.8. Google publishes no table; the refusal names the number. 381 sets are about 4,600 clips, 46 days at that pace, so they go through Batch (E-0748).

## Research: how to ask

- **The voice's description** is one or two short sentences: age (adult, "late twenties"), gender, accent, timbre, pace, who they are; never a passing mood; a long one gives a generic voice. Child-like words are refused: the crybaby was, with "high, wobbly", and passed as "a woman in her late twenties with a light, breathy voice and a natural tremble".
- **The style** is empty or 3 to 5 words. No age, accent or names in it, nothing negative; long directions make the voice drift. A flat voice belongs in the description.
- **The words carry the feeling:** "furious" on a neutral line did not sound angry in others' tests.
- **Tags** are in angle brackets for 3.8, square ones for 3.1, English only: laugh, chuckle, giggle, cackle, sob, cry, whimper, gasp, groan, grunt, growl, argh, scream, shriek, shout, sigh, pant, exhales, heavy breath, tsk, snort, yawn, cough, sneeze, cheer, hiss, whispers, short pause. There are no tags for emotions.
- **Known faults:** the voice differs in about 1 call of 10 (one user), sometimes invented words or a long silence; bytes after the wav's data play as noise. So every clip is checked.
- **3.1 beside 3.8:** a blind listening test by Hume gave acting 3.97 to 3.1 and 3.69 to 3.8 (ElevenLabs v4 3.52, OpenAI gpt-4o-mini-tts 2.88). 3.1 closes on 2027-01-30.
- **More situations, if it is good:** attack (light, heavy, battle cry), block, dodge, hurt (light, heavy), death, jump, lift, laughs by mood, sob, sigh, taunt, threat, enemy spotted, warning, order taken, ally down, low health, victory.

## Verdict

The designer, point 3810: "gemini is FAR FAR better than openai. ok that settles it. i think 3.8 is fine actually, it smore consistent." Good: stammers, the personality in the voice's description, very fast speech, the orc. Bad: "wah" and "eh", which it reads out, and a tag with a spelled sound, which comes twice. The run was stopped there; the empty one, whole sentences and part of the sounds were never made. Goes on in E-0748: direction instead of tags.
