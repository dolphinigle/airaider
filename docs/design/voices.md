# Voices (core document)

**All voices of v6 are made with Gemini: `gemini-3.8-flash-tts`. OpenAI's voices are dropped** (point 3810; the designer: "gemini is FAR FAR better than openai. ok that settles it. i think 3.8 is fine actually, it smore consistent"). v5 keeps its OpenAI clips; v6 records every set anew. When each clip plays: [sound.md](sound.md), "The mercs' and thralls' recorded voices".

## What there is

- **The noises (point 3828):** 25 kinds, 51 clips a set; no "Ow!", no "Haaah!"; the big blow ("Attacking") and knocked out are words; `pool.txt` there has words and noises by kind and manner of speaking, to deal from: `noises.py` in E-0749. **Proposed, not accepted:** how all 383 sound: E-0749, https://claude.ai/artifact/FcBcK6gW4qDBqBZcP5Ddnz.
- **A set for every personality and gender,** the thralls' dispositions too: about 381. The clips of a set today: job, quest and thanks (two takes each), base, happy, angry, surprised, hurt, attack. More situations come once the way of asking is settled (E-0747 README has a menu).
- **A voice is made from a description,** never picked from a stock list, and kept by its id. Google keeps 200 a project, each for a year after its last use, so a set is recorded soon after its voice is made.
- **A voice for one merc, made in the game** (D-0781's second use) is Gemini too *(Claude's reading)*.

## How to ask

*(Points 3810 and 3819; tried with the tsundere, E-0748.)*

1. **The description says who:** one or two short sentences with age (adult), gender, accent, sound of the voice, pace, and the personality. The personality in it "works super well" (the designer). **Natural, not exaggerated** (point 3824): the old descriptions were pushed because OpenAI needed it; Gemini takes "low" for very deep. A crybaby sobs only when scared. **Texture, not accents** (point 3826): raspy, husky, breathy, nasal; an accent only for somebody who comes from far away or lives by it (the outsider, the country soul). No passing mood. No child-like words: they are refused.
2. **The direction says how this line is spoken,** in `style`: a few words ("smug, teasing") are the surest; one sentence on how it sounds gives the most expression. Both are good. For a spoken line, what is happening to them is not needed. **As few words as possible** (point 3834): Google's guide says most requests need no direction at all, extra words make the voice drift (a long "HAAAH!" with a long direction came out as another person), and a stronger wish belongs in the line, not in the direction. No "short, sharp".
3. **One way of speaking for the whole line.** Laughing all through it, or a huff before the first word, is followed. A change on the way ("the end breaks up into sobs") is not played.
4. **A noise is a spelled noise, and its direction says what is happening,** barely: "Hah!" with "attacking an enemy", "Ngh!" with "hit by an enemy". No tags such as `<grunt>` beside a spelled noise: the sound comes twice. Short noises only. For variety: another spelling, or the same request sent twice.
5. **What must be heard stands in the line:** a stammer is spelled out ("I-it's nothing!", "W-whatever!"); a direction does not add words or noises.
6. **The words carry the feeling:** an angry direction on a neutral line stays weak.
7. **It can also do** very fast speech, an orc's threat and war cry.

## Making them

- **Price:** measured on 20 voices and 196 clips: making a voice $0.015; a set of 12 clips $0.008 one by one, $0.003 to $0.004 through Batch. All 381 sets with their voices: about $7 until 31 December 2026, double after. Only clips go through Batch, a voice is made by a call of its own.
- **Pace:** the account's first paid tier allows 10 clips a minute and **100 a day** for each model, so 4,600 clips cannot be made one by one. Google's Batch has limits of its own, costs half, and answers within a day at the latest; it takes made voices and directions (E-0748 `batch.py`).
- **Batch for everything, experiments too** (the designer, point 3816): 88 clips came back in about five minutes, though Google promises only a day.
- **Every clip is checked:** length, silence, and the words heard ([E-0747](../../experiments/E-0747-gemini-voices-against-openai-s-and-how-far-they-can-be-pushe/README.md) `check.py`). One volume for a character, so a whisper stays quiet.
