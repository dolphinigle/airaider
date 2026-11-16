# E-0358 cold read: the eight thrall edit prompts

A zero-context read of `prompts/*.txt`, read as the image model sees each one: the prompt text plus one reference sheet (an earlier splash and four portraits in another outfit, with weapons). No API calls and no file edits.

## Shared text (all eight prompts)

### Contradictions and ambiguities
1. **"Leave the reference's outfit ... gear out entirely" against leftovers from the old outfit.** Six prompts bring back a piece of the old outfit: "his old cornflower-blue coat", "his old waist cloth", "her old white headcloth", "the little red ribbon still in her curls", "one gold ring still", "village-fair ribbon still tied". The model has to guess which old item to keep, and it may keep more of the old outfit (sleeves, trim, a belt) or drop the keepsake. Fix: name the keepsake in the opening line: "Leave the reference's outfit, armour, weapons and gear out entirely, except the one keepsake the Subject names; dress and equip them only as the Subject below says."
2. **"Vivid saturated colors" against undyed palettes.** The palettes are undyed linen, sackcloth, grey-brown and oatmeal. The model will either brighten the rags (clean cream turns white or yellow) or ignore the palette. Fix: "Vivid saturated colors on skin, hair, eyes and the one colored keepsake; the clothes stay their dull undyed tones."
3. **"Glossy highlights" also falls on the restraints.** This reads as glossy metal or leather collars, the look the brief rules out. Fix: "glossy highlights on skin, hair and eyes; the iron is dull, pitted and matte."
4. **"textured strokes on hair and fur" and "cloth and leather".** None of these humans has fur, so the model may add fur trim or leather straps. Fix: "textured strokes on hair, rope and rough cloth."
5. **The closing line "the restraints are plain, heavy working gear of iron, rope and rawhide".** This invites the model to add all three materials to every figure, such as rope on the iron-only men or iron on the rope-bound woman. Fix: "They are a captive worker in a fantasy RPG, held as a thrall: the restraints named in the Subject, and only those, are plain heavy working gear, drawn simply and practically, worn as part of an ordinary working day."
6. "Same hair" against the new hair the Subject describes (a loose topknot, a bun with a brush, hair under a headcloth). This is a minor conflict and the Subject should win. Optional fix: "same face, skin, body and build, and the same hair color".

### Content risk (shared)
- **"an iron collar with a ring at the front"** (opera man and scholar woman) and **"broken chain hanging from its front ring"** (Nordic man and miner woman). A front O-ring is the classic leash point of a BDSM collar, and a short chain hanging from the throat reads as a leash. Fix: "a thick plain iron band collar, hinged and riveted at the side". Drop the front ring and the collar chain.

## Per prompt

### 1. easterner-man__artistry (Chinese opera star)
1. **What I would draw:** A massive bara Chinese man in a stained red-and-gold opera robe slipping off one shoulder, half his chest bare, with a frayed sash, ragged trousers and bare feet. Smudged red-black opera paint, a long beard and a topknot coming undone. Iron collar with a front ring, and manacles joined by a short chain held before him. Empty hands and a gold ring. He stands in an opera stance with one foot forward and the chin raised. The portraits run haughty, a booming laugh, outraged, then aghast with a sweat drop.
2. **Contradictions:** "with its armoured panels gone" names armour, so the model may draw armour panels. "a wounded, haughty glare" and "wounded pride" may be read as physical wounds (blood, bruises), and the art rules give torn clothes to the hurt state only. "as if hearing applause" could, at low risk, add an audience or applause marks.
3. **Content risk:** Only the front ring on the collar (see shared). The bare chest is within the rules.
4. **Fix:** "a stained, frayed red-and-gold embroidered robe stripped of its stiff stage panels"; change "wounded" to "stung" in both places; change "as if hearing applause" to "delighted with himself".

### 2. easterner-woman__lore (Korean scholar)
1. **What I would draw:** A curvy Korean woman with round spectacles, a loose bun tied with an ink-blue ribbon and a brush stuck in it, and ink on her nose. She wears an oversized undyed smock "pulled tight around her", rope-belted and ragged at the knee, with bare feet. Iron collar with a front ring and chained manacles. Hunched shoulders, knees together, books clutched to her chest, peeking up frightened. The portraits run worried, a timid smile, a trembling frown, then frightened with a sweat drop.
2. **Contradictions:** "oversized" and "pulled tight" pull against each other: oversized clothing shrinks the frame, and pulled tight puts the curves on display. Spectacles may be missing from the reference face ("same face").
3. **Content risk: the highest of the female set.** A cowering, frightened, chained woman with a front-ring collar, a sweet face, round glasses, knees together and an oversized smock adds up to a damsel-in-distress fetish read, and it risks moe-youthful features despite the age line. Fear is her archetype, but cowering plus chains is what tips it over.
4. **Fix:** "a plain linen smock a size too big, belted with rope" (drop "pulled tight around her"); collar as in the shared fix; splash: "standing with her shoulders drawn in, the small stack of books held close to her chest in her chained hands, looking at the viewer with wary, anxious eyes behind her spectacles, a scholar's composed grown-woman's face". Cut "knees together" and "peeking".

### 3. northerner-man__intimidation (Nordic raid chief)
1. **What I would draw:** A big red-haired Nordic man with shaved sides, a braided beard with bone beads and knotwork tattoos. He wears an open sleeveless grey-brown tunic over a bare chest, rope belt, ragged breeches and bare feet, with a blue cloth strip tied round one arm. Heavy collar with a broken chain hanging from its front ring, chained manacles, chained ankle fetters, and a chain wound round his chest and upper arms. He stands still with his hands low and gives a calm, chilling smile. The portraits run cold calm, a pleased smile, a flat stare, then a rare start.
2. **Contradictions:** "carrying nothing in his hands but the chain": which chain? The model may have him hold a loose chain, or the collar chain like a leash. The chest-and-upper-arm chain, the arm strip and the tattoos all crowd the upper arm. He carries four separate restraints, which is not "an ordinary working day".
3. **Content risk: the highest of the male set.** A chain wound round a bare chest and the upper arms reads as a bondage harness or chest tie. The chain from the collar's front ring reads as a leash. Together with full shackles on a bare-chested man, this is the pose most likely to read as fetish rather than work.
4. **Fix:** "restraints: a thick plain iron band collar, heavy iron manacles on both wrists joined by a short chain, and iron fetters at both ankles joined by a short chain; his fists loosely gathering the chain between his manacles". Drop the chest chain and the collar chain, and drop "carrying nothing in his hands but the chain".

### 4. northerner-woman__tailoring (Slavic embroideress)
1. **What I would draw:** A tall, slender Slavic woman with a platinum hip-length plait tied with ice-blue silk, in a long oatmeal linen shift slipping off one shoulder, rope-belted with a spool of thread, ragged at the knee, with bare feet. Stained rawhide collar tied with cord, and rope round both wrists with a short rope between. She stands straight, hands low, holding a needle and thread, blank-faced, with a silver thimble. The portraits run blank, a faint smile, a level stare, then a rare crack.
2. **Contradictions:** A needle is too small to read at this scale and may vanish or become a wand or stick. "Rope bindings round both wrists" plus "a length of thread" plus "a spool" gives three rope or thread lines that may tangle together in the drawing.
3. **Content risk: moderate.** A leather or rawhide collar tied with cord is closer to a pet or fetish collar than iron is. Wrist rope can drift toward decorative bondage rope. Fix the collar to look like work gear and the rope to look coarse.
4. **Fix:** "restraints: a thick, rough rawhide band collar, scuffed and stained tan-brown, laced shut at the side with cord, and coarse hemp rope knotted plainly round both wrists with a short length between them"; "carrying a large embroidery needle and a trailing length of ice-blue thread". This also gives the palette its blue.

### 5. southerner-man__smithing (Indian smith)
1. **What I would draw:** A massive bara Indian man with a moustache, a sweaty bare chest and arms, burn scars and soot on his cheek. He wears ragged cotton breeches with a rope belt, a hide apron and a rust-red arm strip, with bare feet. A plain iron collar and wrist cuffs with no chain. A forge hammer across his shoulder, feet apart, grinning. The portraits run contented, eager, fierce, then startled.
2. **Contradictions:** "a scorched rough hide smith's apron tied over them, his massive chest and arms bare": a smith's apron normally covers the chest, so the chest is either covered or the apron is drawn wrong. "Sweat running down his chest", "sweat-sheened" and "glossy highlights" together risk an oiled look.
3. **Content risk:** Low. "Proud of his collar like a soldier of his uniform" is a tone choice (the glad-slave trope), not a visual risk.
4. **Fix:** "a short scorched hide smith's apron tied at the waist over them"; change "sweat running down his chest" to "a sheen of forge sweat on his chest".

### 6. southerner-woman__mining (desert salt miner)
1. **What I would draw:** A sturdy, voluptuous desert woman with kohl eyes and heavy brows, hair under a white headcloth, and salt in her eyebrows. She wears a sleeveless sackcloth robe hitched to the knee, rope-belted, with bare feet. Heavy collar with a broken chain, chained manacles, chained fetters, and a ball and chain at one ankle. A prying bar planted upright in both hands, feet apart, scowling. The portraits run sullen, a crooked half-smile, a gritted glare, then wide-eyed.
2. **Contradictions:** "scowling sideways at the viewer" against "the face fully visible and turned toward the viewer". "Feet apart" against "ankle fetters joined by a short chain": a short chain limits the stance, so it is possible only with a modest spread. The iron ball sits on the ground and may pull a floor or shadow strip into the clear band below the feet. Four restraint pieces stacked together look cluttered.
3. **Content risk:** Moderate, from the collar chain (leash read). The ball and chain is a cartoon-convict look, not a fetish one.
4. **Fix:** "restraints: a heavy plain iron band collar, heavy iron manacles on both wrists joined by a short chain, and an iron ball on a short chain at one ankle"; drop the fetters and the collar chain; "standing with her feet planted, the long iron prying bar upright beside her in both chained hands, her scowling face toward the viewer, eyes cut sideways, seething".

### 7. westerner-man__athletics (European logger)
1. **What I would draw:** A massive bara man with an auburn mane and beard and a bare sweaty chest and abs. He wears an oatmeal sackcloth kilt belted low with rope and cloth foot wraps, with a rope coil over a shoulder and a red ribbon on his wrist. A plain iron collar and cuffs. A log on one shoulder under one arm, the other hand waving, grinning. The portraits run easygoing, a sunny grin with eyes shut, a puzzled frown, then red-faced 'huh?'.
2. **Contradictions:** Which shoulder carries the rope coil, given the log is on one shoulder? Both may end up on the same shoulder. A "heavy log" may be drawn long enough to cross the cyan line. **"the mouth a wobbly 'huh?'"** in portrait 4 is quoted text that the model may letter into the portrait as a speech bubble.
3. **Content risk:** "docile ... eager to please" plus "waiting to be told what to do" plus a collar and a bare, sweaty, low-belted body can read as a submissive or pet, not a worker.
4. **Fix:** "a short heavy log"; "a coil of hauling rope slung across his body from the other shoulder"; change "eager to please" to "eager to help" (Subject and splash); neutral portrait: "a soft, easygoing look, ready for the next job"; portrait 4: "red-faced and blinking, the mouth hanging open in confusion".

### 8. westerner-woman__cooking (European camp cook)
1. **What I would draw:** A thick, lush woman with pinned-up honey curls and a red ribbon. She wears a low off-shoulder blouse showing generous cleavage, a skirt hitched at one hip over fitted shorts, and an apron, with bare feet. A plain iron collar and cuffs. Hip cocked, she holds out a bowl of stew with a spoon in the other hand and winks. The portraits run a sly smile, a wink and a grin, a pout, then hand to mouth.
2. **Contradictions:** "fitted shorts" under a fantasy rag skirt is anachronistic, and the model may draw modern hotpants. "Hitched up at one hip" plus "fitted shorts" adds a second leg-reveal on top of the cleavage. The splash wink duplicates portrait 2. The neutral portrait asks for "a sly little smile", and portrait 4 asks for a hand to her mouth, but each hand already holds something in the splash only, which is fine.
3. **Content risk: the second highest overall.** "Bawdy, shameless; flirts her way into favour" plus a collar reads as sexual favours to captors, which makes the collar part of a seduction story. Each piece is within the art rules (cleavage is fine), but together with a collar they become sexualized servitude.
4. **Fix:** change "flirts her way into favour" to "wins the whole camp over with her stew and her jokes"; change "personality: charmer archetype, bawdy, warm, shameless" to "personality: charmer archetype, warm, loud, cheeky"; skirt: "a patched brown skirt hitched up at one hip to the knee"; drop "over fitted shorts"; splash: "a warm grin and one eyebrow raised" so the wink stays in portrait 2.

## Ranking (worst first)
1. northerner-man: the chest chain reads as a harness, the collar chain as a leash, and "holding the chain" is ambiguous.
2. westerner-woman: the flirt-for-favour personality plus a collar; the modern shorts.
3. easterner-woman: cowering, frightened, a front-ring collar and youthful cues.
4. southerner-woman: the collar chain, the overloaded restraints, the sideways face.
5. westerner-man: the 'huh?' text, the submissive wording, the log length.
6. easterner-man: the front ring, "wounded", "armoured panels".
7. northerner-woman: the rawhide collar and wrist-rope look, the invisible needle.
8. southerner-man: the apron covering the chest (minor).
