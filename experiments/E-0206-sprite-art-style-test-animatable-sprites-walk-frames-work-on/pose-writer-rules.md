# Pose writer rules

For whoever fills the pose slots of a unit art spec: the spec rewrite before the full set, and later the online game's spec writer. The slots and their format are `SPEC_FIELDS` in `prompt-final.mjs`; two filled specs are in `specs-final.json`, four more in `specs-final-extra.json`.

The template already says the layout, the style, the scale, the walk, the wind-up and the framing. A pose slot says only what this merc does in that box.

## Every pose

- **Write what the eye sees:** the stance, where each hand is, where the weapon is, the look on the face. One line, 15 to 30 words.
- **The merc is alone.** A pose shows the merc, what they hold and their own effects. Trades with a second person (a patient, a customer) get a solo moment of the same trade: rolling a bandage, counting coins.
- **Faces right.** Sprites face the enemy side on the right; a blow comes from the right.
- **Name the weapon's place in every pose that has it**, so it stays in the picture and stays the same from frame to frame.
- **Every narrow-box pose fits its one cell, weapon included (the designer: "they should pose it so the pose can fit in one cell. holding a blade horizontally over his shoulder does not fit").** A box is taller than wide, so a greatsword, spear, staff or bow stands upright close to the body: planted point-down beside the feet, held upright at the side, held upright in front to block, or slung on the back. It goes level or over the shoulder only in the attack, which has the wide box.
  - Measured: "resting on his shoulder" and "leaned back on his shoulder with the blade pointing up" both drew the blade across the shoulder and cut off by the box line; the designer called it "very very off looking".
- **Every pose says where the feet are** (approved by the designer: "pose-writer rule good, pls rmb that when we're redoing poses later") (standing feet apart, kneeling on one knee, sitting cross-legged), so the box shows the whole body. The designer saw the alchemist's work frames cut off at the thighs. Her work text ("holding up a bubbling flask, one vial puffing green smoke straight into her face, coughing and grinning") named only her hands and face, so the model drew a close-up, head to thighs filling the box. The wolf's ("a pickaxe swing into a small rock at his feet") came out whole. A face-level gag needs a stance with it.
- **Clothes are whole, clean and well kept** in every pose but hurt.

## The art rules

- **Hot but safe for work.** Attractive, confident, a little provocative. A bulge in a man's pants is fine.
- **Adults only.** Every character reads as a grown adult: adult build, mature face, adult manner. Poses are confident or funny, the way an adult is.
- **Fur and scales:** catkin and wolfkin men are furry and dragonkin men scaled; say "furry chest" or "scaled chest" where a chest shows. Women are human-skinned, with ears, tails or horns.

## Pose by pose

- **Splash:** the big dynamic pose, the whole body in view, the face turned to the viewer. A long weapon runs along the panel's height or its diagonal. For a kneeling, crouching or sitting splash, set `posture`.
- **Idle:** the battle stance, with the weapon named and placed. The walk copies this carry, so pick one the merc can walk with.
- **Attack:** the signature move to the right, written for a box twice as wide as the others. The body stays on the left; the reach, the projectile or the spell runs out to the right at full stretch. One clear line of action reads best: a level sweep, a thrust, a shot, a thrown flask, a stream of fire.
- **Natural weapons (D-0578):** wolfkin, catkin and dragonkin fight with their own claws, fangs, horns and tail. A human, elf or orc is their normal self in idle and the other poses and transforms part-way in the wind-up and the attack (claws bursting from the hands, a monstrous arm, horns, a tail): the designer, "like abomination in darkest dungeon (but cooler / sexier)", so a cool, sexy change, never grotesque. The splash may show it.
- **Hurt:** hit from the right, and what tears. This is the only pose with torn clothes, and it is sexy and safe for work.
  - Men: the top bursts open on the chest; a bare-chested man's straps and belts tear instead; more tears on sleeves and pant legs.
  - Women: tears on sleeves, hems, the midriff, thighs and outer layers; the top and the skirt or shorts stay on and whole over the bust and hips.
- **Victory:** the win pose, in character.
- **Serious (D-0566):** a hard, held pose that comes from this merc's persona and kit. Each merc gets their own: the sword planted with both hands on the pommel, a flask held up with the goggles pulled down, a crossbow sighted, a low crouch with the blades drawn, arms folded and a stare down the snout.
- **Leisure (D-0567):** this merc's own off-duty moment, held as one pose, with one small thing in hand: a tankard raised in a toast, vials juggled, a coin flipped, a hand mirror. It reads apart from rest, so if rest is eating, leisure is something else.
- **Rest (D-0566, D-0568):** `{ pose, a, b }`. One off-duty rest, picked for the merc: sitting and catching their breath, eating, sipping, dozing.
  - `pose` is the whole pose. `a` and `b` are one small change each (a bite and a chew, a sip and a sigh, the head up and the head nodded), so A and B loop.
  - It fits one cell: a compact shape about as wide as the merc standing. Sitting cross-legged, knees drawn up, curled up on one side, leaning on the upright weapon all fit.
  - A long weapon is left out or stands upright against the body.
- **Work (D-0565, D-0568):** `{ trade, pose, a, b }`. The top non-battle skill as one repeating motion.
  - Minimal props: the tool in hand and at most one small object (a rock, a small anvil, a bucket, a pouch). The building tile under the sprite brings the furniture and the room.
  - `a` and `b` are the two ends of the motion (the hammer raised, the hammer struck). Left out, they default to its start and its end.
  - It fits one cell, like rest.

## Faces

The four portraits have fixed moods and uses: neutral (the base card), happy and confident (quest success, level-ups), serious and angry (facing a boss, losing Morale), shocked and flustered (a failed check, a botched job). The template has a default look for each. Fill `faces` only to give a merc their own version of a mood, such as a small smirk for a stoic's happy face.
