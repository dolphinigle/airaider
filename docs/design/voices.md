# Voices (core document)

**All voices of v6 are made with Gemini: `gemini-3.8-flash-tts`. OpenAI's voices are dropped** (point 3810; the designer: "gemini is FAR FAR better than openai. ok that settles it. i think 3.8 is fine actually, it smore consistent"). v5 keeps its OpenAI clips; v6 records every set anew. When each clip plays: [sound.md](sound.md), "The mercs' and thralls' recorded voices".

## What there is

- **A set for every personality and gender,** the thralls' dispositions too: about 381. The clips of a set today: job, quest and thanks (two takes each), base, happy, angry, surprised, hurt, attack. More situations come once the way of asking is settled (E-0747 README has a menu).
- **A voice is made from a description,** never picked from a stock list, and kept by its id. Google keeps 200 a project, each for a year after its last use, so a set is recorded soon after its voice is made.
- **A voice for one merc, made in the game** (D-0781's second use) is Gemini too *(Claude's reading)*.

## How to ask

1. **The description says who:** one or two short sentences with age (adult), gender, accent, sound of the voice, pace, and the personality. The personality in it "works super well" (the designer). No passing mood. No child-like words: they are refused.
2. **The direction says how this line is spoken.** It goes into `style`. Crying, laughing, a grunt or a whisper is **a direction, never a tag in the line** (the designer: "in general the <sob> thing should be voice direction not that"). A tag beside a spelled sound is heard twice: `<grunt> Ngh!` gives a grunt, then "ngh".
3. **The line is what a person really says.** Spelled noises such as "Wah" and "Eh" are read out as words and sound odd. A stammer works very well: "I-it's nothing!", "W-whatever!".
4. **The words carry the feeling:** an angry direction on a neutral line stays weak.
5. **What it can also do** (heard and liked): very fast speech, an orc's threat and war cry.

How long a direction should be, and how to get a sound without words, is on trial with one character: [E-0748](../../experiments/E-0748-one-character-by-voice-directions-how-much-to-tell-gemini-an/README.md).

## Making them

- **Price:** measured on 20 voices and 196 clips: making a voice $0.015; a set of 12 clips $0.008 one by one, $0.003 to $0.004 through Batch. All 381 sets with their voices: about $7 until 31 December 2026, double after. Only clips go through Batch, a voice is made by a call of its own.
- **Pace:** the account's first paid tier allows 10 clips a minute and **100 a day** for each model, so 4,600 clips cannot be made one by one. Google's Batch has limits of its own, costs half, and answers within a day at the latest; it takes made voices and directions (E-0748 `batch.py`).
- **Batch for everything, experiments too** (the designer, point 3816): 88 clips came back in about five minutes, though Google promises only a day.
- **Every clip is checked:** length, silence, and the words heard ([E-0747](../../experiments/E-0747-gemini-voices-against-openai-s-and-how-far-they-can-be-pushe/README.md) `check.py`). One volume for a character, so a whisper stays quiet.
