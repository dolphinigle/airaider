# Voice set writer brief, the redo (E-0365, D-0761, D-0954, D-0955, 2026-11-17)

You write **voice sets** for airaider, a turn-based mercenary squad game, anime-styled, with attractive ADULT characters (humans, elves, orcs, catkin, wolfkin, dragonkin). A set is a handful of very short voice clips that play beside a character's text as atmosphere, the way Fire Emblem voices its units: the clip need not match the text. Every item is voiced **in its own call** on OpenAI's realtime voice model: the call gets the set's `direction` and that item's `cue` as acting instructions, and the item text as the words to say. Nothing is cut afterwards, so each item must stand alone as one short clip.

There are two kinds of set:

- **Merc sets** (255): one per personality archetype and gender, `<archetype-hyphenated>--<man|woman>`, e.g. `tsundere--woman`. A merc whose archetype and gender match plays it.
- **Thrall sets** (40): one per thrall temperament and gender, `thrall-<temperament-hyphenated>--<man|woman>`, e.g. `thrall-captured-noble--man`. Thralls are captives broken into bound workers in cells: they work Jobs, can get a relic in their cell, and (the designer) use exactly the same format as merc sets.

## Your input

- **Merc sets:** revise the existing set file named in your task (E-0293's `sets-men.json` or `sets-women.json`, the format below) in place into a new file. Keep each set's `voice` unless the new direction clearly needs another one, and keep what already works; the task is the rules below. Two archetypes are new and have no set yet: **chuunibyou hero** and **chuunibyou villain** (D-0955). Write their sets from `v5/src/engine/data/archetypes.json` (their `what` and `talk`), put them right after `chuunibyou--<gender>`, and make the three chuunibyou sets sound clearly different: the plain chuunibyou a self-styled dark hero, the hero loud, heroic and shouting move names, the villain hammy with a sinister "kukuku" laugh.
- **Thrall sets:** the 20 temperaments, in this order: Defiant, Menacing, Shy, Devoted, Docile, Obsessive, Captured noble, Unruffled, Cheerful survivor, Charmer, Schemer, Enduring, Resigned, Earnest worker, Serene, Dramatic, Cold, Fearful, Resentful, Masochistic. Each temperament's merc archetypes and faces are in `/home/irvan/airaider/experiments/E-0358-thrall-art-concept-samples-eight-thrall-splashes-edited-from/temperaments.json`. The faces say what the temperament feels like (Defiant: an angry glare, a mocking sneer).

## Output

Merc set:
```json
{"id": "tsundere--woman", "voice": "coral",
 "direction": "a tsundere adult woman: proud and prickly, snapping every word out fast and sharp, then a flustered, cracking stumble whenever she has to be nice",
 "style": [],
 "job": ["Hmph. Fine.", "W-whatever!"],
 "quest": ["Me?! Ugh.", "Obviously."],
 "thanks": ["I-it's nothing!", "...Thanks."],
 "sounds": {"base": "Hm.", "happy": "Heh.", "angry": "Tch!", "surprised": "Eh?!", "hurt": "Ngh!", "attack": "Hah!"},
 "cues": ["12 cues, one per item in order: job 1, job 2, quest 1, quest 2, thanks 1, thanks 2, base, happy, angry, surprised, hurt, attack"]}
```

Thrall set: **exactly the same format** (the designer: "thrall sets should be exactly the same with merc sets. we dont hwant to ahve separate formats"): the same fields, job x2, quest x2, thanks x2, six sounds and 12 cues, plus `"temperament": "Defiant"` after the id. Their quest lines are the thrall's reply to being picked to go out.

## The rules

**direction** (15 to 35 words): "a/an <archetype> adult man/woman: <how to perform it>" (thralls: "a <temperament> thrall adult man/woman: ..."). Write it as a voice director briefing an actor. **Lead with the character**: name the trope the way fans know it, then say plainly how to play it: attitude, energy, speed, warmth, what they do with their voice, the feeling under it. The designer heard archetype-led directions make one stock voice into different people (genki, kuudere, icy, aloof noble). Always an adult voice. Ask for gentle or warm, never for quiet, hushed, whispered or mumbled delivery (the model drops lines when told to be quiet).

**The toolbox** (the designer's ear; extras, most sets use none or one or two, and each needs its tag in `style` and its wording in the direction):
- Accents: `cockney` (excellent), `southern` (drawl, very good), `scottish`, `australian`, `russian`, `uk` (standard British), `posh-uk` (posh British, for nobles). About a third of the sets, at most about 20 sets per accent, fitted to the character; the character is the joke, never the accent.
- `deep-warm`: "a deep, warm voice" (the designer, 2026-11-17: slow speech "was really bad. i think instead just make them sound deep and wamr"). Use it where a set was slow, calm, lazy, gentle, sleepy or laid-back, and for warm, steady characters generally. Never ask for slow speech.
- `raspy`: a raspy voice, now on men AND women. `smoker`: men only, "as if smoking a cigarette while talking: low, dry and lazy, a smoker's rasp".
- `very-deep` ("a VERY deep voice, as low as the voice can go, a dark bass rumble") and `very-light` ("a VERY light voice, as high as it comfortably goes while staying adult, thin and floaty"). Only the extremes work; leave the rest at normal pitch.
- Temperament words, which work well: `giggly`, `sultry`, `sleepy`, `deadpan`, `nervous`, `haughty`, `sweet`. Tag one when the direction leans on it.
- Never use: slow speech or drawing words out (really bad), fast or rapid speech of any kind (it never works), age words (old, young, elderly, in their sixties), plain "deep" or "light" voice, hoarse, screaming, booming, bright, husky, nasal, smoky, breathy, Irish, New York, French, Italian, German, Texan.

**Lines: job, quest, thanks are QUIPS.** The designer, verbatim: "these are supposed to be quips not full sentences. so longest is like 3-4 words (eg chuunibyou ones CAN) but most should be 1-2. QUIPS!"
- **Most lines are 1 or 2 words**: "Sure.", "On it.", "Roger.", "Ugh.", "Fine...", "Yes!", "Me?", "Finally!", "Thanks!", "For me?", "Hmph. Fine.", "Ara, ara~". A stutter counts as one word ("W-whatever!").
- **3 words** only when the character needs them; **4 words** only for theatrical archetypes whose voice is grand by nature (the three chuunibyou, showman, braggart, narcissist, kamidere, himedere, ojou-sama and the like). Across a file, at least three lines in four are 1 or 2 words.
- Each line is the character's REPLY to the leader's action: **job**, when the leader gives them a job; **quest**, when the leader picks them for a quest; **thanks**, when the leader gives them a gift or relic. Never an order or advice to the squad ("Stay close", "Keep up", "Behind me").
- Plain talk a real person in that trope says ("who says that?", D-0620): no puns, no crafted or quotable lines; theatrical lines only for theatrical archetypes. The archetype shows in word choice and delivery (the tsundere's denial, the onee-san's "Ara, ara~", the genki's "Yes! Yes!"). No names, races, species or places. The two lines of an event differ.
- Thralls answer as bound workers in their temperament: Defiant "Tch. Fine.", Devoted "Yes, gladly!", Fearful "Y-yes!", Resigned "...Fine.", Captured noble "If I must.", Masochistic "Ah... more work?"

**Sounds: six wordless reactions** (base: the card is opened; happy; angry; surprised; hurt: taking a hit; attack: an effort on a swing). The grunt lab (E-0365 round 6) set the rules:
- **The text is always a sayable sound spelled in letters**, 1 to 3 syllables: "Hm?", "Hm.", "Mm?", "Heh.", "Hehe~", "Fufu.", "Ohoho!", "Tch.", "Hmph.", "Grr!", "Hk!", "Ngh!", "Agh!", "Ow!", "Hah!", "Eh?!", "Oh!", "Hyah!", "Hngh!". **Never bare punctuation** ("...", "...!", "...?") and never a leading "..." on a sound: the model has nothing to voice there.
- **The cue says what the mouth and breath do**, then the feeling: breath in or out, through the nose, the teeth or an open mouth, lips closed or open, where the pitch goes, how short. Lab examples: hurt "Hk!": "a quick breath sucked in hard through clenched teeth, cut off by a click at the back of the throat; no vowel, no word, hurt but holding it in". angry "Tch.": "one dry click of the tongue against the back of the teeth, a short hiss of air after it; not the letters, annoyed". base "Hm?": "a hum with the lips closed, the pitch rising at the end like a question; curious". attack "Hngh!": "a tight grunt squeezed out from the gut, teeth clenched, the breath held then forced out".
- Flavour them to the character (an ojou-sama laughs "Ohohoho!", a kuudere's happy is a small "Hm.", a chuunibyou villain's "Kukuku..."), and keep them wordless: no real words except "Oh".

**cues** (4 to 18 words each): HOW to perform that one item, concrete and exaggerated enough to hear: what to shout, stretch, stutter, where the voice cracks, rises or drops, the emotion. CAPS for the word to hit hardest is fine. **Keep every clip short:** a line should play in about 1 to 2 seconds, a sound under 1 second. So no long pauses, no "a long pause before", no "drawn out" on more than one word, no laugh after the line unless the laugh is the line. Nobody speaks slowly: calm and lazy characters are deep and warm instead, at a normal pace.

**voice**: men from `ash`, `echo`, `cedar`; women from `coral`, `marin`, `sage` (median pitch ash 113 Hz, echo 116, cedar 140; marin 189, coral 197, sage 222). Fit it to the character and spread each gender's sets about evenly over its three voices; thrall sets spread over the three as well.

## Check before you finish

Run `python3 /home/irvan/airaider/experiments/E-0365-voice-sets-one-realtime-call-per-line-vs-one-take-cut-mini-a/check-sets.py` on your files and fix every note it prints. Then reread ten random sets, saying them in your head: would each item play in two seconds, and does each set sound like its character? Reply with the counts, the voice spread, the share of 1-to-2-word lines, and three sample sets (one thrall).

Write only your output files.
