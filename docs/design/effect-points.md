# The one pass over all art: effect points for Godot (what is read, on which pictures)

One cheap look by Haiku at every picture that needs it, once, so that the game knows where effects, lights and movement start (D-1103 point 3752). Seen by the designer on [One pass over all art](https://claude.ai/artifact/Yc45oLY33J6fromo2o8tMC) (point 3757; source `effect-points-page/`).

**The rule: a set gets its pass only when its pictures are final and its questions are complete.** Everything the game will ever want to know about a picture goes into the same look. Answers are kept as Haiku gave them, and code turns them into data, so a better rule needs no new look (E-0658). A picture drawn again gets its look again.

## Before the pass starts

1. **The list of effect kinds is closed first: [particles.md](particles.md) (59 kinds and the attacks, final, point 3796).** v5's 39 kinds and 10 weathers stand in `v5/src/web/stage/particles.js`. A kind added later would mean a second look at everything. Held against sprites, rooms, curios, fort rooms and decorations (E-0741).
2. **What each kind looks like in Godot** is made and shown to the designer (below). The look can still change after the pass; the kinds and points cannot.
3. **A pilot of about 20 a set, drawn onto the pictures and moving,** before each bulk run. Known to check: Haiku gave 2,557 of 4,680 curios a "breath" and 1,212 a "glint", which looks like far too many; code can drop them without a new look.

## The sets

| Set | How many | What is asked | State |
|---|---|---|---|
| **Sprites of mercs and thralls** | 6,212 sheets of 14 pictures | height; body points (head, mouth, neck, chest, hands, belt, ground, crown, shoulders, feet); held things (grip, tip, where the blow swings, where it glows); its own effect sources; what hangs and swings (hair, cape, tail); what stands still beside the person; **how far the second picture of a pair moves so nobody jumps** (work, wind-up and attack; FT-171) | **accepted and running with the final list (points 3787, 3796, [particles.md](particles.md))**: columns by folder 4 (E-0738 `columns.py`), read by folder 1 (`final.py`); its first 130 sheets, and 922 in the earlier test, are read again ([E-0737](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/README.md)); its pilot of 20 is accepted |
| **Enemy sprites** | 4,608 sheets | as the mercs, for their own layout; the only pair is wind-up and attack | accepted (point 3811), full run on (E-0744 `bulk_units.py`) |
| **Envoy sprites** | 72 sheets of 14 pictures | as the mercs; the pair is the two of giving the job | accepted (point 3811), **marked** (E-0744 `raw/bulk/envoy`) |
| **Quest curios** | 4,680, before and after | effect sources; where each skill touches it; the ground for its shadow | places done (E-0676 `points.json`); the kinds: too many were forced (point 3811); marked again by a strict rule (E-0744 `curio2.py`), accepted (point 3814); **all marked** 30 December (E-0744 `raw/bulk/curio`): about 3 in 10 have something that moves; 20 by chance wait for the designer |
| **Quest rooms** | 4,320 | effect sources (the exact question: [particles.md](particles.md) section 4; no mark for weather, point 3791; hanging cloth sways once it is cut out, points 3896, 3898: E-0755) | accepted (point 3807); **all marked** 30 December (E-0744 `raw/bulk/quest`), 32,252 marks; 20 by chance wait for the designer |
| **Fort rooms, tiers 1 to 4** | 404 and 34 front pieces | the same as quest rooms; also the fire, forge, still or trough that works only while somebody works there | **marked and accepted** (point 3825; E-0744 `raw/bulk/fort`); the places for people and the decoration are known (`rooms.json`) |
| **Fort rooms in other seasons** | 85 | only what differs from the same room (snow, bare trees, a frozen pond) | accepted, **marked** (E-0744 `raw/bulk/season`); `seasons` in `rooms.json` (E-0739) |
| **The fort's outside** | the pieces of six tiers | chimneys, lit windows, the flag's place: known (`kit.json`). To add: roof edges for rain, snow and icicles (by code, from the outline); torches | mostly done |
| **Decorations** | 161 | effect sources (each has one by design, pt 3775; the concept names it, so Haiku is asked only where it is), what sways, its foot on the ground | **done** (`v6/decorations/decorations.json`; [decorations.md](decorations.md)) |
| **The lands** | 14, each in layers | what glows at night, running and glinting water, falls, smoke, where birds and ships pass; swaying trees ([land-and-sky.md](land-and-sky.md) "Polish for v6") | marked in summer and in the deep ground, (E-0744 `lands.py`, `raw/lands-ok.json`), moving on the page by day and night; **accepted** (points 3829, 3831); what the other seasons change: `raw/lands-seasons.json` |
| **The foyers of the reveal** | 6 | every flame by itself, lamps, moonbeams, runes | **done by hand** (E-0744 `hall/`, [particles.md](particles.md) section 9, points 3811, 3814): accepted |
| **The fort's screen at the gate** | a handful | the same, by hand | when the final pictures stand |

**Never any effects** on art that looks drawn on paper: the world map, the title screen, woodcuts, the journal's and guides' drawings (point 3822).

**Not part of it:** the captive's ankle cuff. It is worn on the reveal screen only (point 3754) and is placed when that screen is built ([concept-art.md](concept-art.md) FT-117).

**No pass:** splashes of units and enemies, event and newspaper pictures, goals, woodcuts, icons, relics, chests, the pictures of a tier's rise, paper drawings. They are printed or painted things, or the game lays its glow round the whole outline by code. The covers of unknown recruits have their own motions ([concept-art.md](concept-art.md) FT-117).

**Later, when drawn:** rooms of tiers 5 and 6 (v6-todo C1), and any merc or thrall added later (point 3802).

**Everything but the sprites, on one page for the designer (points 3787, 3796: accepted):** [What else needs effects](https://claude.ai/artifact/WgrYCm2c75AzUqHUaoV1A7) (source `effect-points-page/needs/`).

- *New table columns first, filled from the concepts, then the look:* quest rooms (31% of 4,320 concepts name something that moves), fort rooms (always on, or only while somebody works), curios (before, after, what each skill sets off; this also cleans the marks, which have "breath" on 4,820 effects and "glint" on 1,315 over 9,360 pictures). Envoys (72 sheets of 14 pictures): the mercs' columns. Decorations have theirs (what moves).
- *Only a table, no picture to mark:* 22 battle items, the states in a fight, the 12 quest mods, footsteps by the room's ground, weather, building and digging, moments on the screen. One table, then a moving demo, as with the weapons.

## Added to the sprites (point 3758)

*Accepted by the designer. The words of the question: [E-0738](../../experiments/E-0738-the-sprite-question-second-version-left-and-right-waist-hidd/README.md). Points are named left and right as seen in the picture, the belt is the waist, and "hidden" is an answer, so nothing is placed where it can't be seen. The sheets read before this are read again.*

- Where something leaves the person through the air: a thrown knife, an arrow, a spell, a breath. Two held things each have their own trail.
- Where the work happens (the anvil, the log, the dough), and what flies off it. Today only the tool's own end is asked.
- In front of or behind the body: each hand and the held thing, so that a glow or a trail is drawn on the right side.
- Whether the weapon changes hands between wind-up and attack (seen on about 10 of 40 sheets).
- Others in the picture (a dog, a patient): their place, so that they get their own shadow and no effect starts on them.
- The eyes, open or shut, for a glow and for tears.
- One optional contact point in any picture but walking and fighting, with the effect that fits (point 3776).
- What pours: where it starts, its middle and where it lands. Bottles, jugs, lanterns and horns: where they pour, shine or sound (point 3776).
- Things in the air: a word and a box for each (point 3776). Wings, chains and hanging things swing as hair does.
- How the attack is done and what flies, one word each: with [the effects by weapon](https://claude.ai/artifact/Yc45oLY33J6fromo2o8tMC) (accepted, point 3779): the weapon decides the shape, the damage type the colour and the bits. When the picture already shows the thing flying, the game's own one starts from there.
- Not asked: a sword's tip or a staff's end on the floor; code knows the ground (point 3776).
- Work kinds beside the 39: wood chips, stone chips, clods, splashes, flour, feathers.

## The table or Haiku (point 3779)

*Accepted (point 3782). It must work on characters drawn in the game too. No picture is drawn again for it: the columns are added, filled from the pose texts by Opus (points 3925, 3927), then corrected by what Haiku sees. Adding a unit: [unit-art.md](unit-art.md) section 8, "The effects of a sprite".* **The table says what is in a picture, Haiku says where it is**, because the table is written before anything is drawn. Haiku is given the columns, and where the drawing differs, the drawing wins.

- **New columns of the pose table (rules for the writer: [sprite-columns.md](sprite-columns.md)).** For the person: the things they own (kind, and which end does the work), how they attack, what flies at the enemy. For each picture: what is held, what is struck or worked on and the effect that fits, what needs a particle effect, what pours, who else is there, what is in the air, what is heard (point 3783).
- **Haiku:** trails (grip, base, tip, the tip halfway through the swing), the hand that holds, the body points or "hidden", where a shot or spell leaves, what glows on the weapon, the contact point, the curve of what pours, the boxes of others and of flying things, in front or behind, the eyes open or shut (the text is wrong on about one in five), what hangs, **what needs a particle effect** (point 3782: anything that would keep moving, shining, drifting or falling by itself; one of the 49 a person can have, [particles.md](particles.md); or a word of its own), what stands still, what the artist changed.
- **Code:** the cut-out, the ground, the height in the game, the full sweep, an end resting on the floor, and that each point lies on the drawing.
- **A character drawn in the game:** the AI that writes the 14 poses fills in the same columns in the same answer; when the player edits a pose, one small text call fills them in again; then the same question to the game's own cheap vision AI and the same code. A point that is missing or makes no sense gives a plain effect at the middle of the body or weapon. Tried on two that v5 drew (E-0738 `demo16.py`): both came through whole. What Haiku leaves out and the table knows (how the attack is done, what flies), the table fills in.
- **Tried on 15 people read twice** ([E-0738](../../experiments/E-0738-the-sprite-question-second-version-left-and-right-waist-hidd/README.md) `table.py`): with the columns a held thing is found in only one reading 5% of the time, not 18%.

## Asked in the same look, whatever the set

- **Is something plainly wrong** (a third arm, a cut edge)? Only as a remark; never a look for this alone (art.md).
- **Sound comes from the table, not from Haiku** (point 3783): one word a picture, filled from the pose text, and the word says how it plays ([sound.md](sound.md) "The fort"). In rooms and curios the kind of an effect says what is heard (a fire crackles, water drips).
- **What code finds alone is not asked:** outlines, the soles on the ground, shadows under a standing person, empty borders.

## Who decides what about the effects (point 3753)

*Claude's proposal:*
- **Claude, without asking:** which kinds there are, where they start, how many, their colours from the picture, when they play, the graphics settings, the speed. Start: E-0397's quality, which the designer has seen, and the element and weapon rules in [presentation.md](presentation.md) "Effects".
- **The designer's eye, twice:** (1) a page or a small Godot scene where every kind moves on our real pictures, with one fight: do they fit the drawn style, are they too much or too little; (2) the first finished room, fort and fight in the game. Haiku and Claude can check that an effect starts at the right place, not whether it looks good in motion.
