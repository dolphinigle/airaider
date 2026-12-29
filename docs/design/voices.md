# Voices (core document)

**All voices of v6 are made with Gemini: `gemini-3.8-flash-tts`. OpenAI's voices are dropped** (point 3810; the designer: "gemini is FAR FAR better than openai. ok that settles it. i think 3.8 is fine actually, it smore consistent"). v5 keeps its OpenAI clips; v6 records every set anew. When each clip plays: [sound.md](sound.md), "The mercs' and thralls' recorded voices".

## What a set is

- **A set for every personality and disposition, him and her:** 383 sets, 50 clips each, 25 kinds of noise (points 3826, 3828, 3833, 3834, 3837). The kinds, where each is used and how often: [`noises.py`](../../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/noises.py) in E-0749. Page: https://claude.ai/artifact/FcBcK6gW4qDBqBZcP5Ddnz.
- **Dialogue (18 kinds, 32 clips), as in Fire Emblem Awakening:** one clip as somebody starts to speak, none for the rest. It is chosen by what the line does (asking, agreeing, annoyed, worried, "leave it to me"), so it is **generic**: it must fit in front of any line of that kind.
- **Answers to the player (3 kinds, 9 clips):** hello, given a job, sent on a quest. These are little lines of their own, as much in character as can be. A gift plays Thankful; clicking again and again plays Annoyed.
- **Fights (4 kinds, 9 clips):** Attack and Hurt are noises; Attacking (the big move, and in dialogue) and Knocked out are words; Knocked out is one clip, a last line.
- **Turned down:** a fight begins, a friend falls, we won, hit hard, nearly beaten, goodbye, first meeting, clicked too often, proud.
- **How each of the 383 sounds** is in [archetypes.md](archetypes.md), "Voice, him / her" (`voices.txt` in E-0749). **Not accepted yet.**
- **A voice is made from its description,** never picked from a stock list, and kept by its id. Google keeps 200 a project, each for a year after its last use, so a set is recorded soon after its voice is made.
- **A voice for one merc, made in the game** (D-0781's second use), is Gemini too *(Claude's reading)*.

## The description: who speaks

- **One short sentence:** adult age, gender, texture of the voice, and the personality. The personality in it "works super well" (the designer).
- **Natural, not exaggerated** (point 3824): Gemini takes "low" for very deep. A crybaby sobs only when scared.
- **Texture, not accents** (point 3826): raspy, husky, breathy, nasal. An accent only for somebody who comes from far away or lives by it (the outsider, the country soul).
- No passing mood. No child-like words: they are refused.

## The words: what they say

- **The words carry the feeling;** an angry direction on a neutral line stays weak. A stronger wish belongs in the words.
- **What must be heard is spelled out:** a stammer ("I-it's nothing!", "W-whatever!"), a pause ("Not... like this..."). A direction adds no words or noises.
- **Noises that work:** "Hah!", "Yah!", "Hyah!"; "Ngh!", "Agh!", "Gah!". **Bad:** "Ow!", "Haaah!" and every long scream, "Uhh...".
- **No tag beside a spelled noise** (`<grunt> Ngh!`): the sound comes twice.
- **From who they are first,** then from the pool for variety: [`pool.txt`](../../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/pool.txt) has 428 everyday words and noises by kind and manner of speaking (plain, soft, rough, grand).
- More clips of the same noise: another spelling, or the same request sent twice.

## The direction: as little as possible

- **None where the words say it all.** Google's guide: "most requests need no style instruction at all", and extra words make the voice drift; a long "HAAAH!" with a long direction came out as another person (point 3834).
- **Otherwise a few words:** "flustered", "grudging", "touched, hiding it". One sentence on how it sounds gives the most expression, where a line needs it (point 3819).
- **A noise gets what is happening,** barely (point 3833): "attacking an enemy", "hit by an enemy", "struck down by an enemy". Never "a cry of effort", never "short, sharp".
- **One way of speaking for the whole line.** Laughing all through it, very fast, a huff before the first word: all work. A change on the way ("the end breaks up into sobs") is not played.

## Making them

- **The steps:** the set in `sets.txt` (E-0749), `python3 sets.py` (checks the kinds and counts), `voices` (one call each), `send`, `get`.
- **Price:** a voice $0.015, a clip about $0.00013 through Batch: all 383 sets **about $8 until 31 December 2026, twice that after.**
- **Batch for everything, experiments too** (point 3816): half the price, a few minutes for 50 clips though Google promises only a day. Single calls stop at 10 a minute and **100 a day**. A voice is made by a call of its own, outside Batch.
- **Every clip is checked:** length, silence, the words heard (E-0747 `check.py`); a clip under 0.2 s or a noise over 2 s is asked for again. A second Gemini is no judge of noises: it writes "[laughter]" for a sob or a shout. One volume for a character, so a whisper stays quiet.
