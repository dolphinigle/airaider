---
id: E-0607
title: Quest concept art: a curio check and a battle in the Necropolis, particles painted in
date: 2026-12-22
status: done
type: lab
question: Do a curio check and a fight in one quest place read as a show, with their particle effects painted in?
verdict: works: the final concept sets of three quests accepted (pt 1959), 25 pictures in docs/img/concept-art/quest/
decisions: [D-1103]
commit:
---

## Question

Pt 1918: the designer starts quest concept art on a new page, two pictures first, a curio and a battle, with particle effects painted in as needed. Do they read as one place, one squad, and a show (the goal in [presentation.md](../../docs/design/presentation.md): you can name the place; every merc visibly counts)?

## Setup

- **Place:** the Necropolis from [locations.json](../../v5/src/engine/data/locations.json) (Ruins × Skeletons, plains). Curio: the Tomb street's Bone-and-shield barricade (a Barrier, the Gate hazard), opened by Spirit ("snuff the grave-light in the skulls"). Fight: the Mausoleum row against three skeleton warriors. Dusk, mist.
- **Squad:** three mercs of the mixed company, all invented here: an orc axeman, a catfolk archer (human-skinned, pt rule), a human priestess (the checker).
- **Prompts:** `prompts/Q1.txt` (curio) and `prompts/Q2.txt` (battle), the style and stage lines of E-0601 (the accepted Sky Isles, pt 1829), no lettering anywhere: on-screen feedback is health bars and the check's gauge only.
- **Method (E-0606's):** two zero-context Opus prompt readers before a draw; `draw.sh <id>` on the Codex subscription (opaque 1920 × 1080 asked); Haiku reads after, with a figure-by-figure age check; no crosses, no text.

## Result

Page: [Quest concept art](https://claude.ai/artifact/5Wi1xdTFkGcrPEXomZgMrp), tab "Round 1: a curio and a battle" (`page.py` builds it from `raw/page/rounds.json`; shell from E-0602's page). Finals: [curio](samples/curio.jpg) (`raw/pics/Q1n.png`), [battle](samples/battle.jpg) (`raw/pics/Q2n.png`), 1672 × 941 opaque.

- **Readers** (two zero-context Opus): crosses at the bone tops and dome finials, the battle's "clear gap" against the axe landing, skeleton scale against the super-deformed mercs, the arrow's two moments, the split skull fires; all folded in (positions as fractions, a lintel beam, domes ending in stone balls, five skulls 2 out / 1 guttering / 2 burning, the skeletons in the mercs' style).
- **Draws:** Q1 and Q2 in about 2.3 min each on the Codex sub.
- **Haiku reads:** Q1 7/10, Q2 6/10; no crosses, no text. The catfolk archer read young in both (round face, small frame): redrawn by an edit (Q1e, Q2e; the battle's arrow streak also tied to her bow), merged back by `merge.py` (8% and 11% of the frame). Then the priestess read borderline in both and the battle's 8-point charm could read as a cross: redrawn by Q1f, Q2f (late thirties, as tall as the archer, a sunflower-rayed disc), merged (9%, 6%).
- **Final reads:** every figure an adult in both; no crosses, text or seams. Q1 7/10 (the orc's feet a little high); Q2 6/10 (the axe arc, the arrow streak and the gold glow compete).

### Round 2: redone in one style (pt 1919)

The designer saw a style whiplash between the orc and the two women (they had been redrawn by edits merged into the first draws) and asked for a full redo; fights attack one at a time; and what sprite animation a curio check should use. Redrawn from scratch, no edits: `prompts/Q3.txt` (curio, the priestess in the proposed check pose: front foot forward, palm on the barricade's first shield, the charm raised), `prompts/Q4.txt` and then `Q5.txt` (the orc's attack alone, everyone else waiting). The adult reads went into the prompt (the women in their thirties, mature faces, standing to the orc's chin; the readers showed "a head shorter" at 2.5 heads would make them 60% of his height), with one identical sprite style named for every figure.

- **Q3** [curio-2](samples/curio-2.jpg): one style across the three; all adult; the pose reads as her acting on the barricade; no crosses or text; Haiku 7/10.
- **Q4**: the skeletons in finer, anatomical linework (a second whiplash) and the skeleton archer aiming; redrawn whole as **Q5** [battle-2](samples/battle-2.jpg) with the skeletons as thick rounded cartoon bones by the same hand and every waiting fighter's weapon down: one painter's hand, the orc the only attacker, the women at rest, the skeleton archer's bow at chest height with no arrow showing; crops read no crosses or text; Haiku 7/10.

Page tab "Round 2: redone in one style".

### Round 3: the game's sprite style; melee, ranged and magic (pt 1920)

The designer asked whether the game's sprite style is closer to round 1's orc, and for a ranged and a magic attack beside the melee one. **The style check** (Haiku, blind: crops of both rounds' figures against the approved Shaded Mini F sheets, E-0586 03F and 04F): no figure was close. The round 1 orc 3-4 of 10 (7 in a second blind run), the round 2 orc 4, the women of both rounds 2-4: slim, about 5 heads, painterly, detailed anime faces, where the sheets are about 3 heads, one thick even outline, flat cel. So the quest prompt pulled every figure toward illustration, the women most; the edits of round 1 were not the only cause.

**Fix:** the two sheets attached to every draw as the figures' style (`make-sprite-style.py`: Q3 -> Q8 curio, Q5 -> Q9 melee, Q6 -> Q10 ranged, Q7 -> Q11 magic; `make-attacks.py` writes Q6, Q7 from Q5), the style named in the figure line; readers' fixes: bullets in left-to-right order, the arrow's streak an arc over the orc, the spell a round burst around its target (a column with sparks out sideways reads as a cross), heights as ratios (at three heads "at his chin" would make the women small), the posts' tops under the lintel.

- **Reads:** style match 6-7 of 10 in all four (was 2-4); one style within each picture; every figure an adult; one attacker in each fight, traceable for the arrow; no crosses, text, magenta or grid. Concept art 7/10 each. Second blind run (old and new crops mixed): new orc 8, round 1 orc 7, new women 5-6, round 2 women 3-4, round 1 women 3.
- **Open:** the figures still come out about 4 heads (sheets 3), the women most; the spell has no line from caster to target (the shared gold ties them).

Samples: [curio-3](samples/curio-3.jpg), [melee-3](samples/melee-3.jpg), [ranged-3](samples/ranged-3.jpg), [magic-3](samples/magic-3.jpg). Page tab "Round 3".

### Round 4: Shaded Mini G; the curio in the attack pose; closer fights; foes in three sizes (pt 1925)

The designer on round 3 (pt 1925): no new sprite for a curio (use an existing pose, "probably the attackinG"); the melee sample is the fight to follow, the others' sprites came out too small because the sides were spaced too widely; foes of different sizes. And the quest concepts resume in Shaded Mini G (pts 1923, 1924).

**Measured first** (Haiku, round 3): the melee figures stood about 0.33-0.36 of the frame's height, ranged and magic 0.28 with a 0.10-0.16 gap between the sides: the designer's read held. **Prompts** (`make-g.py`, from Q8-Q11): E-0608's G sheets attached in place of F's (`raw/ref-03G.png`, `raw/ref-04G.png`) and the figure line in G's words; every picture asks for the orc at a third of the frame's height; ranged and magic at the melee's positions with a narrow strip (45-51%) between the lines; the curio's priestess in her magic cast (Q11's pose word for word) a few steps from the barricade, the check shown only by a gold bloom on it; the skeletons a warrior, a brute and an archer. Two zero-context Opus readers: "miniatures" can shrink the cast (now "figures"), four-point flares, panelled doors, a double axe head, an arrow across the bow, the needle across the gauge, the hunched brute losing height; all folded in.

- **Q12-Q15:** figures big (0.35-0.48 of the height); one style in each, 6-7/10 against the G sheets; but the catfolk's face read youthful in three (teen in the magic one), the ranged front skeleton lunged, the brute only 1.0-1.15 x the orc, four-point flares at the hits.
- **Q12b-Q15b** (whole redraws: an older, longer catfolk face; flashes as soft balls; the skeleton held still): the catfolk adult in ranged but still 16-18 in melee and magic; tiny cross-topped finials far back in ranged; the brute 1.2-1.4 x, the archer the warrior's height.
- **Q12c-Q15c** (whole redraws: the catfolk in her early forties, angular and weathered, small heavy-lidded eyes, a scar; obelisks ending in a point; the brute asked at twice the orc, the archer lanky, taller than the warrior and half as broad, since a small skeleton risks reading childlike): **every woman an adult in all four** (catfolk 22-30, priestess 22-35); one attacker in each fight, the arrow traceable; the brute 1.3-1.45 x the orc, the archer 1.1-1.15 x the warrior in melee and ranged (0.95 in magic); concept art 6-7/10. One tiny cross-topped finial on a far dome in Q12c, edited out (`prompts/Q12ce.txt`, `merge.py`, pasted only inside its box): **Q12d**, read clean.

Finals: [curio-4](samples/curio-4.jpg) (Q12d), [melee-4](samples/melee-4.jpg) (Q13c), [ranged-4](samples/ranged-4.jpg) (Q14c), [magic-4](samples/magic-4.jpg) (Q15c). Page tab "Round 4". **Open:** the figures still about 3-3.5 heads (G asks 2.5); the brute short of the asked size (the model undershoots size ratios by about a third).

### Round 5: the curio's sprite by the curio; no foreground; weather (pts 1926, 1927)

The designer on round 4: two more curio versions, one with the work sprite; a curio's sprite depends on the curio ("for beds, use the rest sprite on ALL mercs"); no foreground pieces (extra AI calls); a weather sample. `make-r5.py` writes them from round 4's Q12c and Q13c, with real curios of this location (`locations.json`, the necropolis) and "foreground pieces" dropped:
- **Q16, work frames:** the same Bone-and-shield barricade by Smithing ("hammer the shield rims apart"): the orc plays his smithing pose at a shield rim, sparks where the hammer lands, one shield down, the gauge above him.
- **Q17, rest frames on all:** the Mourners' washing basin (a Spring, healing; Doctor or Spirit): all three in their own rest poses, the priestess's blessing lighting the water, pale green motes drifting to each, health bars filling.
- **Q18, weather:** the melee in steady rain (a Ruins weather): parallel streaks slanting with the axe handle, thick behind the figures and thin in front, splashes, puddles, wet sheen, steam off the braziers.

Two zero-context Opus readers before drawing: the shield order, forge and axe leftovers, the hammer handle against the posts (a T), the priestess's "smooth clear cheeks" and a girlish seated pose (now sitting tall, shoulders back, "a mature woman's face, faint lines at the corners of her eyes"), a curled tail, a seated size anchor, rain crossing the axe handle at a right angle, capitalised place names that could become signs; all folded in.

- **Reads (Haiku):** both women adult in all three (seated too); no text. Q17 7/10 (the healing motes faint; the game's particle code draws them anyway). Q16 drew stone blocks at both bottom corners unasked; Q18's axe blade lay across the skeleton's spine and a few flying bone bits made small X shapes: redrawn whole as **Q16b** (bare paving named to both corners) and **Q18b** (the axe chopping into the shoulder from above, a few big pieces far apart): both clean, adults clear, 7/10 each (Q18b's axe lands at the neck).

Finals: [curio-work-5](samples/curio-work-5.jpg) (Q16b), [curio-rest-5](samples/curio-rest-5.jpg) (Q17), [melee-rain-5](samples/melee-rain-5.jpg) (Q18b). Page tab "Round 5", with round 4's attack-frame curio beside them.

### Round 6: every curio at a glance; a second quest in fog (pt 1929)

The designer on round 5: the trade curio should be a curio of that trade (a half-finished weapon, a forge); the attack curio was unclear; a rest curio should be a camp; "we want it to be obvious what they were doing"; a second quest beside the crypt, with another weather such as fog. `make-r6.py` composes seven prompts from round 4-5's blocks (G sheets, no foreground, adult face cues, round effects, no lettering), using curios from `locations.json` where they read plainly:
- **The crypt** (clear dusk, the same squad): Q19 attack frames, a rusted knight stirring on a tomb bench shot in the eye by the catfolk (the Lurker's Ranged act); Q20 work frames, the tomb-smiths' forge with a half-finished bronze blade on the anvil, the orc; Q21 rest frames on all, a gravediggers' camp.
- **The robbers' woods** (Wilderness x Bandits, fog; a new squad: a wolfkin glaive fighter, an elf fire mage, a Southern human carpenter): Q22 attack, the felled-tree barricade (its Melee act); Q23 work, the plunder cart's wheel (its Crafting act, drawn as a four-wheeled wagon); Q24 rest, the charcoal burner's camp; Q25 a fight, the elf's fire burst on the bandit brute.

Two zero-context Opus readers: a two-wheeled cart given front and back wheels, the carpenter's shield in two places, the barricade's "knocked askew" trunk and the lean-to poles (crosses), tongs under a hammer, a mace across the knight's knees, the brute's face hidden by his arm and the fire, girlish seated poses, garbled "bare a muddy forest track"; all folded in.

- **Reads (Haiku):** every woman an adult in all seven (the crypt camp's catfolk confirmed human-skinned); no text; "obvious what they are doing" 7-8 of 10. Faults: Q22 read as "a wolf chopping logs"; near-crosses from Q21's two shovels, Q24's shelter poles and Q23's bale straps; Q25's brute 0.95 x the wolfkin. Redrawn whole: **Q21b, Q22b** (a wall of trunks a head taller than the wolfkin, the ruts running into it and on beyond: 9/10), **Q23b, Q24b** (casks and sacks; a bedroll under an oak), all clean, 8-9/10. The brute: "half again" gave 0.95 x, "the tallest figure, half again" 0.9 x, head tops pinned to frame heights (**Q25c**) 1.07 x: the model keeps the figures near one height, and the game scales its sprites anyway.

Finals: crypt [curio-attack-6a](samples/curio-attack-6a.jpg) (Q19), [curio-work-6a](samples/curio-work-6a.jpg) (Q20), [curio-rest-6a](samples/curio-rest-6a.jpg) (Q21b); woods [curio-attack-6b](samples/curio-attack-6b.jpg) (Q22b), [curio-work-6b](samples/curio-work-6b.jpg) (Q23b), [curio-rest-6b](samples/curio-rest-6b.jpg) (Q24b), [magic-6b](samples/magic-6b.jpg) (Q25c). Page tabs "Round 6: quest 1, the crypt" (with round 4's melee and round 5's rain beside) and "Round 6: quest 2, the robbers' woods".

### Round 7: pure rest sprites; magic and spirit in the crypt; buffs and debuffs and two magic deliveries in the woods (pt 1931)

The designer on round 6: the rest pictures had mercs leaning on the backdrop (the orc on a tomb, the wolfkin on a root), which rest sprites cannot do; the crypt should get a magic and a spirit attack; the woods fights should show buffs and debuffs, and magic that "teleports" and magic thrown like a fireball. `make-r7.py` (reusing `make-r6.py`'s blocks): **Q21c, Q24c** every merc on bare ground, leaning on, sitting on and holding nothing from the camp, the camp's things behind the fire; **Q26** a frost mage (an Eastern human man) joins the crypt squad and freezes the skeleton brute; **Q27** the priestess's wave of golden light over all three skeletons; **Q28** the elf's flame blinks from her palm onto the front bandit (twin rings of sparks, no trail); **Q29** a fireball thrown in one arc at the brute. Statuses: an effect on the figure plus a small round marker beside its health bar (attack up: orange heat and an up triangle; guarded: a blue bubble; bleeding: red drops and a drop; weakened: grey-purple wisps and a down triangle; slowed: frost on the boots).

Two zero-context Opus readers: the status names written in capitals would be drawn as labels (now lowercase descriptions), chevrons in discs read as letters (solid triangles), the charm raised in a fist is the cleric-holding-a-cross pose (now flat on her open palm), "leaps" asks for an arc (now "blinks"), a brute "already burning" muddles the fireball (now slowed), bedrolls and a stump to sit on, a curio leftover in the fight place line, UI panels from "battle screen"; all folded in.

- **Reads (Haiku):** every woman an adult in all six (the catfolk human-skinned); nobody leans on, sits on or holds a scene object; one actor in each fight; frost and holy light read at a glance; the fireball 8/10, the blink 6/10 (the flame never visibly leaves her palm); all four statuses in each woods fight read, markers with no letters; no UI panels. One cross: a small four-armed cross inside a gold shoulder clasp of the priestess in Q21c, edited to plain discs (`prompts/Q21ce.txt`, merged only inside its box): **Q21d**, read clean; the crypt fights' emblems checked clean (the mage's jade pendant loop too small to call, read as a knot).

Finals: [crypt-rest-7](samples/crypt-rest-7.jpg) (Q21d), [woods-rest-7](samples/woods-rest-7.jpg) (Q24c), [crypt-magic-7](samples/crypt-magic-7.jpg) (Q26), [crypt-spirit-7](samples/crypt-spirit-7.jpg) (Q27), [woods-blink-7](samples/woods-blink-7.jpg) (Q28), [woods-fireball-7](samples/woods-fireball-7.jpg) (Q29). Page tab "Round 7".

### Round 8: three mercs, bigger; effects only laid over unchanged sprites (pt 1932)

The designer on round 7: a fight shows three mercs, not four, drawn bigger; the frost on the brute and the bleeding gash cannot be done, since the game cannot redraw a sprite; effects stronger. The stage already draws its effects as layers over an unchanged sprite (`v5/src/web/stage/actor.ts`: the frost rime and weaken wash are whole-figure colour tints, the hit flash a white tint, auras behind, particles over, stun sparks round the head, the ward's hex dome), so the prompts ask only for those. `make-r8.py` (on `make-r7.py`): **Q30** crypt frost and **Q31** crypt holy light with the priestess, the frost mage and the orc (the catfolk sits out), the targets in their own hurt pose under a colour wash; **Q32** the woods blink and **Q33** the thrown fireball, statuses as strong overlays (attack up a red aura and embers, guarded the hex dome, bleeding red drops falling round the brute and spots on the ground with no wound, weakened a violet wash and wisps, burning see-through flames round the figure, stunned yellow orbs circling the head), a fist-sized round marker by each bar.

Two zero-context Opus readers: the foes too wide for the slots (the brute "twice as broad"), "as tall as the women" with one woman, bones that "never overlap", quivers and a stun ring drawn as crosses or stars, opaque flames and a frost blast that paint into bodies, the fire ball over the target's face, a broken "bare a muddy forest track"; all folded in.

- **Size, measured** (grid lines every 5% on each picture, Haiku reads head and feet; side-by-side pairs for the close calls): asking a height ratio (orc 55% of the frame) did nothing (round 7 0.33-0.41, Q30-Q33 0.36-0.45). Pinning lines did: "every foot on a ground line at about 90%, the lead's head top at about 32%" (Q30b, Q32b, Q33b) drew 0.44-0.51; asking the head at 22% (Q30c-Q33c) drew 0.40-0.50; the drawn size varies about ±4 points draw to draw for one prompt (Q33d 0.41, Q33e 0.46, Q33f 0.42). **The model will not draw figures much past half the frame's height**; picks are the biggest clean draws.
- **Effects (Haiku, 1-10 at a glance):** frost arc 8, the brute's wash 6; gold wave 7; the blink burst 9 (the closing ring at her palm 5); statuses in Q32b aura 8, dome 8, drops 8, haze 6 against round 7's Q28 at 5, 8, 2, 6; fireball 9, flames 8, stun orbs 5. Nothing painted into a body in the picks.
- **Checks:** three mercs in every picture; every woman adult (7-8/10); one attacker each; Q33's first draws missed the aim (the arc ending over the first bandit, 3/10): Q33d-f put the ball past the first bandit dropping onto the brute (7-8/10). No crosses or text (Q31c's charm read close-up: 10-12 rounded petals; the belt a T, the pendant a many-rayed sun), no UI panels. The elf's robe grazes the left edge in Q33e.

Finals: [crypt-magic-8](samples/crypt-magic-8.jpg) (Q30c), [crypt-spirit-8](samples/crypt-spirit-8.jpg) (Q31c), [woods-blink-8](samples/woods-blink-8.jpg) (Q32b), [woods-fireball-8](samples/woods-fireball-8.jpg) (Q33e). Page tab "Round 8".

### Round 9: bleeding as a drippy red glow; attack up with a full aura (pt 1935)

The designer on round 8: the blink picture's foes faced the wrong way; bleeding looked bad ("make him glow drippy red"); attack up needs an aura besides the soft glow (Limbus Company's auras); burning good, the rest accepted. `make-r9.py`: **Q32d, Q32e** Q32b redrawn with the bleed as a red wash and glowing rim dripping into a pool at the feet, and the aura (tall crimson energy tongues past the head, bright cores, dark edges, rising streaks); **Q33ge** an edit of Q33e adding only the aura, merged (`merge.py`) and blended back in a feathered box round the wolfkin as **Q33g** (a hard-edged box first left a visible rectangle, Haiku; feathered 40 px it reads clean, aura 9/10).

- **Facing:** Q32d-e still had foes turned away (the hit bandit "rocked back to the right" turned his back to the squad). **Q32f, Q32g** ask each bandit to mirror the mercs, three-quarter toward the left, the hit one flinching toward her: no foe faces away in either; the brute stands near front-on, as in Q33e. Haiku's facing reads on small crops are unsteady; checked against Q33e as the accepted baseline.
- **Q32f (pick):** aura 8/10 (a power aura, not a glow), drippy red glow 8/10 with no wound, dome 8, haze 6, fire on the target 9, the elf adult 8/10, no crosses or text. Q32g's aura read as a glow (5/10).
- The image tool hit a per-minute rate limit once (429); the draws ran again one at a time.

Finals: [woods-blink-9](samples/woods-blink-9.jpg) (Q32f), [woods-fireball-9](samples/woods-fireball-9.jpg) (Q33g). Page tab "Round 9".

### Round 10: two statuses on one figure (pt 1937)

The designer on round 9: add an example of someone with two statuses at once, e.g. burning and powered up. An edit of Q32f (the accepted blink picture), blended back in feathered boxes (`merge.py`, then a 40 px soft box per figure): the wolfkin powered up and burning, the brute bleeding and weakened, two round markers side by side by each bar. Two edits (**Q32fe1/2**, merged as **Q32h/Q32i**): Q32h clearer; the brute's weakened wisps faint (4/10) and its second marker drawn as an empty grey disc, fixed by an edit of the brute alone (**Q32he** into **Q32j**, both 8/10, both markers lit); then the wolfkin's orange flames drowned his red aura (4-7/10), fixed by an edit of him alone asking a bigger deep crimson and dark magenta aura clear of the flames, two colours (**Q32je** into **Q32k**: aura 8, flames 7, told apart). No seams, crosses or text; the elf adult 9/10. Lesson: two effects of near colours on one figure merge; give stacked effects different colours and shapes.

Finals: [two-statuses-10](samples/two-statuses-10.jpg) (Q32k). Page tab "Round 10".

### Round 11: the final sets, and a third place, the snow wastes (pt 1939)

The designer on round 10: "create the final concept arts for the quests, then add one more location". `make-r11.py`. A final set is a curio for each sprite (attack, work, rest) and the fights its squad can show, each held to every ruling since (one attack at a time; three bigger mercs per fight, pinned by the ground and head lines; effects laid over unchanged sprites; statuses shown; no foreground pieces). Accepted pictures are reused; three fights are new: **Q34** the crypt's melee and **Q35** its ranged (round 4's fights from before those rulings, redrawn with statuses), **Q36** a woods melee. The third place, from locations.json: **the snow wastes** (Mountains / Frozen North × Beasts, tundra) in snowfall; a new squad (a Northern shieldmaiden with spear and shield, a Western hunter with a longbow, a Southern storm mage); foes from foe-looks.json's Beasts (a dire wolf, a cave bear, an evil-eye lynx): **Q37** attack curio (the White wolf in the drift, Ranged), **Q38** work curio (the Giant ram's horn, Crafting: sawn out of the ice), **Q39** rest (the Hot spring rocks), **Q40** melee (spear), **Q41** ranged (bow), **Q42** magic (one lightning bolt; the bear stunned; the shieldmaiden carrying two statuses).

Two zero-context Opus readers: the snow curios had no ground line (small figures); "the brute's" head line in fights with no brute; foe heights not adding up (62% vs the 26%-90% lines); the rightmost foe's marker off the frame (moved in to 84%); the aura over the health bars; arrow arcs with no room; a bow arm and a spear and shield that could cross; two braids reading young (one braid); a bow saw read as the longbow; branching cracks, sparkles and a sled's slats; sitting "on the bare rock"; crossed legs; a crowded camp centre; the bleed and the hit flash cancelling on one wolf (the bleed moved to the lynx); the bolt crossing the bear's bar and the stun orbs crowding its head; all folded in.

- **Reads (Haiku):** three mercs in every fight; every woman adult (7-9/10, the catfolk human-skinned); one attacker each, attacks 7-8/10; statuses 6-9/10, all laid over or around the figures, nothing stuck in a body; the curios 8-9/10 at a glance (the saw on the horn 6/10: the horn still inside the block). Mercs 0.40-0.45 of the frame's height in fights.
- **Fixed:** Q39's campfire logs crossed in an X and the pack touched the mage's robe (edit Q39e, merged in a soft box: **Q39b**); Q40's wolf and Q41's lynx faced away and their hit flashes came out as starbursts (redrawn with each beast "in side view, its head at the LEFT end of its body": **Q40b**, **Q41b**; Q40b's flash still had streaks, edited to a soft ball: **Q40c**, the hit 6/10, white on the white wolf); Q42's bolt touched the bear's bar (edit: **Q42b**, a clear gap). The priestess's charm read close-up in Q34 and Q35: a plain round disc.

Page: three tabs "Final: the crypt" (Q19, Q20, Q21d, Q34, Q35, Q30c, Q31c), "Final: the robbers' woods" (Q22b, Q23b, Q24c, Q36, Q32k, Q33g), "Final: the snow wastes" (Q37, Q38, Q39b, Q40c, Q41b, Q42b). Samples: `samples/*-11.jpg`.

### Round 12: every curio a different skill, recruit and capture; a boss, after a fight, the reward, a faction start, a merc hit (pt 1952)

The designer on the finals: the snow curios should use skills no other curio uses, with a recruit and a capture among them; add a boss fight, the field after a fight with the corpses left, opening the reward, a faction quest's start with its representative, and a merc taking damage; a mock-UI picture next (the bare gauge bar over a merc is not good enough). From v5: a battle skill plays attack frames, a work skill work frames (content.ts); recruits come from Hire, Rescue and Save curios, thralls from Capture, Captive and Tend (locations.json holds); the Northern Jarldom's envoy is "A shieldbearer" (factions.ts); bosses from foe-looks.json. `make-r12.py`: **Q43** the Pack-leader skull pole (Spirit, the storm mage's attack frames, a blessing), **Q44** the Hunter pinned by a dead elk (Doctor, the hunter's work frames, a Save that recruits), **Q45** the Wolf-rider at rest (Intimidation, the shieldmaiden's serious pose, a Capture), **Q46** the boss (the crypt's Great mausoleum, the Hollow Marshal), **Q47** after the fight (the woods, the bandits lying still in their corpse frames), **Q48** the reward chest (the snow wastes' Mammoth graveyard), **Q49** the Jarldom's shieldbearer giving the job, **Q50** the woods brute's club on the wolfkin. Across the three quests the curios now use Ranged, Smithing, Melee, Crafting, Spirit, Doctor and Intimidation, and a rest place each.

Two zero-context Opus readers: the trapper's layout impossible to draw (now an antlerless elk cow, her head by the hunter, the splint on her forearm, a health bar fading in above her as the recruit cue); the boss's place never given and a skeleton and a brazier where the axe lands; three bodies too long for the space and one lying arms out (a cross); the first bandit between the brute and the wolfkin (the brute moved to the front); a blessing wolf leaping at the squad; crackling light, runes, stamped coins, tent poles, brambles, antlers, a cairn with arms and a pennant emblem (crosses or text); poses outside the sprite set (the envoy now idle, holding out a letter); the path above the ground line; all folded in.

- **Reads (Haiku):** the blessing 7/10; the recruit 6/10; the capture 7/10; the boss 9/10 (the hit 8); after the fight 8/10, no blood; the reward 9/10; the envoy 8/10 (the pennant plain, the pole with no crosspiece); the merc hit 7/10, one attacker, no wound, every bandit facing left. Every woman adult (7-9/10); no crosses or text.
- **Fixed:** Q44's trapper read near a teen (6/10): one reader fix rewrote her curio sentence from the original description, putting her freckles back after the face fix. Redrawn as **Q44b**, a woman in her mid-forties with a lined face, in a dark green coat so she stands apart from the elk: 7/10, about 35-45, not under 18. Haiku flagged the human-skinned catfolk in Q46 as a "furry girl"; she is the accepted catfolk (ears and tail only), kept.

Page: the final tabs updated in place: the crypt adds the boss; the woods add the merc hit and after the fight; the snow wastes in quest order (the envoy, the three new curios and the camp, the three fights, the reward). Samples: `samples/*-12.jpg`.

### Round 13: the captive bound for transport (pt 1957)

The designer on round 12: the capture should show the captive bound and ready for "transport"; the rest accepted. Two edits of Q45 round the captive only (`make-r12.py`, Q45e1/2, merged by `merge.py` and blended in a feathered box): he kneels facing the mercs, wrists bound before him in rope in parallel turns, a rope lead in one curve to a small hand-sled packed for the road (no merc holds it: sprites hold nothing from the scene). **Q45b** picked (Haiku 7/10, bound and ready to haul, no crosses, no seam; Q45c 6/10, smaller).

## Verdict

**Accepted (pt 1959):** the final sets of three quests, "great concept arts". Saved as 25 pictures in `docs/img/concept-art/quest/{crypt,robbers-woods,snow-wastes}/`, listed in [concept-art.md](../../docs/design/concept-art.md#4-three-quests-25); the staging rules they settle in [presentation.md](../../docs/design/presentation.md#quest-staging-from-the-concept-art-pts-1918-1959). Next: the mock-UI picture (pt 1952).

## Next

The mock-UI picture of a quest (pt 1952): its information taken from v5 (what the stage and the quest screens show: health, cooldown and shield bars, status pills, the curio's skill, its odds and stakes, the squad, loot), the skill check shown better than a bare gauge bar over the merc; one of the accepted finals as its base. A new experiment.
