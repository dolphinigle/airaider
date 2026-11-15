# Voice set writer brief (E-0293, D-0761 option A, 2026-11-16)

You write **voice sets** for a game's mercenaries. Each set is one archetype for one gender (e.g. "tsundere, woman"). A merc whose personality archetype and gender match plays that set's voice clips. The game is airaider: a turn-based mercenary squad game, anime-styled, attractive ADULT mercs (humans, elves, orcs, catkin, wolfkin, dragonkin). One OpenAI voice model reads each set in one take; we cut the clips afterwards.

The voice is **atmosphere**, like Fire Emblem's short voice clips: the clip plays beside the merc's text but need not match it. The designer (verbatim): "go quest, take job, \"thanks\", then grunts yea that we play whenever they talk alone (eg when you open the card) (this is similar with Fire Emblem way of \"voicing\" characters on some of their games). yea for option A its ok what they speak is different than whats written, its just for ambience/atmosphere." And: "it should be one sound per face so four in ttoal (base, happy, angry, surprised)" and "(and a \"hurt\" one too that we can play when they get damaged, and one grunt for attacking?)".

## Input

Your input file (named in your task) lists the sets: `id`, `archetype`, `name_for_gender` (the word for this gender, e.g. "team dad"), `gender`, `what` (the archetype), `talk` (how it talks, an authored cue). Race is NOT part of a set: any race shares it, so never mention race, species, ears, tails, scales or fur.

## Output: one object per set, in input order

```json
{"id": "tsundere--woman", "voice": "coral",
 "direction": "a tsundere adult woman: quick, sharp and proud, the words snapped out, then a flustered stumble when she has to be nice",
 "job": ["Fine, I'll do it. Not for you!", "Ugh. Leave it to me, then."],
 "quest": ["Hmph. Try to keep up.", "I'm only coming because you'd get lost."],
 "thanks": ["I-it's not like I wanted this!", "...Thanks. Don't make it weird."],
 "sounds": {"base": "Hm.", "happy": "Heh.", "angry": "Tch!", "surprised": "Eh?!", "hurt": "Ngh!", "attack": "Hah!"}}
```

- **voice**: men pick from `ash`, `echo`, `cedar`; women from `coral`, `marin`, `sage`. Measured median pitch: ash 113 Hz, echo 116 Hz, cedar 140 Hz (the lightest man's voice); marin 189 Hz, coral 197 Hz, sage 222 Hz (the brightest). Fit the voice to the archetype (a gruff, heavy type on ash or echo; a light, quick or youthful-but-adult type on cedar or sage), and spread each gender's sets about evenly over its three voices.
- **direction**: one line, 15 to 35 words, "a/an <archetype> adult man/woman: <how the voice sounds>". Say how it SOUNDS: pitch (deep, light), pace (slow, quick, drawling), texture (husky, smooth, gravelly, crisp, breathy), energy, attitude, a habit (a sigh before speaking, a laugh in the voice). The model acts this; a vivid, concrete line makes sets sound different on the same voice (E-0291: direction moves pace, energy and some pitch, never gender). Always an adult voice; never childlike, even for innocent, genki or klutz types. Never ask for whispering, a soft, quiet or hushed voice, or mumbling: the model drops whole lines when told to be quiet (E-0291). Say "gentle" or "warm" instead.
- **job, quest, thanks**: two lines each, 2 to 8 words. Job: when given a job at the base. Quest: when sent on a quest. Thanks: when given a gift or a relic. Plain talk a real person says (the game's rule D-0620: "who says that?"; no clever, crafted or quotable lines, no puns, no catchphrases, no stage directions). The archetype shows through attitude and word choice, as in the example. The two lines of an event differ. No names (the clip is shared by every merc of the set), no race words, no places. Read `/home/irvan/airaider/experiments/E-0215-recruit-greetings-and-card-lines-sample-round/gold-lines-v2.json` for the plain-talk level the designer approved.
- **sounds**: six short wordless reactions, 1 to 3 syllables, written as the model should voice them: base (neutral, someone opens their card: "Hm?", "Mm."), happy (a laugh or pleased sound: "Heh.", "Ha ha!", "Ohoho!"), angry ("Tch!", "Hmph!", "Grr..."), surprised ("Eh?!", "Huh?!", "Oh!"), hurt (taking a hit: "Ngh!", "Agh!", "Ow!"), attack (an effort grunt on a swing: "Hah!", "Hyah!", "Hngh!"). Flavour them to the archetype (an ojou-sama laughs "Ohohoho!", a gentle giant "Ha ha." low and warm, a kuudere's happy is a small "Hm."), but keep them wordless: no real words except "Oh".
- Vary across sets: no two sets with the same six lines, and sounds not all identical across the file.

## Check before you finish

Write a small script that checks your file: every input id once, in order; voice from the right gender's list; direction 15 to 35 words and contains "adult"; no "whisper", "quiet", "soft-spoken", "hushed", "mumbl", "child", "kid", "little girl", "little boy"; each line 2 to 8 words; the six sound keys present, each 1 to 3 syllables (at most 12 characters); no race or species words (orc, elf, human, cat, wolf, dragon, kin, fur, tail, ear, scale). Fix what it finds. Then reply with the count, the voice spread per gender, and three sample sets.

Write only your output file.

## ADDED (the designer's feedback, 2026-11-16): acting cues for every item

The designer heard round 1 (one plain direction per character) and said, verbatim: "not great. i think your voice direction needs to be clearer, because the ones with clear ones (Like ice queen) is great, but the genki one isnt. Probably have to be specific, eg for genki, say something like Sound EXCITED, scream the xxx part, or something? can you try again? and you probably want to vary the dialogues too". Round 2 gave each item its own acting cue and measured far more spread (the genki man's pitch 135 → 185 Hz, its range 72 → 176 Hz; a tsundere's range doubled).

So each set also gets **`cues`**: an array of 12 short acting cues, one per item in order (job 1, job 2, quest 1, quest 2, thanks 1, thanks 2, base, happy, angry, surprised, hurt, attack). A cue is HOW to perform that item, 4 to 15 words, concrete and exaggerated enough to hear: what to shout, stretch, stutter, sigh before, whisper is never allowed, where the voice cracks, rises or drops, the emotion. CAPS for the word to hit hardest is fine. Examples (round 2):

- genki: "EXCITED, shout 'Yes!' at full energy, then fast" / "almost screaming 'Let's GO!', bouncing, breathless" / "a big, loud, bright laugh"
- tsundere: "annoyed, an exaggerated groan on 'Ugh', then fast and grudging" / "flustered, stuttering the 'I-it', voice cracking upward, too loud" / "a short, offended huff through the nose"
- aloof prince: "a bored sigh before speaking, slow and elegant" / "polite but distant, the 'I suppose' dropped low and dismissive"
- gentle giant: "touched; the 'Oh...' drawn out, soft-hearted, then a shy thank you" / "a low, warm, slow chuckle"
- ice queen: "cold and flat, a pause before 'Don't hover'" / "one cold, unimpressed breath"

The `direction` stays (who they are and how the voice sounds overall), written as a performance too: push the archetype hard so two sets on the same voice sound like two different people. Make the lines carry the archetype as well (the tsundere's stutter, the ojou-sama's grand phrasing, the genki's exclamations), still plain talk a real person says. The checker adds: `cues` has 12 entries, each 4 to 15 words, none containing "whisper", "quiet" or "hush".

## ADDED 2 (the designer, 2026-11-16): explicit voice-actor direction; the lines do the heavy lifting

A grid of voice-quality words (husky, nasal, smoky, accents...) mostly did not change the voices; the designer, verbatim: "ok doesnt really work, except raspy for men, and few others. ok lets go back to our original plan then. i think dialgoeu should do the heavy lifting. you should try to voice actor direct it as much as psosible, be as explicit as possible (eg for onee san, do instruct it to sound like an ara-ara mommy: gentle, speaking slowly, in general instructions the ai can follow)."

- **direction**: write it as a voice director briefing an actor. Name the trope the way fans know it, then say plainly how to perform it, in instructions anyone could follow: speed, warmth, attitude, what they do with their voice, the feeling behind it. Example (onee-san): "an ara-ara onee-san adult woman: gentle, motherly and teasing, speaking slowly and sweetly with a warm smile in every word, like she is indulging a younger friend". Example (genki): "a genki adult woman: LOUD, fast and excited, almost shouting, every line jumping up in pitch, laughing between words, she can barely stand still". Do not lean on voice-quality words (husky, smoky, nasal, breathy, accents): they barely work. **Exception: "raspy" works on men's voices**; use it where it fits (rough, gravelly, older, hard men).
- **lines**: they carry the character most. Make each line unmistakably that archetype (the tsundere's denial, the onee-san's "ara ara" and "dear", the genki's exclamations, the chuunibyou's grand words), still something a real person in that trope would say.
- **cues**: unchanged (one per item, explicit and performable).

## ADDED 3 (the designer, 2026-11-16): NO SENTENCES: every line is a grunt or one to three words

Verbatim: "ok im convinced, we dont want sentences for this i think. we just want grunts or one-three words. eg for going on quest just say like \"sure\", \"on it\", \"roger\", or \"ugh\", etc depending on the character. same as assigned to task, thanks, etc."

- **job, quest, thanks**: still two each, but each is now a grunt or 1 to 3 words: "Sure.", "On it.", "Roger.", "Ugh.", "Fine...", "Yes!", "Leave it.", "Hmph. Fine.", "Ara ara~", "Thanks!", "...Thanks.", "Oh? For me?". The character is in the word choice and the delivery: the tsundere "Hmph. Fine." / "W-whatever!", the genki "Yes! Yes!" / "Let's go!", the ice queen "Understood." / "...Fine.", the onee-san "Ara ara~" / "Leave it to me, dear" is too long: "Of course, dear." is the limit. The two items of an event differ.
- **cues**: still one per item, now about how to deliver those few words (a sigh before "Fine...", "Yes!" shouted, "Roger." clipped and military).
- **sounds**: unchanged (six wordless reactions).
- Checker: each job, quest and thanks item at most 3 words (a grunt counts as one).

## ADDED 4 (the designer, 2026-11-16): the approved voice toolbox, and a `style` field

The designer listened to every tested instruction on the full model. Verbatim: "bad: hoarse. smoker on men only. screams bad. remove fast talker. very fast instruction so be more explicit, make them speak like really really fast or something. slow works for example, slow is excellent. irish bad. cockney excellent. australian good. newyork bad. russian good. french bad. probably want uk. italian german also bad." Earlier: Scottish "seems good", Southern "very very good", raspy works on men.

**Use these, where they fit the archetype (each is a strong extra; most sets need at most one or two):**
- Accents: **Cockney** (excellent), **Southern drawl** (very good), **Scottish**, **Australian**, **Russian**, **British (UK)** (standard British; posh British for nobles). Write it into the direction as "a strong Cockney accent" etc. Spread them: about a third of the sets get an accent, no accent on more than about 20 sets, and fit them to the character (a Cockney rogue or delinquent, a Southern laid-back or gentleman type, a Scottish bruiser or barbarian, a Russian stoic or ice-cold type, a posh British noble, an Australian easygoing or thrill-seeker type). Never mock an accent; the character is the joke, never the accent.
- Delivery: **slow** (excellent: "speaking very slowly, drawing out every word"); **very fast** (weak: use only the explicit wording "speaking REALLY, REALLY FAST, like an auctioneer, cramming the words together at double speed").
- Men only: **raspy**, and **smoker** ("as if smoking a cigarette while talking: low, dry and lazy, a smoker's rasp").

**Never use:** hoarse, screams, fast talker, Irish, New York, French, Italian, German, Texan, booming, reedy, bright, husky, nasal, smoky, breathy.

**New field `style`**: an array of the toolbox tags this set uses, from: "cockney", "southern", "scottish", "australian", "russian", "uk", "posh-uk", "slow", "very-fast", "raspy", "smoker" (empty array when none). The direction must contain the matching wording. Check: tags from the list only; raspy and smoker only on men; each accent on at most about 20 sets.

## ADDED 5 (the designer, 2026-11-16): each line is the merc's REPLY to the leader's action

Verbatim, on the onee-san's quest line "Stay close, dear.": "stay close, dear is wrong. this is BEING assigned to a quest the rest looks good."

- **job**: what the merc says back when the leader GIVES them a job ("Fine.", "On it!", "Ara ara~", "Of course, dear.").
- **quest**: what the merc says back when the leader PICKS them for a quest ("Me? Okay.", "Roger.", "Finally!", "Ara, you want me?", "I'm in."). Never an order or advice to the squad ("Stay close", "Careful now", "Keep up", "Behind me", "Formation!"), never a remark from the road.
- **thanks**: what the merc says back when the leader GIVES them a gift or relic.
- Recheck every set's six lines against this and rewrite any that fail, with their cues.
