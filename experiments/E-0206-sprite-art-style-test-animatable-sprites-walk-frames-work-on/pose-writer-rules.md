# Pose writer rules

For whoever fills the pose slots of a unit art spec: the spec rewrite before the full set, and later the online game's spec writer. The slots and their format are `SPEC_FIELDS` in `prompt-final.mjs`; filled examples are in `specs-final.json` and `specs-final-extra.json` (they predate the 2026-11-14 rules: several name no feet, so don't copy them as gold).

The template already says the layout, the style, the scale, the walk and the framing. A pose slot says only what this merc does in that box.

**The character sheet (the E-0208 table row) decides who and what is in the picture:** the body, outfit, gear, companion, the work trade and the Beast form look (D-0586). The pose writer poses what the sheet gives and doesn't add or swap characters, animals or trades.

## Every pose

- **Write what the eye sees:** the stance, where each hand is, where the weapon is, the look on the face. One line, 15 to 30 words. The line must not contradict itself (goggles over the eyes with a narrow-eyed stare).
- **The merc is alone** but for a companion the sheet gives. No second people: trades with a second person (a patient, a customer) get a solo moment of the same trade, rolling a bandage, counting coins.
- **Faces right.** Sprites face the enemy side on the right; a blow comes from the right.
- **Name the weapon's place in every pose that has it**, so it stays in the picture and stays the same from frame to frame. The same for a companion.
- **Every narrow-box pose fits its one cell, weapon and animal included (the designer: "they should pose it so the pose can fit in one cell. holding a blade horizontally over his shoulder does not fit"; "one cell, weapon/animals included").** A box is taller than wide, so a greatsword, spear, staff or bow stands upright close to the body: planted point-down beside the feet, held upright at the side, held upright in front to block, or slung on the back. It goes level or over the shoulder only in the attack, which has the wide box. A companion sits, stands or perches close: at the feet, at the hip, on the arm or shoulder.
  - Measured: "resting on his shoulder" and "leaned back on his shoulder with the blade pointing up" both drew the blade across the shoulder and cut off by the box line; the designer called it "very very off looking".
- **Place everything the merc carries in every box**, the work, leisure and rest boxes too: in hand, slung on the back, leaning upright beside them or laid down beside them. An unplaced weapon gets jammed into hands already busy with a tool (E-0211 context-free read: the smith's "hammer raised high" would have drawn the sledgehammer overhead).
- **In a narrow box, raised hands, weapons and effects stay at head height or below**; an arm or hammer raised high crosses the top line or shrinks the figure. Overhead is for the splash (kept inside the panel) and the wide attack.
- **Size a companion against the merc** ("a knee-high wolverine in front of his boots"), and name where it is in every box, so it neither shrinks the merc nor comes and goes.
- **One gaze per box:** the look in a pose matches the face line and the expression (not "eyes slid to one side" with "glancing up at the viewer").
- **Every pose says where the feet are** (approved by the designer: "pose-writer rule good, pls rmb that when we're redoing poses later") (standing feet apart, kneeling on one knee, sitting cross-legged), so the box shows the whole body. The designer saw the alchemist's work frames cut off at the thighs. Her work text ("holding up a bubbling flask, one vial puffing green smoke straight into her face, coughing and grinning") named only her hands and face, so the model drew a close-up, head to thighs filling the box. The wolf's ("a pickaxe swing into a small rock at his feet") came out whole. A face-level gag needs a stance with it.
- **The same clothes in every pose except hurt** (the designer: "the key thing is that the merc should wear the same clothes on every pose EXCEPT hur tpose"). No pose takes a garment off, adds one or changes one: no coat shrugged off to rest, no apron put on to work, no hat set aside for leisure, no sleeves rolled up. The outfit is whole and well kept, or, on the rare row whose sheet chose a ragged outfit (`clothing_subtype` "ragged", D-0586), it has the same worn edges in every box. Only hurt changes it, with new tears.
- **Show a face the sheet asks for in every box.** The sprite call drops the row's `expression`, so a look the merc keeps all the time (the lusty sadist commandant's flush) goes into each pose line and into her four `faces`.

## The art rules

- **Hot but safe for work.** Attractive, confident, provocative. A bulge, cleavage or a thigh window is fine (D-0586).
- **Opaque where it counts (E-0213 image check):** the cloth over the bust and the crotch is opaque and named as such: "sheer", "thin", "silk slip", "unlaced" or "open" on those parts drew nipples through the cloth, a bare chest under an open vest, panties through a torn or open skirt (5 of 180 women's splashes in three tables). Sheer goes on sleeves, a skirt's outer layer over an opaque one, a veil. A deep neckline says the top still covers the bust ("cut low, the bust fully covered"); an open jerkin or vest names what is under it. A kneeling or high-kick splash in a short skirt or tunic is an upskirt: give it shorts under the skirt, or another pose.
- **The bulge is the men's "busty" (D-0588):** the garment hints that what is inside is big, the way a well-filled top shows a big bust, and never draws its shape (the designer: "it should hint that the inside is big. it shouldnt lewdly 'draw' it"; "its basically the equivalent for 'boob size' but for men"; "bulge should just means his undereware/thong etc is 'full', not 'shaped'"). The pose writer writes it into `clothes`, on heavy, loose or stiff cloth that fills out at the front in its own folds:
  - trousers, breeches, pants: "loose rust-red work trousers, full at the front" or "a subtle bulge at the crotch" on loose or heavy trousers (E-0211's orc smith; the designer: "the orc's bulge is great, thats the kind we want");
  - a breechclout, loincloth or fundoshi: heavy cloth, "the top of its front flap pushed out round and full, the heavy cloth smooth over it and falling in soft folds below" (E-0213 test C);
  - tight trousers, trunks, hose or skintight breeches: make them roomier at the hips and seat ("breeches loose at the hips"), or give a long hanging panel that covers the front to mid-thigh (a tabard, an apron, a coat skirt, a long loincloth front). A short flap on tight cloth still drew a ball or a teardrop codpiece (E-0213: 5 of 270 men's splashes, every one on tight cloth; roomy or stiff trousers and hanging fronts came out right).
  - Measured: thin or tight cloth with "a subtle bulge" drapes into the shape (E-0211's raider, the designer: "still shaped like a ball"); a flap with no fullness word hangs flat and hints nothing (E-0213 tests A, B).
- **Adults only.** Every character reads as a grown adult: adult build, mature face, adult manner. Shy or blushing is fine on an adult; stacked young cues are not (a child was once drawn from them). Poses are confident or funny, the way an adult is.
- **Tongue-out:** at most one pose per merc, and only where it is absolutely in character (the designer: "limit tongue out to at most one pose, and only if its absolutely appropriate to the character").
- **Fur and scales:** catkin and wolfkin men marked `furry` are furry anthros and dragonkin men scaled; say "furry chest" or "scaled chest" where a chest shows. Ears-only men and all women are human-skinned, with ears, tails or horns.
- **Hair on furry men, like Live A Hero (the designer, 2026-11-14: "consider giving some furry men hair like in live a hero"):** about half of the wolfkin and catkin furry men and about a fifth of the dragonkin men wear head hair in its own color, separate from the fur: a mane, a swept forelock, a tied-back tail, a crest, braids, a shaggy mop (E-0213 `research/furry-hair.md` has the kinds and ready lines). Fit it to the persona: a wild one shaggy, a noble one slicked or tied, a stoic short. It goes in `face`. A row without hair says so ("short sleek fur over the crown, no head hair"), so the model doesn't add it in some boxes only.

## Pose by pose

- **Splash:** the big dynamic pose, the whole body in view, the face turned to the viewer. A long weapon runs along the panel's height or its diagonal; it may run past the border (D-0569). For a kneeling, crouching or sitting splash, set `posture`.
  - **Splashes vary across the set** (the designer: "we want varying splash poses too"): leaps, lunges, twists, crouches, floats, power stances, a look over a raised weapon, the weapon planted with the hands stacked. Fit it to the build: heavy builds plant wide, lean builds twist and leap. The pool is the E-0041 pose research (`experiments/E-0041-*/research/poses.json`, Fire Emblem Heroes and Live A Hero: principles and splash ideas per weapon). A cross-table reviewer checks that no two splashes in a table read alike.
  - The motion runs across the panel or to the side. Motion toward the viewer, a low camera or a back view crops or foreshortens the figure, and a back view in a slit gown was blocked by moderation.
  - Only the character, what they hold, their companion and their effects: no scenery (a ledge, crates, a log), which runs off the panel.
  - No leap or jump in a short skirt: it reads as an upskirt.
- **Idle:** the battle stance, with the weapon named and placed. The walk copies this carry, so pick one the merc can walk with: one hand on the weapon, the other free to swing.
- **Wind-up (`windup`):** write it for every merc, matched to the attack: the same stance, the same weapon or spell drawn back, in the spot the attack starts from (a kneeling shot winds up kneeling). The template's generic line ("the weapon or arm drawn back") picked the wrong item for half the trial mercs.
- **Attack:** the signature move to the right, written for a box twice as wide as the others. The body stays on the left; the reach, the projectile or the spell runs out to the right and ends inside the box. One clear line of action reads best: a level sweep, a thrust, a shot, a thrown flask, a stream of fire.
- **Natural weapons (D-0580, D-0586):** wolfkin, catkin and dragonkin mercs of this style fight with their own claws, fangs and tail, or an innate ability such as dragon breath.
- **Beast form (D-0580, D-0586):** human, elf and orc mercs of this style change into the beast form the sheet's `transform` names, "like abomination in darkest dungeon (but cooler / sexier)": a cool, sexy change, never grotesque.
  - Splash: two-in-one. The merc in their own form front and center, the beast form mirroring their pose behind them.
  - The beast form wears the merc's outfit, stretched to fit, and stays the size of the wind-up figure in the attack.
  - Sprites: the beast form shows in the wind-up (the `windup` slot) and the attack. It may show in idle (the guard), hurt, victory, rest or work where it fits the merc; elsewhere the merc is their own self.
- **Hurt:** hit from the right, and what tears. This is the only pose with torn clothes, and it is sexy and safe for work.
  - Men: the top bursts open on the chest; a bare-chested man's straps, cords and charms tear instead; more tears on sleeves and pant legs. A belt that holds up a breechclout or low-slung trousers stays tied (say so), or the model drops the garment.
  - Women: tears on sleeves, hems, the midriff, thighs and outer layers; the top and the skirt or shorts stay on and whole over the bust and hips.
- **Victory:** the win pose, in character. It alternates with idle A in the game, so it stands on the same footing.
- **Serious (D-0566):** a hard, held pose that comes from this merc's persona and kit. Each merc gets their own: the sword planted with both hands on the pommel, a flask held up with the goggles pulled down, a crossbow sighted, a low crouch with the blades drawn, arms folded and a stare down the snout.
- **Leisure (D-0567, D-0586):** this merc's own off-duty moment, held as one pose, from what they like or probably like going by their profile: a tankard raised in a toast, a love letter read with a blush, a cat scratched behind the ears, a hand mirror, a sketchbook. It varies across the set and reads apart from rest, so if rest is eating, leisure is something else. Name how many of a thing they hold (one tankard), or the model may double it.
- **Rest (D-0566, D-0568):** `{ pose, a, b }`. One off-duty rest, picked for the merc: sitting and catching their breath, eating, sipping, dozing, etc.
  - `pose` is the whole pose. `a` and `b` are one small change each (a bite and a chew, a sip and a sigh, the head up and the head nodded), so A and B loop.
  - It fits one cell: a compact shape about as wide as the merc standing. Sitting cross-legged, knees drawn up, curled up on one side, leaning on the upright weapon all fit. Lying flat does not.
  - A long weapon is left out or stands upright against the body.
- **Work (D-0565, D-0568):** `{ trade, pose, a, b }`. The trade is the sheet's `work` skill, done as one repeating motion.
  - Minimal props: the tool in hand and at most one small object (a rock, a small anvil, a bucket, a pouch). The building tile under the sprite brings the furniture and the room.
  - `a` and `b` are the two ends of the motion (the hammer raised, the hammer struck). Left out, they default to its start and its end.
  - It fits one cell, like rest.

## Faces

**Vary the shocked face across the set** (the designer, 2026-11-14: "the surprised faces should be more varied as well. not all just the slighly agape with rattled eyes. some can use cartoonish eyes (see ryekie surprised face from live a hero)"). Fill `faces.shocked` per merc in their manner: some cartoonish (the eyes turned to big white circles or dots, a squiggle mouth, a huge sweat drop, steam puffs), some flustered, some indignant, some frozen stiff. It stays a shocked and flustered mood.

The four portraits have fixed moods and uses: neutral (the base card), happy and confident (quest success, level-ups), serious and angry (facing a boss, losing Morale), shocked and flustered (a failed check, a botched job). The template has a default look for each. Fill `faces` to give a merc their own version of a mood, such as a small smirk for a stoic's happy face, and always when the sheet asks for a look in every picture (a flush that never leaves).
