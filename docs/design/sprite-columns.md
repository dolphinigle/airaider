# The sprite table's columns: what is in each picture, and what the drawing leaves out

For whoever, or whatever AI, writes the pictures of a merc or thrall: offline for the v6 table, and in the game when a player has somebody drawn. The designer, 29 December 2026: "before you fill in the columns, pls write the rules etc first, so that the ai image writer can undreestand" (D-1103 point 3787).

Each person has 14 pictures. The writer says for each what is drawn (8 to 16 words) and, in the same go, fills in these columns. The game then knows what to add and what to play. **The columns say what; where it is on the drawing is found afterwards by one cheap look** ([effect-points.md](effect-points.md) "The table or Haiku").

## Part 1. What the drawing leaves out, because the game adds it

The game draws, moves and repeats these itself. Painted in as well, they would hang still in the air.

- **Whatever leaves the character in the attack is not drawn: the picture is the moment just after it left.** The arrows, the bolt, the thrown knife, the stone, the fireball. The bow is bent or springing back, the hand is open, the arm is stretched out after it. The column says what flies and how many. (The designer on the archer, point 3787: "she should shoot three arrows -- and pls edit her sprite to remove her floating arrows".)
- Say it as what is seen: "She kneels stretched forward to the right, bowstring just let go, braid flying", not "as three arrows leave her bow".
- What stays on the weapon or in the hand is drawn: the arrow on the drawn string in the wind-up, the flask before the throw, a journal knotted into a swung scarf.
- **No painted trails, flashes, sparks, smoke, steam, glow, splashes, notes, hearts or "zzz".** The writer names the act that causes them (asleep, at the anvil, a steaming cup); the column names the effect.
- Things that hang in the air and are the joke or the act itself are drawn: juggled balls, a tossed horseshoe, flying pages. They go into "in the air".

## Part 2. How to fill the columns

- **Only what the texts say or plainly mean.** Asleep means sleep over the head; smithing at an anvil means sparks. Nothing that would merely look pretty.
- **Most things are empty in most pictures.** Someone who stands, thinks or talks needs no effect and makes no sound.
- **One word from the list, the nearest.** Only when none is near: "other: " and one word (effects and flying things only).

**For the person**

| Column | What goes in | Example, the archer |
|---|---|---|
| things | each thing they ever hold or strike with, up to 6: its name, its kind, the end that does the work. Two alike are two: "left club", "right club" | longbow, launcher, string |
| attack | what really strikes: swing, thrust, slam, lash, push, strike, claw, bite, shoot, throw, cast, breathe, sound, creature | shoot |
| flies | what goes through the air at the enemy, how many, whether at once or one after the other, how it gets there (straight, in an arc, along the ground, from above, from below, simply there), and its own colour when it is made of something that has one; empty when nothing leaves | arrow, 3, at once, straight |
| sheds | the one small thing that comes off the weapon or off what flies, because of what it is made of; empty for plain steel and wood. **The element is never written: the game knows it** | |
| weapon sound | what is heard when it strikes (the old question, see below) | bow |

- Magic that leaves the hand is "cast"; magic that stays on a held weapon is that weapon's swing or thrust.
- A thrown thing that stays on a chain or a string does not fly: it is a "lash".

**For each picture**

| Column | What goes in | Example, a smith at the anvil |
|---|---|---|
| holds | the things in the hands, the weapon or main tool first | hammer, tongs |
| struck | the thing touched, struck, pressed or cut at that very moment; empty while the tool is still raised | anvil |
| flies up | the effect that jumps from that spot | sparks |
| effects | what else would keep moving, shining, drifting or falling by itself, up to 3 | smoke |
| pours | the liquid or sand that runs in a stream; drips are an effect | |
| others | every other person, animal or ghost | |
| in the air | things nobody holds that hang or fly there | |
| sound | the one main thing heard close by, or quiet (the old question, see below) | hammer |

- **The enemy is never in a picture,** so never in a column either.
- **The two work pictures get the same sound,** that of the job rather than a voice: a flip between them is one stroke.
- **Wind-up and attack are quiet here:** the weapon sound is theirs.
- **The word decides how the sound plays** (point 3783; [sound.md](sound.md) "The fort"): *each blow* (hammer, chop, thump), *there and back* (saw, scrub, stir), *all the while* (pour, fire, strings, horn).

- **The two sound columns are the old question.** For every new merc or thrall the writer of the poses gives the sounds in its own answer, from the finished lists: [`pose-sounds.md`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds.md) ([sound.md](sound.md) "Made while the game runs"). `columns.md` still asks the old way, because the running read of the enemies (E-0744) stops when that file changes; when it has ended, both columns leave it.

## Part 3. The lists, the wording and the tools

- **The exact words an AI gets:** [`columns.md`](../../experiments/E-0738-the-sprite-question-second-version-left-and-right-waist-hidd/columns.md); the lists (kinds, attacks, flying things, the 49 effects a person can have ([particles.md](particles.md)), weapon sounds, sounds), the answer's form and the code that checks every word: `columns.py` beside it. A word is added there and nowhere else.
- **In the game:** the writer of the poses gets these rules with its own and answers both at once; when the player edits a pose, `columns.md` alone goes to the text model with the changed lines.
- **Drawn already:** no sheet is drawn again for this. The archer's three arrows were lifted off her sheet by code (`lift.py`; it takes only pieces that touch nothing).
- **Who fills them in: Opus at medium** (`opus.py` beside it, 12 people a call; points 3925, 3927), because it is reading, not looking. Haiku did it first and was replaced: against Opus it named another number of held things in 23 of 100 pictures (a comb left out, only the mirror named) and other effects in 30 of 100 (a burning skillet burned in one picture only). Low and medium agree nearly everywhere; low adds a little too much (a splash in a quiet foot bath).
