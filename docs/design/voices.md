# Voices (core document)

**Read this before writing or recording any voice.** The one document for every voice of v6. **Sections 1 to 10: how a voice is made, and the sets of the mercs and thralls. Section 11: everybody else,** the envoys, the enemies and the people at curios; the model, the way of writing and the recording are the same for them. Accepted by the designer on 2026-12-29 ("ok all sounds good! pls record and save the principles", point 3839) after six rounds of listening (E-0747, E-0748, [E-0749](../../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/README.md)). When a clip plays in the game: [sound.md](sound.md).

## 1. In short

- **Model:** Gemini 3.8 Flash TTS, `gemini-3.8-flash-tts`. Not OpenAI, not Gemini 3.1 (section 2).
- **Three texts make a clip:** the **description** of the voice (once a person), the **words**, the **direction** (often none).
- **The personality goes into the description, the feeling into the words, and the direction stays as short as it can be.**
- **50 clips a set, 25 kinds of noise, 377 sets** (Broken will and the two gagged dispositions are out: point 4044): about $8 for everything until 31 December 2026, twice that after.
- **Always through Batch.** One set first, heard by the designer, then many.

## 2. The model

| | Verdict |
|---|---|
| **Gemini 3.8 Flash TTS** | **Used for all.** "gemini is FAR FAR better than openai ... i think 3.8 is fine actually, it smore consistent" (point 3810) |
| Gemini 3.1 Flash TTS preview | "more expressive", but reads noises out as words and is less even |
| OpenAI's realtime voice | dropped for v6; v5 keeps its clips |
| Gemini 3.8 Flash-Lite TTS | not tried; Google means it for bulk speech, not for acting |

It makes a voice from a written description, takes a short direction with each line, and can do stammers, very fast speech, an orc's war cry.

## 3. The price

| | Until 31 December 2026 | From 1 January 2027 |
|---|---|---|
| Making a voice | $0.015 | $0.03 |
| A clip through Batch (about a second) | $0.00013 | $0.00026 |
| A set: voice and 50 clips | $0.02 | $0.04 |
| **All 377 sets** | **about $8** | **about $16** |

Measured on 23 voices and about 250 short clips. Google's rates now: $0.50 a million tokens of text in, $9 a million of sound out; Batch is half. A clip asked for alone costs twice the Batch price.

**Limits** (the account's first paid tier): 10 single calls a minute and **100 a day**, so clips go through Batch, which has limits of its own and brought back 50 clips in 2 to 8 minutes (Google promises a day). Making a voice is always a single call: 377 voices may take **four days** at 100 a day *(on 29 December 44 were made in five minutes after other calls that day, so the 100 may not count for voices)*. Google keeps 200 voices a project, each for a year after its last use, so a set is recorded soon after its voice is made.

## 4. What a set holds

One set for every personality and disposition, him and her.

| Noise | Clips | Where it is used | How often |
|---|---|---|---|
| **Telling** | 3 | Any plain line | Most of all |
| **Asking** | 2 | The line is a question | Very often |
| **Thinking** | 2 | Not sure, weighing it, looking closely | Often |
| **Agreeing** | 2 | Yes, all right, will do | Often |
| **Leave it to me** | 2 | Stepping up to a curio, taking on something they are good at | Often: once a curio |
| **Refusing** | 1 | No, never, stop that | Sometimes |
| **Calling out** | 2 | Turning to somebody, saying hello | Often |
| **Pleased** | 2 | Good news, praise, a good day, something done well | Very often |
| **Laughing** | 1 | A joke, a win | Often |
| **Thankful** | 3 | A thank-you in a line; and each time you give them something: a relic, a battle item, a bed in the Infirmary | Often |
| **Flustered** | 2 | Praise, love, caught at something | Sometimes |
| **Annoyed** | 2 | Grumbling, teasing, a small complaint; and when you click them again and again | Often |
| **Angry** | 1 | Real anger, a threat | Sometimes |
| **Surprised** | 2 | Did not expect that | Often |
| **Worried** | 2 | Unsure, sorry, afraid for somebody | Often |
| **Sighing** | 1 | Tired, giving up, hurt in bed | Sometimes |
| **Sad** | 1 | Somebody left, a quest failed, low spirits | Sometimes |
| **Scared** | 1 | Real fear. The one place where the crybaby sobs | Rare |
| **Hello** | 3 | You open their own page | Often |
| **Given a job** | 3 | Put to work, in a lesson, or set to teach | Very often: every time |
| **Sent on a quest** | 3 | Put into a squad, or lent to a client | Very often: every time |
| **Attack** | 3 | Their own blow | Constantly: 3 blows in 10 |
| **Attacking** | 2 | Words: their big move, with their picture across the screen; and in a dialogue, as they go for somebody | Often: every big move |
| **Hurt** | 3 | A blow lands on them | Constantly: half of the blows |
| **Knocked out** | 1 | They fall: a short last line in words, as in Fire Emblem Awakening | Rare: every time |

- **Dialogue works as in Fire Emblem Awakening** (its whole script counted, E-0749): one clip as somebody starts to speak, none for the rest. The clip is chosen by what the line does, so its words are **generic**: they must fit in front of any line of that kind.
- **Hello, Given a job, Sent on a quest** answer the player's click, with a line of their own on the screen: in character by manner, but they too fit any line (point 3864).
- **Attack and Hurt are noises; Attacking and Knocked out are words.** Knocked out is one clip, a last line (point 3838).
- **Which kind a line gets** (point 3879): always by the line itself. Haiku reads every written line once ([E-0754](../../experiments/E-0754-where-every-voice-clip-of-v6-plays-and-whether-haiku-must-ch/README.md), `final/`); with the AI on, the writer names the kind in the same answer as the line. Where every clip plays: https://claude.ai/artifact/JzhwVgJ5YqH6fAQAX7Kns2 *(proposed)*.
- **Several comments on one screen** all show, and one at random is heard each time the screen is opened, the speaking face moving (points 3890, 3894); in a conversation one speaks at a time, large, in the talk pose (point 3891).
- **A new recruit's greeting never takes a Hello clip:** 1 in 7 of those knows the player already ("You again?!"); it goes by its line *(Claude's)*.
- **Turned down:** a fight begins, a friend falls, we won, hit hard, nearly beaten, goodbye, first meeting, clicked too often, proud.

## 5. Writing the description

> A man in his fifties with a gravelly, gruff, grumbling voice, short-tempered and good at heart.

**Read first, every time a voice is added:** Google's guide, [Voice design](https://ai.google.dev/gemini-api/docs/voice-design), and the person's entry in [archetypes.md](archetypes.md) (Who, Talks, Apart from), so that the voice fits (point 3846).

**What Google's guide says** (read 2026-12-29):

- **What never changes goes into the description:** age, gender, timbre, texture, accent, the usual manner of speaking. The feeling of a moment goes into the direction.
- **One or two sentences, specific and short.** Long or contradictory ones give a worse, less even voice. Its examples: "A crisp, energetic sports announcer in her 30s with a slight Midwestern accent"; "A warm, thoughtful astronomer in his late 60s with a gentle British accent, speaking with quiet wonder."
- **It gives no list of words for a voice:** anything can be written, and only listening shows what Gemini plays.

**Which words work** (the designer's ears on 68 voices, 204 clips, E-0751; points 3850, 3855):

| | Words |
|---|---|
| **Work** | breathy, raspy (best on men, fine on women), husky, nasal, velvety, smoky, airy, crisp, deep, thin, booming, whispery ("very well"), high, monotone, lazy and drawling, fast, unhurried; silky **for women** |
| **Work very well** | rich and intimate ("very very good"); resonant (it sounds cheerful), full-voiced, excitable, animated, soft-spoken; vocal fry ("great"; write "a touch of vocal fry") |
| **Work too** | textured (the rough voice, in place of hoarse and gravelly), commanding, firm; hard-hitting ("decent") |
| **Work best: a whole character** | "ara, ara" (velvety, mellow, amused, gently teasing), the noble lady's "Ohohoho!" ("stupid well"), sleepy and tipsy ("amazing"), old and crackly ("stupid well") |
| **Only half** | sing-song; a muffled "Mmph!" |
| **Do not work** | hoarse, gravelly, throaty; mumbling (better as a direction) |
| **The same thing** | slow and unhurried |
| **Good in a whole voice** (point 3859) | robotic; the personality after the keywords |

**Google's own keywords** (every description of its 2,150 ready voices read, E-0751 `library.py`; they are office, radio and teaching voices, none a fantasy character). *Not heard yet, except those in the table above:*

- **Sound:** textured, resonant, rich, full-voiced, velvety, smooth, polished, mellow, soft, soft-edged, light, airy, breathy, bright, crisp, clear, cool, warm, deep, husky, gravelly, vocal fry.
- **Pace and energy:** fast-paced, energetic, high-energy, excitable, lively, animated, vibrant, upbeat, breezy, unhurried, laid-back, relaxed, easy-going, measured, steady, even.
- **Manner:** confident, commanding, authoritative, firm, direct, no-nonsense, serious, grounded, hard-hitting, precise, articulate, mature, passionate, eager, curious, enthusiastic, cheerful, colorful, fun, witty, dry humor, casual, friendly, gentle, mild, polite, patient, hearty, soothing, comforting, reassuring, reflective, intimate, soft-spoken, inviting.

**How a voice is written** (point 3857): first the list of keywords, then for each person, from scratch: **an age, two or three keywords from the list, the personality.** E-0751 `keywords.txt` holds one row a person (`age / keywords / personality`); `keywords.py` knows the keywords, refuses all others, and makes the sentence: "A man in his thirties with a soft-spoken, husky voice, tender and kind, quick to worry about others." `python3 keywords.py write` puts them into E-0749 `voices.txt`. *Claude's limits:* a keyword in about 1 in 8 voices of a gender at most, the same pair in at most 4 and never twice in one group.

**Our rules:**

1. **One sentence:** an adult age, the gender, the texture of the voice, the personality.
2. **The personality belongs in it:** it "works super well" (the designer).
3. **Keywords:** two or three from the table above, no others without a listening test. **An accent only where it makes sense:** the outsider, the country soul (point 3826).
4. **Natural, never exaggerated** (point 3824). Gemini takes "low" for very deep. The old descriptions were pushed because OpenAI needed it.
5. **Careful with slow voices** (point 3846: "dont want to be anoying"): heard hundreds of times, they tire. "Unhurried" and "drawling" only where the person is made of it (the zen master, the slacker).
6. **The heart of the trope first** (point 3859): what everybody pictures at its name. Read its trope page (E-0751 `tropes.txt`, `tropes.py`) and write down who, how they talk and how they sound **before** looking at what we have; at most 20 at a time. Dumb muscle is *lumbering*, not merely deep; a sweetheart is a sweet young woman, not a big sister.
7. **The words must be understood** (point 3859): breathy blurs them, so only where the person is made of it.
8. **Who they always are, not a mood.** The crybaby is a normal, friendly person who is easily scared (point 3888): an ordinary voice, plain words, and sobs only in Scared.
9. **No child-like words:** they are refused.

All 377 stand in [archetypes.md](archetypes.md), "Voice, him / her": **the final ones are copied there** (from E-0751 `keywords.txt`; then E-0749 `python3 voices.py write`; point 3846). **Four are accepted, eight more heard and good (point 3859); 99 changed after the tropes were read (points 3859, 3860) wait for the designer.** E-0751 `variety.py` finds voices that are too alike.

## 6. Writing the words

1. **From who they are.** Read the entry in archetypes.md (Who, Talks, its lines), then write.
2. **The words carry the feeling.** An angry direction on a neutral line stays weak: make the line angrier.
3. **Spell out what must be heard:** a stammer ("I-it's nothing!"), a halting breath ("I won't... kneel..."), a huff ("Hmph. Thanks.").
4. **It must fit any text** (point 3864). The clip plays while other words stand on the screen. In Awakening one clip opens 18 different lines, some 200. So no object, no reason, no event, nobody named: "Thank you." and "...Thanks.", never "Thank you for the meal." **Test:** put it in front of three very different lines of its kind; it must fit all three. The person is in the voice and the manner ("Th-thanks...", "Yeah, thanks.", "My thanks!"), not in what is spoken of. Nervous, shy and scared are nearly bare: "Um...", "W-well...", "R-really?", "W-what?!", "Uh-oh.", "Eep!", "N-no...".
5. **Short.** One to four words in dialogue, up to six when the player clicks.
6. **Noises that work:** "Hah!", "Yah!", "Hyah!", "Hrah!"; "Ngh!", "Agh!", "Argh!", "Gah!", "Oof!"; "Hmm...", "Haah...", "Heh heh.". **Bad:** "Ow!", "Uhh...", "Haaah!" and every long scream.
7. **No tags** beside a spelled noise (`<grunt> Ngh!`, `<sob>`): the sound comes twice.
8. **Two or three sounds of their own, the rest plain:** what keeps Awakening's 45 people apart ("Oy!", "Nya ha!", "Fascinating."). How they laugh, say yes and start a sentence differs most; the last line is the most personal.
9. **Never a thing, a reason or a little story, in the click answers too:** "Fingers crossed, everyone.", not "I've put salt in your pockets."; "Do I have to?", not "My leg hurts." An Asking clip leads into any question ("Quick question.", "I have to ask."): not a question of its own ("Are you all right?"), not a reply ("Says who?"). A joke in Hello tires.
10. **Variety:** [`pool.txt`](../../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/pool.txt) has 428 everyday words and noises by kind and manner of speaking (plain, soft, rough, grand). More of one noise: another spelling, or the same request sent twice.

## 7. Writing the direction

| Line | Direction |
|---|---|
| The words say it all: "Boring.", "Much obliged!", "Shut the door." | **none** (point 3870) |
| A feeling the words leave open: "Fine.", "What?!" | one to four words: *grudging*, *shocked*, *touched, hiding it* |
| A bare noise or a sigh | what it is: *thinking*, *a weary sigh*, *laughing* |
| Attack, Attacking | *attacking an enemy* |
| Hurt | *hit by an enemy* |
| Knocked out | *struck down by an enemy* |

- **Never add the word of its kind** ("annoyed", "thankful") to a line that says it already: 108 lines of four sets were heard both ways, and bare is better (point 3870).
- **As few words as possible** (point 3834). Google's guide: "most requests need no style instruction at all", and extra words make the voice drift; a long scream with a long direction came out as another person.
- **A noise needs to know what is happening** (point 3833), and no more. Never "a cry of effort", never "short, sharp".
- **One way of speaking for the whole line.** Laughing all through it works; "the end breaks up into sobs" is not played.
- **Never the age, the gender or the accent:** those belong to the voice.

## 8. Four accepted sets

The bar for all others. The direction stands in brackets; the fights have those of section 7.

| Noise | Tsundere, her | Grump, him | Still in charge, him (thrall) | Defiant, her (thrall) |
|---|---|---|---|---|
| Telling | "So." *(brisk, to the point)* "Well..." *(a little reluctant)* "Listen." *(bossy)* | "Look." "Well..." "Listen up." | "Now then." "Do pay attention." "As I was saying..." | "Look." "Listen." "Let's be clear." |
| Asking | "Hm?" *(curious, trying not to show it)* "What is it?" *(impatient)* | "What?" *(impatient)* "Eh?" | "Yes?" "Is that so?" | "What?" *(sharp)* "Oh, really?" |
| Thinking | "Hmm..." *(thinking it over)* "Let me see." *(serious, focused)* | "Hmm..." *(thinking)* "Let me see." | "Hmm..." *(thinking)* "Let me consider." | "Hmm..." *(thinking)* "Let me think." |
| Agreeing | "Fine." *(giving in)* "Obviously." *(proud)* | "Fine." *(grudging)* "Yeah, yeah." | "Very well." "You may." | "Fine." *(through her teeth)* "If I must." |
| Leave it to me | "Leave it to me." *(confident, brisk)* "Move. I'll do it." *(bossy, sure of herself)* | "Give it here." "Move over." | "Allow me." "Watch and learn." | "I'll do it." "Watch me." |
| Refusing | "No way!" *(sharp)* | "Not a chance." | "Out of the question." | "Never!" |
| Calling out | "Hey." *(casual)* "Hey, you!" *(sharp, wanting attention)* | "Oy." "You there." | "You there!" "Ah, there you are." | "Hey!" "You!" |
| Pleased | "Heh." *(a small, pleased laugh)* "Not bad." *(trying to hide a smile)* | "Not bad." *(grudging)* "That'll do." | "Splendid." "You're learning." | "Hah. Good." "That's better." |
| Laughing | "Haha!" *(a laugh that slips out)* | "Heh heh." *(chuckling)* | "Ho ho ho!" *(laughing)* | "Ha ha ha!" *(laughing)* |
| Thankful | "I-it's nothing!" *(flustered, voice cracking)* "Th-thanks." *(embarrassed, very small)* "For me? Hmph." *(touched, hiding it)* | "You shouldn't have." *(touched, hiding it)* "Hmph. Thanks." "What's this for?" *(suspicious)* | "How thoughtful." "At last." "For me? Naturally." | "You can't buy me." "Thanks... I guess." *(reluctant)* "What's the catch?" |
| Flustered | "W-what?!" *(flustered)* "I-I mean..." *(flustered, looking for words)* | "Wh-what?" *(embarrassed)* "N-none of that." *(embarrassed)* | "W-well! I never!" *(flustered)* "I b-beg your pardon?" *(flustered)* | "Wh-what?!" *(flustered)* "Sh-shut up!" *(flustered)* |
| Annoyed | "Hmph." *(an offended huff)* "Ugh." *(fed up)* | "Bah!" "Here we go again." | "How tiresome." "Must I do everything?" | "Ugh." *(annoyed)* "Oh, please." |
| Angry | "Enough!" *(furious)* | "Enough!" *(furious)* | "Silence!" *(furious)* | "That's enough!" *(furious)* |
| Surprised | "What?!" *(shocked)* "Oh!" *(a small gasp)* | "What?!" *(shocked)* "Well, I'll be." | "Good heavens!" "Oh!" *(surprised)* | "What?!" *(shocked)* "No way." |
| Worried | "Um..." *(unsure, quiet)* "But..." *(worried)* | "Hm..." *(worried)* "Careful." | "Oh dear." *(worried)* "This won't do." | "Wait..." *(worried)* "This is bad." |
| Sighing | "Haah..." *(a long, weary sigh)* | "Haah..." *(a weary sigh)* | "Haah..." *(a weary sigh)* | "Haah..." *(a weary sigh)* |
| Sad | "Oh..." *(quiet, sad)* | "Ah, well..." *(sad, quiet)* | "What a pity..." *(sad, quiet)* | "Whatever..." *(hurt, quiet)* |
| Scared | "N-no..." *(frightened, voice shaking)* | "S-stay back!" *(frightened)* | "G-guards! Guards!" *(frightened)* | "S-stay back!" *(frightened)* |
| Hello | "What? I'm busy." *(annoyed, secretly glad)* "Oh. You again." *(cool, then softer)* "H-hi." *(caught off guard, flustered)* | "What now?" "Shut the door." "Oh. It's you." | "You're late." "Ah. My tea?" "You may come in." | "Back again?" "I still won't bow." "What do you want?" |
| Given a job | "Fine! I'll do it." *(offended, with a huff before the first word)* "It's not for you!" *(too loud, too fast, defensive)* "Must I?" *(haughty, not really against it)* | "Again? Fine." "My poor back." "Somebody has to." | "Me? Work?" *(astonished)* "I shall supervise." "Just this once." | "Fine! Happy now?" "This changes nothing." "I won't enjoy it." |
| Sent on a quest | "Me? Well, obviously." *(haughty, pleased)* "W-whatever!" *(flustered)* "Don't slow me down." *(cocky, brisk)* | "Too early for this." "I'll get my boots." "Let's get it over with." | "You carry the bags." "Is my carriage ready?" "Do keep up." | "Finally, some air." "Aren't you afraid I'll run?" "Give me a sword." |
| Attack | "Hah!" "Yah!" "Hyah!" | "Hah!" "Hrah!" "Hyah!" | "Hah!" "Ho!" "Hyah!" | "Hah!" "Yah!" "Raah!" |
| Attacking | "Take this!" "Here I come!" | "Out of my way!" "Take that!" | "Have at you!" "Know your place!" | "Come on!" "Eat this!" |
| Hurt | "Ngh!" "Agh!" "Gah!" | "Ngh!" "Argh!" "Gah!" | "Ngh!" "Argh!" "Oof!" | "Ngh!" "Agh!" "Gah!" |
| Knocked out | "This isn't... over..." | "Told you... so..." | "Fetch... my doctor..." | "I won't... kneel..." |

Hear them: https://claude.ai/artifact/FcBcK6gW4qDBqBZcP5Ddnz

## 9. Recording

1. **Write** the set in E-0749 `sets.txt`: `## name | man`, then a row a kind, `Kind | words [direction] / words`.
2. **Check:** `python3 sets.py` counts the kinds and clips and finds words used twice in a set.
3. **Make the voice:** `python3 sets.py voices`. The id is kept in `raw/sets/voices.json`.
4. **Record:** `python3 sets.py send`, a few minutes later `python3 sets.py get`.
5. **Listen by code:** length, silence, the words heard (E-0747 [`check.py`](../../experiments/E-0747-gemini-voices-against-openai-s-and-how-far-they-can-be-pushe/check.py)). *Claude's bounds:* a clip under 0.2 s, or a noise over 2 s, is asked for again. A second Gemini judges words, not noises: it writes "[laughter]" for a shout.
6. **Loudness** is set when the clips are made ready for the game (section 10).
7. **Show the designer** a few sets of every batch.

**The requests.** The key is `GEMINI_API_KEY` in `.env`; address `https://generativelanguage.googleapis.com/v1beta/`.

```
POST voices                                          (a voice from its description)
{"store": true, "voice": {"model": "gemini-3.8-flash-tts", "type": "prompted",
  "display_name": "grump-man", "gender": "male", "language_code": "en-US",
  "prompted": {"input": "A man in his fifties with a gravelly, gruff, grumbling voice, ..."}}}

POST models/gemini-3.8-flash-tts:batchGenerateContent     (one request a clip)
{"contents": [{"role": "user", "parts": [{"text": "Ngh!", "speechMetadata": {"style": "hit by an enemy"}}]}],
 "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig":
   {"prebuiltVoiceConfig": {"voiceName": "voice_..."}}}}}
```

Leave `speechMetadata` out where there is no direction. Whole code: E-0747 [`gem.py`](../../experiments/E-0747-gemini-voices-against-openai-s-and-how-far-they-can-be-pushe/gem.py), E-0749 [`gbatch.py`](../../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/gbatch.py), [`sets.py`](../../experiments/E-0749-the-voices-of-v6-which-noises-and-how-every-personality-soun/sets.py). Google's guide: https://ai.google.dev/gemini-api/docs/speech-generation

## 10. Into the game: Ogg

**Decided (point 3905): the game plays Ogg Vorbis, quality 5, one channel, 24 kHz.** The WAVs from Google are the masters: never played by the game, never changed.

- **Why Ogg:** Godot plays it as it is. A clip is 13 KB in place of 73: all 377 sets take about 250 MB, not 1.4 GB. Quality 3 would save 45 MB more, not worth a risk; Opus is smaller still, but Godot has no player for it of its own.
- **Where:** the assets repo, `v6/voices/<set>/<kind>-<n>.ogg` (`grump-him/hello-2.ogg`; a thrall's set begins with `thrall-`), linked into every folder as `v6/voices`. `index.json` there gives each set its archetype, its gender and the words of each clip. A set that is not in it is not recorded yet: the game stays silent.
- **How:** `python3 tools/voices/to_ogg.py` makes every finished set that is new or was recorded again (34 sets a minute), names after it only those. For each clip it
  1. cuts the silence at both ends (0.02 s stay before, 0.08 s after), with a tiny fade so nothing clicks;
  2. sets the loudness: a plain word at −18 LUFS for everybody, since Google's voices lie up to 11 dB apart. A kind keeps its place beside a plain word: sad −3, worried and sighing −2, a shout +2, a blow +3. So people are equally loud and a sad word is still quieter than a shout. Peaks stay under −1 dB, and nothing is raised by more than 14 dB (it would lift the hiss);
  3. writes the Ogg, reads it back and checks length, loudness and clipping.

**The procedure, each time new sets are recorded:**

1. `python3 tools/voices/to_ogg.py`; it must say "0 at fault".
2. Commit and push in `~/airaider/assets`.
3. The other folders share the one copy on this machine: they see new clips at once, the first time after a `git pull` (it makes the link).
4. When all 377 are in: the WAVs to Google Drive with the `cleanup` skill (set `v6-voices-wav`), a row in [archive.md](../archive.md).

*The loudness numbers are Claude's, taken from the first 34 sets; nobody has heard them in play yet. To change them: `KIND` and `LOUD` in the tool, then `--again`.*

## 11. Everybody else

**Which noises the enemies and the curio people make is the designer's (31 December 2026, point 4101); the numbers are Claude's proposal (point 4082, [E-0770](../../experiments/E-0770-the-voices-of-everybody-but-mercs-and-thralls-envoys-enemies/README.md)); what carries a point number is settled.** What sections 2, 3, 5, 6, 7, 9 and 10 say holds here too. Counts and prices: `count.py` there. The to-dos on a page: https://claude.ai/artifact/8DN3hnsfrR5c9d9N5bCfxY

| Who | Voices | Clips each | Clips | Where they are heard |
|---|---|---|---|---|
| **Envoys** (B39) | 18: nine factions, him and her | 30 | 540 | their faction's page; a faction quest's start |
| **Enemies** (B36) | 58 | 7 | 406, and 8 falls | a fight's opening |
| **People at curios** (B41), *done* | 12, the mercs' | 6 | 72 | when the squad's check on them passes or fails |
| **All** | **76 new ones** | | **1,026** | about $2.55 at the prices of January 2027 |

**The order:** envoys, enemies, curios. Google lets about 100 voices a day be made for everybody together, so each voice here moves one of the mercs' and thralls' (B18) back by one place: pilots whenever they are wanted, the bulk after B18.

### Envoys

- **One voice for a faction's four men, one for its four women:** the eight share one personality (E-0725). It is the faction's card in [factions.artifact.html](factions.artifact.html), `personality` and `says`; never `voice`, `form` or `line`, which are the paper's.
- **The greeting on their page** (points 3865, 3881, FT-178): ten clips, five for favour under 10 and five from 10 on, one at random over whichever greeting is shown.
- **At a quest's start** each of their lines opens with one short noise, as a merc's does (FT-178: "envoy should also have grunts for when they give the quest starting dialogues"; it came after point 3881 and replaces its "nothing else is heard"). The kinds are section 4's, only those an envoy needs: about 20 clips.
- **First Haiku reads the 6,300 lines** for their expression (E-0725 `openings.jsonl`; the way: E-0754 `expr.py`), about $0.20 on the subscription. What it finds says which kinds to record.
- **An accent only where the person is made of it** (section 5, rule 3): the Isles' pirate.

### Enemies

Of the 4,608 enemies, **2,710 are people** (bandits, knights, elves, orcs ...), **677 are monsters in human shape** (ghosts, zombies, demons, imps, big brutes), **1,221 are animals and things.**

**An enemy speaks once a fight, as it opens (point 4101):**

| Noise | Clips | When |
|---|---|---|
| **Battle cry** | 4 | The fight opens: the first enemy |
| **Threat** | 3 | The boss's fight opens: the boss, in words, **in place of the battle cry** |

- **Nothing else has a voice** (point 4101): no big blow, no hurt; a hit is heard by the weapon and what they are made of ([sound.md](sound.md), "struck", done).
- **The fall is a sound effect, shared by kind, never a sentence** (point 4101): a skeleton simply falls apart. Creatures: one for each of the 21 kinds of cry. *Claude's:* people share about four men's and four women's wordless cries, recorded here, since a human noise is never a sound effect (point 3928).
- **REJECTED (point 4116): words and threats. Enemies make monster cries only ("Raaaah"), no words;** whether by Gemini or from recorded sound effects waits for the designer's ear: https://claude.ai/artifact/5ZnTVMPTjL6NGJZB5KEHM8. What this section says below of enemies' voices, words and counts is void until then; make nothing in bulk.
- **Voices** *(Claude's proposal)*: one man's and one woman's for each of the 24 enemy types with at least 20 people, and for ghost, zombie, demon, imp and brute: 58. One is enough, since only one enemy speaks a fight. The 72 people of the other types borrow from the type nearest to them.
- **Animals and things** open with their kind's library cry, the boss too: Gemini is made for speech.
- **The words fit any quest:** "You die here.", never what the quest is about. The type is in the voice and the manner: soldiers call orders, fae laugh, the ensorcelled are blank.
- **Written from** the type's row in [enemy-types.md](enemy-types.md), never from the name alone. Bigger is lower, as now.
- **Tried already** (E-0748): an orc with twelve noises, a goblin with eight.
- **Sounds still missing:** v6 has no cries or falls of its own. v5's are 15 kinds with one cry and one "hurt" each; cat, dog, horse, small animal, frog and sea creature have none.

### People at curios

- **1,457 curios are people,** and 721 of them have a second person of the other sex. They have no written lines (point 3963): **only grunts, no words** (point 4101).
- **One grunt, when the check is over** *(Claude's from here)*. What is at stake says which, so no AI has to choose:

| Grunt | Clips | When |
|---|---|---|
| **Glad** ("Heh!") | 2 | It passes: they join us (360 curios), or give or help (264) |
| **Calmed** ("Hm.") | 2 | It passes: they were a danger (473) |
| **Grumble** ("Hmph!") | 2 | It passes and they are our captive (360); or it fails |

- **Done (point 4107): twelve voices of mercs still kept at Google,** two for each of six manners (frightened, gruff, sly, jolly, haughty, gentle), with 72 new grunts: E-0770 `curios.txt`; in the game's folder as `v6/voices/curio-<manner>-<him|her>/<glad|calmed|grumble>-<1|2>.ogg`.
- **Who gets which:** `curio-voices.json` there, by the curio's picture (`q001-c2-3-2`: `["haughty", "him"]`); its second person has the same manner and the other sex. A new curio: add it to the tables, delete the last file of `raw/assign`, `python3 assign.py`.
- **Animals at curios** keep the library's cries.

### Cheers: nothing to record

As the squad marches out, and at a new Prestige tier, **they laugh** (point 4101): the game plays the **Laughing** clip of a few of those who are there, one shortly after the other *(how: Claude's)*.

### Nobody speaks

The calendar, goals, menus, the opening story, the stories in the paper, clients who are ordinary people: text only.

## 12. Still open

- **All 383 sets are written** (2026-12-30; E-0751 `sets/`, with E-0749 `sets.txt`, E-0751 `table.txt` and `full.txt`; to read: tab "All texts" of the page) and being recorded (point 3885), 132 done by 31 December; Google allowed about 95 new voices that day. Checked by code (`write.py all`), by a fresh reader against the real lines of E-0684 (`sense.py`) and by a guesser without the names (`guess.py`: 369 of 379 right at once).
- **A voice for one merc, made in the game's menu** and paid from the AI credit (C43): Gemini too *(Claude's reading)*.
