---
id: E-0749
title: The voices of v6: which noises, and how every personality sounds
date: 2026-12-29
status: done
type: research                 # sim | playtest | lab | judge | research
question: Which noises does every personality get, where and how often do they play, and how does each of them sound?
verdict: "25 kinds of noise, 50 clips a set; dialogue clips chosen by what the line does; bare directions; four sets accepted, principles in voices.md"
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-29 (D-1103 point 3824): "pls propose in that artifact ALL the noises you want to make for each archetype/disposition, the new ones and existing, and where they are used and how oftne"; "we should start by TABLING the voices. including what their sound should look like -- and that this should be recorded in the core archetype/dispostiion table".

## Setup

- `noises.py`: the kinds of noise, with where, how often and the tsundere as an example. "Where" and "how often" of today's come from v5 (`v5/src/web/voice.ts`, `screens/Run.tsx`, `quest/beats.ts`) and [sound.md](../../docs/design/sound.md); of the new ones they are *Claude's* proposal.
- `awakening.py`: counts the voice calls in Fire Emblem Awakening's script (a decoded copy, github.com/AyraHikari/FireEmblemAwakening-Indonesia; not kept here).
- `voices.txt`: how each of the 199 personalities and dispositions sounds, him and her, 383 voices, written by one writer side by side from their entries in [archetypes.md](../../docs/design/archetypes.md). `python3 voices.py` checks (every name, the genders, no two the same); `python3 voices.py write` puts them into that document and `tools/pools/archetypes.json`.
- `python3 page.py`: the page, with the clips of [E-0748](../E-0748-one-character-by-voice-directions-how-much-to-tell-gemini-an/README.md) after the tables. https://claude.ai/artifact/3tNjTv9fhh4fKQRafRYjJF (slug `bca5e6d6-c406-476a-8b22-9de316ec10e7`, made anew on 31 December with the new account; send `index.html` and the changed `h/` files, at most 64 MB a call).

## Result

**How Fire Emblem Awakening does it** (its whole script, 42,117 times that somebody starts to speak):

- **94% of them play one clip, as the person starts;** 2% play two; the following boxes of the same person are silent.
- **40 characters have about 31 dialogue clips each** (22 to 51), apart from their fight clips. The 10 most used make 71% of all plays.
- **The writer picks a clip for each line by hand.** A clip goes with one face only 63% of the time: what it follows is what the line does (asking, calling out, a laugh, annoyed, "what?!", hesitating, sad, proud).
- **Faces shown:** plain 39%, smiling 21%, pained 21%, angry 12%, cool 6%. Our set had nothing for the pained fifth.
- **Its weak point:** a review calls it hit-or-miss, for the clip does not always fit the text (Nintendo Life, 2013). So ours say as little as possible.

**Round 1** (point 3824): 19 kinds, 36 clips. The designer took out the start of a fight, a friend falls, we won, hit hard and nearly beaten; kept a big blow and knocked out (point 3826).

**Round 2:** 26 kinds, 49 clips: 18 for dialogue (29 clips), 4 answers to a click, 4 in fights; three more ideas (first meeting, goodbye, clicked too often). The voices have texture instead of accents. Waits for the designer. *Claude's plan for choosing the clip:* each of the 313 written moments gets its kind once, by hand; with the AI on, the writer names the kind in the same answer as the line.

**Round 3** (point 3828): goodbye, first meeting, clicked too often and Proud out, "Leave it to me" in, Given a gift merged into Thankful: 25 kinds, 50 clips; "the rest looks fine". Price, from what 60 batch clips cost ($0.00024 each) and $0.0149 a voice: 383 voices $5.7 and 19,150 clips $4.7, about $10.4 before 1 January 2027 and twice that after. `record.py` records one whole set (the tsundere first).

**The tsundere in full** (`record.py`, tab "Hear the tsundere"): 50 of 50 clips, $0.0065, about 6 minutes in the batch; none silent, 0.3 to 2.6 seconds each. A second Gemini wrote down the words: right in nearly all, but it is no judge of noises. To listen to: "But..." (0.3 s, heard as music) and "N-no..." (heard as laughing). Waits for the designer's ear.

**Heard** (point 3833): the fight noises are bad, "probably because you did not give context"; "Ow!" extremely bad; knocked out must be words. **Round 4** (`attack.py send`, `get`): the fight noises again with what is happening in the direction, two ways each, 26 clips, on the tab "Fight noises again". 26 of 26 made, none silent; the first long battle cry runs 5.8 s, too long for a blow. **Heard** (point 3834): "mostly workable"; "Haaah!" bad and "HAAAH!" like another person; "short, sharp" makes a grunt weird; the big blow must be words.

**Google's guide, read again** (ai.google.dev, speech generation, 2026-12-29): "Test plain TTS first ... most requests need no style instruction at all"; a direction is a short tweak ("casual, friendly"), the same short words reused; "extra prompt text increases drift"; the feeling is written into the line; shorter turns rather than stronger directions.

**The pool:** `pool.txt`, checked by `pool.py`: words and noises by kind and manner of speaking, from every text box of the Awakening script (51,545 different ones, gone through by script: openings of up to four words that several boxes share, every spelled noise, every battle shout, the retreat and level-up lines). Everyday words only. The game's fight cries are sound only, so they are not in the script.

**Round 5** (`fight.py send`, `get`): the fight set with bare directions, 10 noises, two takes each: 20 of 20, 0.3 to 3.4 s, $0.0026. "Yes much, much better. ok this is good" (point 3837).

**Round 6** (`sets.txt`; `sets.py voices`, `send`, `get`): three whole sets by the settled rules, written from their entries: the grump (him), Still in charge (him), Defiant (her); 153 clips, voices made from `voices.txt` as they stand. A tab each on the page. All 153 made, $0.0191 for the sound (about $0.006 a set), none silent, 0.2 to 3.2 s; the words heard are right in nearly all. To listen to: the grump's "Oy." (heard as "Hi") and "Oh. It's you." (garbled for the second Gemini), Defiant's "Listen.". "ok all sounds good!" (point 3839).

Knocked out is one clip (point 3838): 50 a set.

**The principles, the model, the prices and the four accepted sets: [voices.md](../../docs/design/voices.md).** Next, as work of its own (v6-todo B18): the other 379 sets, from scratch.
