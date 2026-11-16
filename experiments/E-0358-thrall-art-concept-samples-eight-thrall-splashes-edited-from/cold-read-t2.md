# Cold read: t2 prompts (8)

A zero-context read of `prompts/*-t2.txt`, done as an image model would read them, with no reference image. Severity: **HIGH** = likely to draw wrong or off-intent; **med** = ambiguous, may go either way; low = cosmetic.

## Shared (all 8)

- **med: the closing paragraph names a collar and iron in every prompt, also in the five with no collar.** "any collar hangs loose and low on the collarbones" and "the iron dull, worn and matte" cue a collar and iron gear for elf, orc and southerner (stated "no restraints") and for dragonkin and northerner (cuffs only). Models tend to draw what is mentioned. Fix: render the collar clause only when the Subject has a collar. For the unrestrained ones, end with "free of any restraint: bare wrists and a bare neck." For cuffs-only, end with "bare neck, no collar."
- low: Rendering says "cloth and leather" and "hair and fur" in every prompt. That can add leather straps to characters who have none, and fur texture to the scaled dragon. Consider "cloth and skin" for humans and "scales" for dragonkin.
- low: The portrait header says "the eyes looking at the viewer", but some expressions close or roll the eyes (northerner 1, orc 2, elf 1). The expression usually wins, so this is fine.

## catkin-woman__roguery

1. Draw: a curvy freckled ginger catgirl in an off-shoulder rope-belted linen tunic and ragged breeches, barefoot, a knotted rawhide cord at her neck, chained iron manacles, hands raised in front of her chest rolling dice, smirking.
2. Contradictions: "one small gold hoop earring ... kept hidden from her captors". "Hidden" can make the model leave the earring out or hide it in hair. The smirk is stated twice. There is no line saying she has no human ears, so the catgirl may get four ears.
3. Restraint read: **HIGH, the riskiest of the set.** A curvy woman with a bared shoulder, a cord "collar" and chained wrists held up in front of her chest reads like presenting bound wrists.
4. Replacements:
   - "her chained hands raised before her" -> "her chained hands held loosely low at her waist"
   - "kept hidden from her captors" -> "kept from home"
   - add after the cat ears: "cat ears in place of human ears"

## dragonkin-man__mining

1. Draw: a huge rust-red scaled anthro dragon in torn canvas breeches with a headwrap, chipped horns, iron cuffs, pick on his shoulder, dusty, calm.
2. Contradictions: a "frayed cloth headwrap" plus swept-back horns with a ring on one horn. It does not say where the wrap sits, so the wrap may hide the horns or the ring. The portrait line says "same face, hair, scales", but he has no head hair (minor). The anthro read is strong because the Scales line is explicit. Good.
3. Restraint read: none. Underage: none.
4. Replacement: "a frayed cloth headwrap" -> "a frayed cloth band tied round his brow below the horns"

## elf-man__spirit

1. Draw: a tall silver-haired elf in an open faded linen robe, barefoot, prayer beads, a leaf pendant, holding a lit clay lamp at his chest in both hands, serene.
2. Contradictions: none on hands. The lamp flame counts as an effect, which is fine. "Slim waist", long hair and a soft mouth can tip him feminine, but "broad shoulders" and "lean defined chest" hold.
3. Restraint read: none, except the shared collar-clause risk. Underage: low, since "mature face" is stated.
4. No change needed beyond the shared fix.

## northerner-woman__ranged

1. Draw: an athletic blonde-braided woman in a linen wrap top and short ragged skirt, bare midriff, one iron pauldron, iron cuffs, bow raised high in one hand, other arm flung wide, big grin.
2. Contradictions: she carries "a practice bow and one blunt-tipped arrow", but the pose leaves the arrow unplaced (the flung hand? the bow hand? nocked?). "Arena" and "champion's salute" may pull in a crowd or stands. The magenta background clause should hold, but this is the most likely prompt to get scenery. The smile is stated twice.
3. Restraint read: low (cuffs only, no chain). Underage: none.
4. Replacement: "posing with one arm flung wide" -> "posing with one arm flung wide, the blunt arrow held in that hand"

## orc-woman__animal-handling

1. Draw: a thick green orc woman in a hitched sackcloth dress and patched apron, muddy bare feet, flowers behind her ear, a feed bucket on her hip, waving, laughing.
2. Contradictions: **HIGH: animals.** "Pig-keeper" plus "makes friends with every animal" invites a pig, piglets or chickens at her feet. The "only the character" clause may not beat two animal cues. Hands are fine (bucket and wave).
3. Restraint read: none. Underage: low. The short bob and pout portrait lean cute, but the build and "mature face" hold.
4. Replacements:
   - "makes friends with every animal" -> "warm and soft-hearted, a friend to everyone"
   - optional: add "the bucket full of grain and scraps" so the bucket carries the job.

## southerner-man__crafting

1. Draw: a muscular olive-skinned bearded man, bare-chested, sweaty, in knee breeches with a rope belt and a tool belt, sandals, a small barrel under one arm and a mallet in the other hand, proud.
2. Contradictions: **med: two mallets.** The tool belt holds "a mallet and two chisels" and he also carries "a mallet", so the model will draw two or get confused. "Half-hooped wooden barrel" is unclear wording and may come out as half a barrel. "wearing bare-chested, ragged ..." is broken grammar.
3. Restraint read: none. The blue bead on a cord at the neck is small, so no collar read.
4. Replacements:
   - "a worn tool belt with a mallet and two chisels" -> "a worn tool belt with two chisels"
   - "a small half-hooped wooden barrel" -> "a small unfinished wooden barrel, its staves bound by only two of its hoops"
   - "wearing bare-chested, ragged knee-length undyed breeches" -> "bare-chested, wearing ragged knee-length undyed breeches"

## westerner-woman__doctor

1. Draw: a tall slender auburn-haired woman in a long linen shift and stained apron, bare feet, a thin iron neck ring, tired smile, rolling a bandage in both hands.
2. Contradictions: **HIGH: two rings at the neck.** "A small silver ring on a cord round her neck" sits next to "a thin, plain iron ring ... round her neck". The model will likely merge them, which puts a small ring hanging from the front of the neck ring (the O-ring collar look). Hands: "rolling a bandage between her hands" uses both hands, but she also carries "a small clay pot of salve", which has no place. Portrait 4 "a hand at her collar" is ambiguous (the shift has no collar), so she may grab the iron ring.
3. Restraint read: **HIGH** because of the merged-ring risk above. Otherwise it is mild.
4. Replacements:
   - "a small silver ring on a cord round her neck, kept from home" -> "a small silver ring on one finger, kept from home"
   - "carrying a rolled bandage and a small clay pot of salve" -> "carrying a rolled bandage, a small clay pot of salve tucked in her apron pocket"
   - portrait 4 "a hand at her collar" -> "a hand at her chest"

## wolfkin-man__melee

1. Draw: a huge grey anthro wolf, bare-chested and furry, in ragged shorts, an arm guard, a broad iron collar with broken links, ankle fetters, a chain over his shoulder, wooden sword low, snarling.
2. Contradictions:
   - **HIGH:** "feet planted wide" against "fetters at both ankles joined by a short chain". A short chain cannot allow a wide stance. Expect a broken chain, a long chain, or no fetters.
   - **med:** there is no Fur line like the dragonkin's Scales line. "Anthro wolf man" and "furry pecs/arms" carry it, but a human-skinned torso or hands are possible. Add a parallel Fur line.
3. Restraint read: **med-high.** "Broken chain links dangling" from the collar, with no position given, defaults to the front, which reads like a leash attachment. A heavy chain "looped over one shoulder" next to the collar may get joined to it, which looks like a leash.
4. Replacements:
   - "feet planted wide" -> "feet planted apart, the short fetter chain pulled taut between his ankles"
   - "two or three broken chain links dangling from it" -> "two or three broken chain links dangling from its side"
   - "a heavy iron chain looped over one shoulder and hanging to his hip" -> "a loose length of heavy iron chain, attached to nothing, slung over one shoulder like a bandolier"
   - add after Subject: "Fur: a fully furred anthro wolf: the same fur covers the whole body, the chest, belly, arms, hands and legs included, with furred, clawed hands and a wolf's muzzle; the skin never shows."
