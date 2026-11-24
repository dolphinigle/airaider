# Pose writers' brief (E-0403, D-1103 points 299-300)

You write the sprite poses for the enemy rows of one or more types: `table/<slug>.json` (32 rows each) in, `poses/<slug>.json` out. The designer: "pls consult merc document" — the mercs' pose rules are the law here.

## Read first, in full

1. `experiments/E-0206-*/pose-writer-rules.md`: every rule there applies unless this brief says otherwise. Above all: one line per box, 15-30 words, what the eye sees; the feet (or the creature's base) named in every box; every carried thing placed in every box; narrow boxes keep long weapons upright close to the body and raised things at head height or below; wind-ups drawn back upright or across the body, inside the figure's width; the attack to the right in the wide box, ending inside it; the same clothes in every box but hurt; one gaze per box; adults only.
2. `notes.md` section 4 (the enemy faces) and section 5.
3. `experiments/E-0401-*/specs.json`: 18 enemy rows with poses for this very layout, the worked examples (the cold read fixed some of them in `sample-sheets.mjs`: the serpent's and the rose bud's poses there are the better ones). Their style is right; check them against the rules, not the other way round.
4. Your type's rows in `table/<slug>.json` (the row decides who and what is drawn: body, clothes, gear, `item`, companion; you add and swap nothing).

## The sheet (E-0393's third foe layout, ten boxes; idle B is written by the template)

| Slot | Box | What it is |
|---|---|---|
| `idle` | narrow | the battle stance, the weapon named and placed; the walk copies this carry |
| `hurt` | narrow | rocked by a blow from the right; the stance, the guard, the face (the template adds the tears for people and a mark for monsters) |
| `cry` | narrow | the battle cry: it now opens every boss fight (point 294), so it must read as a challenge: a roar, a threat, the weapon or fists at head height at most |
| `kneel` | narrow | injured but still fighting, lower in the same spot as idle (it alternates with idle for a debuffed foe): one knee down, sagging on the haunches, the base slumped; still facing right, defiant |
| `windup` | narrow | the attack's start, matched to the attack: the same stance and weapon, drawn back upright or across the body, never behind the hip or the back |
| `attack` | WIDE | the signature move to the right: the body stays on the left, the reach runs right and ends inside the box; one clear line of action |
| `corpse` | narrow | clearly dead, never asleep: a narrow crumpled heap where it stood (no wider than the figure standing), limbs limp, eyes blank, the weapon fallen beside or across the body |
| `castWindup` | narrow | the second move's start (every archetype has one: E-0401's ground slam, double throw, brew, shield push, sword point, open palm, lob, bloom) |
| `cast` | WIDE | the second move to the right: the casting hand, mouth, focus or weapon thrust forward clear of the body, toward where the row's `item` says the cast leaves from |

**No painted effects** (point 261): the game draws every swoosh, beam, glow, fire, spark, smoke, breath, spell and aura. Write the body, not the effect: "the open palm thrust out to the right", "the jaws gaping toward the right", never "a fireball leaving the palm". A thrown weapon or rock is drawn only where the pose says, just leaving the hand.

**Gear where it shows:** a worn or slung item sits where the side-on, right-facing figure shows it, never on the hidden far side or behind the body. A big weapon or boulder in a narrow box is held at the side or across the chest.

**The face** (notes.md section 4): an enemy's, turned on the heroes to the right; never friendly. People: a hostile look in the persona's colour (a sneer, cold contempt, a zealot's glare); a smile is rare and evil (a cruel smile, a predatory grin) and says so. Monsters: their own menace as the row's `look` and `tone` say (terrifying, majestic, eerie, savage; a cute row is spiteful, never sweet). A faceless creature shows it in posture and stance. Tongue-out: at most one row a type, only where absolutely in character.

**Companions** (Animal Masters and any row whose gear names a creature): sized against the foe and placed in every box, close (at the feet, at the hip, on the arm or shoulder); it never leaves the box. It may join the attack (lunging right beside the master).

**Monsters** without feet (slimes, ghosts, plants, eldritch things): name their base instead (a jelly base, coils, roots, a trailing hem of mist, hovering low over the ground) in every box. A flyer hovers a little above the ground line in its narrow boxes, wings folded or half raised, never spread past the box.

## Bosses only: the splash

A boss also gets `splash: { expression, pose }` (point 244: splash for bosses only), used by the boss splash call (E-0401 `demo-splash.mjs` DEMO entries are the examples; read `bossSplashPrompt` there to see the lines around yours):
- `expression` (6-30 words): the hostile look aimed at the viewer, who is the squad: a villain meeting the heroes. A step grander than the sheet face: imperious, wrathful, triumphant; monsters majestic, terrifying.
- `pose` (15-40 words): toward the viewer or barring the way (stepping forward, the weapon or cast aimed at the viewer, a looming lean, a rearing creature), the whole body in view, the weapon along the panel's height or diagonal. **No two splashes in a type alike** (leaps, lunges, twists, crouches, floats, power stances, a look over a raised weapon, the weapon planted with the hands stacked; heavy builds plant wide, lean builds twist and leap). No scenery. No leap in a short skirt. A long weapon held beside the body, not across the crotch.

## Output: `poses/<slug>.json`

A list in the table's order (row i of the poses = row i of the table):

```json
[{ "name": "<the row's name>", "rank": "normal", "archetype": "Guardian",
   "held": ["plank shield", "tree-limb club"],
   "poses": { "idle": "…", "hurt": "…", "cry": "…", "kneel": "…", "windup": "…", "attack": "…", "corpse": "…", "castWindup": "…", "cast": "…" } },
 { "name": "…", "rank": "boss", "archetype": "Guardian", "held": ["…"],
   "poses": { … }, "splash": { "expression": "…", "pose": "…" } }]
```

`held`: the short names of the things the foe carries (weapon, shield, focus, a carried companion's name, e.g. "raven"), each written word for word in every one of its pose lines and its splash pose, so it stays in the picture frame to frame (a natural weapon, claws or jaws, needs no entry: `[]`). Keep it to what the row's `gear` gives; two at most where you can.

## Check, then hand back

Run `node pose-check.mjs <slug> …` (from this folder) and fix until every type is `ok`. It checks the row order, the slots, word counts, the held names in every box, the feet, narrow-box reach, wind-ups, painted-effect words, faces, tongue-out and splash sameness. It cannot see whether a pose fits its box, matches the gear, or repeats an idea, so read your own rows side by side across each type before you hand back: the 16 attacks of a type should be 16 different moves, and each archetype's attack should read as that archetype.

Return: per type, ok, and one line on anything you were unsure of.
