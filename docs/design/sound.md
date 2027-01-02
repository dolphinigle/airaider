# Sound effects: the core document

**Read this before anything about a sound effect.** Every sound of the game but the music ([music.md](music.md)) and the recorded voices ([voices.md](voices.md)). The designer, 30 December 2026: "pls separate between the UI sound effects (in general ui should be consistent, insted of every button with unique sound effect), and the "content" sound effects" (point 3910).

| | **Part A. Interface** | **Part B. Content** |
|---|---|---|
| **What** | buttons, menus, boxes, rewards, the paper, the week | people, enemies, curios, rooms, places, decorations, lands |
| **How many sounds** | one small set, the same everywhere | two shared pools, ambience and effects, as many as the content needs |
| **Who picks** | done, mostly the designer, by ear | Opus, for every single thing, in one pass |
| **State** | nothing to plan; a new screen takes from the set | the system, the lists and the picks for all content are done; **all 463 recordings are made** (assets `v6/sound`; unheard) |

**v6 coder:** read this page for what to build, then the [v6 sound guide](../../v6/tools/sound/README.md) for the data, the files and Godot. Names in `code` are sounds in `sounds.json` (`step-<ground>` stands for one sound a word). Lines marked *Claude's* are not the designer's rulings.

## The rules for both

- **A sound follows something the player sees or did.** Sound only shows: no rule of the game reads it.
- **An AI picks a word from a list; code only maps the word to its sound.** Nothing guesses a sound from free text while the game plays.
- **A missing word is never silence:** each kind has a fallback, given below.
- **No sound repeats itself exactly:** each play draws a pitch and a volume from the sound's own ranges, and a sound with several takes never plays the same take twice running.

# Part A. Interface

**One small set, used the same way on every screen.** A button never gets a sound of its own because it does something special: it takes the sound of its kind. Most are the designer's own picks by ear (points 1960 to 1981, E-0610); `pass`, `fail`, `stamp`, `send-off` and `homecoming` are *Claude's*.

## The set

| Kind | When | Sound |
|---|---|---|
| **Press** | the mouse moves onto a button | `hover` (very soft, at most every 80 ms) |
| | any button; a panel's main button; a tab or switch; Cancel or Back | `click`; `confirm`; `toggle`; `back` |
| | it can't be pressed | `deny` |
| **Open** | a panel, a menu, a box opens or closes | `open`, `close` |
| **Move** | pick up a person or thing; put it down | `pick-up`, `drop` |
| | put somebody or something in its place; take it out | `assign`, `unassign` |
| **Money** | gold goes out or is earned by a sale; gold found, from 100 on | `spend`; `coins-few`, `coins-pile` |
| **News** | a notice; a bad one; something got better; a skill's star | `notify`; `bad-news`; `level-up`; `star-up` |
| | a goal or a test: done, failed | `pass`, `fail` |
| **Paper** | the newspaper; a quest's poster; a stamp or signature | `paper`; `poster`; `stamp` |
| **People** | hire; take a captive; make a thrall; win over; join the squad; give a relic; decline or dismiss; somebody leaves | `hire`; `captive`; `thrall`; `win-over`; `squad`; `relic`; `decline`; `farewell` |
| **Big moments** | the week ends; a new Prestige tier; the squad leaves; it comes home | `week-end`; `prestige`; `send-off`; `homecoming` |
| **Rarity** | a find is shown | `loot-common` to `loot-mythic` |

- **A new screen or button takes the nearest line of this table.** Nobody plans it screen by screen; what sounds dull or wrong is changed in play.
- **The People line is closed:** those eight were picked one by one by the designer; no more are added.
- **A building's menu has no opening sound of its own.** It opens with `open`, and then its room is heard (Part B): that is what makes the Smithy's menu sound like a smithy (*Claude's*).
- **A story in the paper has no sound of its own** either: `paper`, `stamp` for BREAKING, and good or bad news from this table (*Claude's*).
- **Gold always sounds as coins.** A press that spends gold, sells something or delivers a side quest plays `spend` over its own sound; an upgrade bought keeps only its own.
- **Two sounds at one moment:** the general ones (click, toggle, confirm, back, open, close) wait 40 ms. An action's own sound replaces them; of several general ones only one plays: toggle, confirm and back win over open, open over close, close over click. A notice stays quiet within 400 ms of an action's sound and within 250 ms of another notice.

## The week and its rewards

- **A find's rarity:** `loot-common` to `loot-mythic` as a box's or ticket's card turns; several cards at once play the best one only. Common and Uncommon are one or two soft notes; the tunes start at Rare. A ticket's four rarities are common, rare, epic and legendary.
- **Quest loot** sounds piece by piece as each lands in the bag, 0.15 s apart, by the same rarities. Gold is `coins-few` as it pops out, then `coins-few` as it lands, `coins-pile` from 100.
- **Prestige:** `prestige` when a new tier is reached, never on a small step.
- **The report's news:** one sound after its popups are closed, the gravest first: somebody lost to hunger, thirst or escape `farewell`; a captive won over `win-over`; a captive made a thrall `thrall`.
- **A quest leaves and returns:** `send-off`, the shout of one of the squad (point 4333) in their own voice (`angry`), then a few of them laugh, each with their own **Laughing** clip (point 4101; v5: `cry-man`, `cry-woman`), and `stamp` once they have marched out. Home again: `homecoming`, then for each merc three `xp-tick`, their voice, and `level-up` if they gained one.
- **The quest's treasure** opens with `chest`. In the report a hurt merc is `hit-flesh`, a level gained `level-up`.

## Opening an unknown

The covers flying off ([the reveal screen](concept-art.md#to-build-it-in-v6-ft-117), FT-117). Only in v6. The designer left the choice to Claude (point 3632; E-0729).

| When | Sound |
|---|---|
| A cover shakes | `cover-shake-<stuff>`, from the shake's start; the burst cuts it off (0.06 s). Over it `cover-rise-<1 to 5>`, a drum roll that rises to the burst, by the highest star among those shaking |
| It bursts | `cover-burst-<stuff>` |
| 5 stars | `cover-five`, a low boom, under the burst |
| Feet, or the carried thing, land | `step-stone`; `drop` |
| With the burst, by the highest star among them | 1 star `loot-common`, 2 `loot-uncommon`, 3 `loot-rare` |
| The big card of 4, 4½ or 5 stars | `loot-epic`; `loot-epic-plus`; `loot-legendary` |
| The reveal screen is open | the music sinks to a seventh of its volume in 0.9 s, and returns as it closes |

- **The stuff:** cloaked people `cloak`; a cage `iron` or `wood`; a tied captive `rope`, `chain`, `wood` or `iron`; a relic tied in cloth `bundle`; a relic under a cloth shakes as `cloak` and bursts as `veil`. Which cage and bond is which, by kind and star: `covers.json`.
- **Nothing is given away early** (FT-085): the shake tells only what the cover is made of, which is in plain sight. The boom and the tunes start with the burst or after it. The rising roll tells the star, which stands over every cover anyway (D-1103, 2 January 2027).
- **Several at once:** of one stuff one sound, at most three stuffs, each at 0.6 of its volume.
- **A treasure chest** keeps [its own opening's sounds](concept-art.md#the-lootbox-notes-for-the-v6-implementor-ft-118); a find of 4½ stars plays `loot-epic-plus`.

## Building

**Building** ([the four animations](concept-art.md#the-forts-animations-notes-for-the-v6-implementor)); these take the place of v5's three knocks. `level-up` ends each, as now.

| Moment | Sound |
|---|---|
| The drape falls | `build-cloth` |
| Hammers and a saw behind it | `build-tools`, once |
| It is blown out and whipped away | `build-off` |
| A room, floor or roof lands | `build-land` |
| A pickaxe strikes; the earth bursts | `work-pick`; `build-earth` |

Anything set down without a building time (a stair, a decoration) is `assign`.

# Part B. Content

**The sounds that depend on which thing it is.** A curio, a person's work, a room, a fountain: Opus reads each one and says what it should sound like. The designer: "we want to get the haiku sound effect pass one and done. this includes sprite sounds, curio, etc." (point 3910).

## The principles

What the designer settled while the system was made; they decide any new case (*Claude's* where marked).

1. **Interface and content are two things.** The interface is one small set, the same everywhere; only content sounds like what it is (3910).
2. **Two pools.** Ambience is simply there and runs on without a gap until one leaves; an effect is what somebody does, and ends (3911, 3932).
3. **An attack is layers, never one sound for each combination:** how it starts, how it lands, what the weapon is made of, the element, what is struck when that is an enemy (3912, 3947). An element has several sounds and each is shared by several blows; it is never one per weapon (3920).
4. **Sound effects are never human noises.** Talk, laughter, sighs, gasps, snoring, licking belong to the voices (3928).
5. **Quiet is the normal state.** A person sounds in the attack and at work; leisure is mostly quiet and otherwise ambience; all other pictures are silent (3929). When nothing near fits, silence beats a wrong sound (*Claude's*).
6. **Loudness is part of the pick:** soft, normal or loud, by the person's size, force and tool (3930).
7. **From texts, never from pictures; by Opus, never Haiku.** Haiku is for seeing (3925). In the game the AI that writes the poses gives the sounds in the same answer (3920).
8. **One finished sound by its plain name,** as somebody would say it: "throw" and "food" put together make nonsense (3925).
9. **One closed list, shared by all.** It grew while everything was read; a new sound comes in only when several things need it or it is something special (3925, *Claude's* measure: about eight). Any other name is turned into a listed one by code, offline and in the game (3934).
10. **Nothing gets a sound for something it never does:** enemies don't walk; the faction homes have none (3933).
11. **Places are heard close by,** as in RimWorld: a room and its decorations only when the camera is near or the building's menu is open (3791, 3939). So many things may sound without noise.
12. **The player can change what a sprite sounds like,** so the lists are sorted by what one would look for (3939, 3940).
13. **The list first, then the recordings.** Every recording is heard by the designer; ours, a free library's, or a made one (3907, FT-180).

## Two pools: ambience and effects

The designer: "feels like ther should be two pools, the "ambience" and the sound effect" (point 3911). **The test (*Claude's*): if nobody did anything, would it still be heard? Then it is ambience.** A hearth that crackles is ambience, lighting it is an effect (point 3920). Opus never chooses between the two: each question allows only one pool. A person's picture has two questions: what they do (effect), and what sounds by itself beside them (ambience, mostly nothing).

| Pool | What it is | Examples | How it plays |
|---|---|---|---|
| **Ambience** | what is simply there | wind, rain, a hearth, a fountain, tavern talk, a parrot | **all the while**, or **now and then** at odd times |
| **Effects** | what somebody does, or what happens | a hammer blow, a sword hit, a chest lid, a footstep, water being poured | **once**; **on each blow** (hammer, chop); **there and back** (saw, scrub); **while they do it** (pour, play a lute) |

- **Each pool is shared by everything that needs it.** A fire is a fire in a curio, a fort room, a quest room or a decoration; the fort and the decorations need no set of their own.
- **Each has its own volume slider,** Effects and Ambience (called Surroundings in the options), as in v5. Voices have a third, beside them and not under Effects (*Claude's*).
- **All ambience comes at one loudness** (-23 LUFS, `tools/media/sound_lists.py`) **and lies well over 10 LU under the music** (4375). **The music comes at -27 LUFS as the game starts,** 10 dB louder than in 0.6.4, where it was almost unheard (4535); every slider stands at 80 of 100, one more holds for everything, and each has 8 dB above that (*Claude's numbers;* `Sound/Buses.cs`).
- **Two effects of one name can still differ:** a smith's hammer on the anvil is not a war hammer on a skull.

## What Opus reads

**Texts only, never pictures** (point 3922); what the marks of the moving effects found in a room's or curio's picture is handed over as words. In the game the poser gives the sounds in the same answer as the poses. For a person's picture the answer is the finished sound itself by its name, not an act and a material.

Each thing is asked once, for all its sounds together.

| Kind | Pool | How many | What Opus says for each | Today |
|---|---|---|---|---|
| **Mercs and thralls** | effects; leisure is ambience | 6,212 | the attack (its layers) and the work; how loud each of the two is: soft, normal or loud (point 3930); leisure is ambience, mostly quiet (a flute, a toy water wheel); every other picture has none (point 3929); nothing for a blow on them (point 3947) | a word from a closed list of 45 (E-0738) |
| **Enemies** | effects | 4,608 | the attack; what they are made of when struck; what kind of cry | words from closed lists; a cry and a fall for each kind, done |
| **Envoys** | effects | 72 | as mercs | closed list |
| **Curios** | both: waiting is ambience, the rest effects | 4,680 with 9,393 actions, and the second persons of 721 (`q001-o3-4-1`) with the sounds of the first | what it sounds like while it waits, if anything; each skill's work on it; how it gives way; how it goes wrong; what is heard afterwards | v5's curios only, 16 materials and 20 actions |
| **Quest rooms** | ambience; the step is an effect | 4,320 | a step on its ground; up to 3 things heard in it | v5's rooms only |
| **Quest places** | ambience | 360 | the background of the whole place: its air, its life, what is far off | 230 backgrounds, sorted by v5's names; 14 enemies borrow another's |
| **Fort rooms** | ambience | 404, and tiers 5 and 6 from their one line | up to 3 things heard in it: fire, water, machines, guests, animals; which only while somebody works | one sound, from the painted effects |
| **Decorations** | ambience | 161 | one sound, or quiet | none |
| **Lands round the fort** | ambience | 14 | the background by season and at night; what calls or crashes now and then | 14, summer and winter only |

- **Ambience never stops by itself** (point 3932): it runs on without a gap for as long as one is there, like a crackling fire or rain; a bird or a bell comes back now and then.
- **Quiet is a good answer.** Somebody who stands and thinks makes no sound; a candle neither.
- **Opus gets what the picture has:** the name, the concept, what each action does, before and after, and the moving effects marked on it, so that a painted fire is not forgotten.
- **Never a human noise (point 3928): "the purpose here is SOUND EFFECT not nhuman ones. human ones are via a separaet sysetm".** Talking, laughing, gasping, sighing, growling, sobbing, snoring, singing, whistling, kissing, licking, eating and drinking are not in the list; the voices are [voices.md](voices.md)'s. A picture with nothing but such a noise is quiet.

## An attack is layers

**The whole system is accepted (points 3920, 3922): E-0758 [system.md](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/system.md):** closed lists that combine, among them materials for weapons and bodies; several sounds for each element, each shared by several blows; effects and ambience apart.

Never one sound for every combination: the layers play together (the designer: "yes we should have layers", point 3912). Eighteen weapons, six elements and nine bodies make every attack out of a few dozen sounds, and a new weapon works with every element at once.

| Layer | When | Who picks it | A frost sword on a skeleton |
|---|---|---|---|
| **Weapon** | the swing, then the landing | Opus, once for each person and enemy: "sword" brings both | the whoosh of a sword, the cut |
| **Element** | on the landing, short and on top; plain Physical has none | the game, from the attack's element | a crack of ice |
| **Body** | on the landing | Opus, for each enemy: what it is made of. **Mercs and thralls have none** (point 3947): a blow on them is heard by its weapon and element, and by their voice | rattling bone |

- **An element has several sounds, and each is shared by several blows** (the designer: "you want multiple fire effects but one fire can be used by several", point 3920). *Claude's five:* quick (cut, chop, claw, bite, slap, punch), piercing (stab, small shots, stings), big (smash, burst, out of the ground), snapping (whips, nets), long (beams, waves, curses). Louder and deeper on a heavy blow, by the rules under "Fights".
- **Opus never names an element for a weapon:** a relic or an ability can change it during play.
- **Magic** has its shape in place of the weapon (a ball, a beam, a wave, roots from the ground), said by Opus, and the element on top in the same way.
- **Harm that lasts** has the sound of its own element, softly: burning, freezing, crackling, withering, a holy brand; bleeding for Physical. Today all sound like poison. (*Claude's*)
- **A critical hit** is one more layer, a block takes the body's place.

### How an attack plays

*Claude's, accepted with the system (points 3920, 3922).*

| When | What is heard |
|---|---|
| It leaves | `start`. Magic: the element's **cast** with it (plain magic for Physical) |
| It flies longer than 0.3 s | what flies: whistle (arrow, bolt, spear), whirr (knife, axe, disc), tumble (stone, bottle), flutter (card, net), fizz (bomb), rush (wave, shards); magic: the element's **hold** |
| It lands, all within 20 ms | `blow` at 1; the element's hit of that blow's kind at 0.9, with a longer tail; an **enemy's** body at 0.8 and what is under it at 0.4; `touches` at 0.7, **only for smash, slap, thump, lash, wrap, burst and swarm** (a cut or a stab sounds of its edge, not of its material); `along` at 0.4 |
| After | critical, blocked and the other outcomes; the element's **linger** while its harm lasts |

- **Never twice:** `touches` is left out when the enemy's body is the same material (a fist on flesh); fire in `along` is left out when the element is fire.
- **A block** has its own sound in place of the body's. **A beam or stream** holds as long as it is seen. **A song** strikes no body.
- **Several at once:** three arrows let go together are one start; the first lands whole, the others only their blow, 60 ms apart. Several enemies: one blow, at most three bodies.
- Which kind of element hit a blow takes, and what each flying thing does in the air: `SHAPE` and `FLIES` in E-0758 [`lists.py`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/lists.py).

## The pass, in order

The designer's order (point 3925):

1. **The demo:** 20 people, by ear. *Done.*
2. **The full list** (*done, "The finished lists" below*), by reading the poses that exist: Opus at low effort picks each sound by its plain name from the list so far, or writes "new: " and a name when none fits. New names that mean the same are joined; the list grows as more is read.
3. **The prompt that writes poses picks the sounds too,** in the same answer, for every pose to come, offline and in the game. **The game checks every name against the finished list** (point 3934): exact, else the near spelling, else the table of joined names from the full reading; what is left becomes a plain sound that suits the weapon, or silence for work. Code only, no second AI call.
4. **The existing pose tables get their sounds afterwards.** Then curios, rooms, places, decorations and lands the same way. Not the faction homes, and no walking sound for enemies: they never walk (point 3933). **Done, 30 December:** the picks of the full reading are data by id, one file a kind (people, enemies, envoys, curios, quest rooms, places, fort rooms, decorations, lands), in E-0758 [`sounds/`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/sounds), not copied into the tables: `fill.py` writes them, takes in the new people's answers from their rows, and checks every name against the lists (none unknown). v6 joins them to the content by id.
5. **Have, find or make** each recording: from our own library, else built from others or with code, else on one list the designer downloads. They trust the choice and don't listen first (point 3961); Claude checks by an ear model and by measure (E-0758 `cut.py`). **Done, 30 December, all 463:** the assets repo's `v6/sound/`, the table `sounds.json` there (name → files, `plays`, `loop`, licences); the build check is E-0758 `store.py check`: every listed name has its files, every file a licence. **The game's credits name** Joseph Sardin, BigSoundBank.com, and the National Park Service: both ask for it.

**Example** (the wishes are *Claude's*):

| Thing | Wishes |
|---|---|
| **Upside-down bell**, filled with the pilgrims' coins | waits: quiet. Roguery, takes the coins out one by one: *single coins lifted softly*, on each blow. Tailoring, lifts them out in a cloth bag: *coins sliding into cloth*, once. Gives way: *a bag of coins*. Goes wrong: *a big bronze bell booms* |
| **Walkway of bells**, a quest room | step: *polished wooden boards*. Heard: *bronze bells swinging in the wind*, now and then; *a garden pond*, all the while |
| **Alchemy Lab, tier 2, underground** | *a small hot spring*, all the while; *thick bubbling kettles*, while somebody works |

## The finished lists

**Accepted (point 3939): 174 effects and 148 ambience sounds.** As data: E-0758 [`list.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/list.json) (name, category, how an effect plays: on each blow, back and forth, as long as they do it, once); made by `categories.py`, which stops when a sound has no category or two. To look at, with who uses each: the tab "The sounds" of https://claude.ai/artifact/NPi2mm6FmUbRP1L5c5mNq5.

**The player can change the sounds of a merc's or thrall's sprites,** so the lists are sorted by what somebody would look for (the categories are *Claude's*, left to me). The same 19 for both kinds; each sound stands in one.

| Category | Effects | Ambience |
|---|---|---|
| **Fighting** | 11 | 5 |
| **Metal and smithing** | 15 | 6 |
| **Wood** | 15 | 5 |
| **Stone and earth** | 12 | 7 |
| **Water and wet things** | 13 | 13 |
| **Fire and steam** | 6 | 8 |
| **Ice and snow** | 5 | 2 |
| **Wind and weather** | 3 | 8 |
| **Plants** | 5 | 4 |
| **Cooking** | 13 | 3 |
| **Cloth, leather and rope** | 17 | 4 |
| **Paper, pens and paint** | 7 | 1 |
| **Coins, glass and small things** | 15 | 5 |
| **Doors, locks and traps** | 7 | 3 |
| **Machines and wheels** | 7 | 8 |
| **Magic** | 3 | 7 |
| **Music and bells** | 10 | 15 |
| **People moving** | 6 | 9 |
| **Animals** | 4 | 35 |

**The picker** (*Claude's, not drawn yet*): work offers the effects; beside the work and leisure offer the ambience. Categories first, then its sounds; a press plays one; a search field; "none" always there. Loudness is three buttons. The attack has its three short lists, each in groups: how it starts (swings, shots and throws, body, magic, music), how it lands (sharp, hard, whipping, wet or many, magic and bursts), what the weapon is made of (metal, hard, soft, loose or wet, unreal); one press plays the whole attack.

## After the pass: one prompt for effects and sounds

The designer, point 3913: what exists gets its sounds afterwards, and from then on the prompt that asks for the moving effects asks for the sounds too.

| Prompt | Asks for sounds today | After the pass |
|---|---|---|
| **New mercs and thralls,** offline and in play: the writer of their poses | yes, `pose-sounds.md` (E-0758) | stays |
| **People and enemies that exist,** from the texts of their pictures: `columns.md`, `columns.py` (E-0738) | yes, from 45 words | its two sound columns leave; their sounds come from the full reading (E-0758 `sounds/`). *To do once folder 4's enemy run has ended* |
| **Rooms, curios and other things,** from their texts: `mark.py` (E-0744), `places.py` (E-0741) | no | the question is added, with both pools as its lists |
| **Where an effect sits,** from the picture | no | stays without: a sound has no place in the picture |

- **The lists are closed from then on:** only the first pass wishes freely. "other: " and a word is allowed, so that a missing sound shows up.
- **Not before the enemies' run has ended** (E-0744, folder 4): it loads these files and stops when they change.

## What Opus is not asked

Short fixed lists that belong to the game's rules, each picked once by hand from the same pools (*Claude's*): the 12 weathers, the 6 elements, harm that lasts, the 29 abilities, 16 enemy traits and 16 battle items. They stand in [particles.md](particles.md), column "Sound", and below under "Fights".

## Made while the game runs

A merc or thrall drawn anew in play brings new sounds: "since unit arts can be regenerated mid-game including unit sprites so their sound effects may depend on that" (point 1990). **To build in v6; this section is the whole description** (points 3920, 3929, 3934, 3947, 3957). *The steps are Claude's, the rules in them the designer's.*

**In one line:** the AI call that writes somebody's 14 poses has one more field, `sounds`; code turns every name in it into a listed one; the result is saved with the sprites.

### The files

All in [E-0758](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs); v6 takes them as they are.

| File | What it is |
|---|---|
| [`pose-sounds.md`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds.md) | the words added to the pose writer's instructions, with all lists in them |
| [`pose-sounds-alone.md`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds-alone.md) | the same question by itself, for a pose changed by hand: the server asks it when the figures are drawn, as a step of that request ([Units](v6-modules/Units.md) part 10) |
| [`pose-sounds.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds.json) | the data for the check: the five lists (`sounds`, `ambience`, `start`, `blow`, `material`), `other names`, `stand-in` |
| [`pose-sounds-cases.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds-cases.json) | 21 answers with what the check must make of each: **v6's check is right when its result is the same as `stored` for all of them** (`log` only shows what Python noted) |
| [`pose_sounds.py`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose_sounds.py) | the check itself, `check()` and `name()`, to carry over; `make` writes the first three, `cases` the fourth, `categories.py` writes `list.json`: never edit those by hand |
| [`list.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/list.json) | each sound's category (for the picker) and how it plays (`plays`). **A sound's key is its pool and its name:** hammer on metal, leaves rustling, small bell and fiddle are in both |

### New poses: step by step

1. **The instructions** of the call that writes the poses are the poses' brief (E-0646: `HEAD` of `table.py`, then `art.md`), an empty line, then `pose-sounds.md` whole. Last, because the poses are written first and never bent to get a sound.
2. **The message** is the one for the poses, unchanged. In its last line, which names the fields of the answer, `"sounds"` stands last.
3. **The answer** has it beside the poses. For a Desert medicine grinder, whole:
   `"sounds": {"attack": {"start": "heavy swing", "blow": "smash", "touches": "hollow metal", "along": [], "loud": "normal"}, "work": "pestle pounding in a mortar", "work loud": "normal", "work beside": "", "leisure": ""}`
4. **Is it whole?** `attack`, `work`, `work loud`, `work beside` and `leisure` must be there. A missing one is not the same as an empty one. **In the game nothing is sent twice** ([Asks.md](v6-modules/Asks.md) section 10): what is missing takes the stand-in (attack) or silence (the rest) for new poses, and stays as it was for a rewritten pose; it goes into the log. Offline the call is made again. *(Claude's)*
5. **The check** (next heading) turns every name into a listed one.
6. **Saved with the sprites** these poses belong to, in the same form as the example. So they go live when the player keeps the new figures, and go away with them if the player keeps the old ones.

| Field | From which list | Empty means |
|---|---|---|
| `start` | start | not allowed: the stand-in |
| `blow` | blow | not allowed: the stand-in |
| `touches` | material | pure light or force, no material is heard |
| `along`, none to two | material | nothing rattles along |
| `loud`, `work loud` | soft, normal, loud | normal; for work that is silent: empty |
| `work` | effects (`sounds`) | silent work |
| `work beside`, `leisure` | ambience | nothing, the usual case |

### The check, for each name

Code only, no second AI call. The first that works:

1. It stands in that field's list.
2. In small letters, without spaces at the ends and without a leading "new:" or "other:", it does.
3. `other names` of that list has it: 2,300 names that AIs made up, each with the listed one it means. "Whisk beating in a bowl" is "stirring liquid". Forty mean nothing ("chewing", a noise of the mouth): silence, and that is right, not a failure.
4. A listed name is spelled almost the same: 95% alike for effects and ambience, 88% for the three short lists; the likest wins. "Alike" is 2 × the letters in matching stretches ÷ the letters of both (Python's `difflib`, Ratcliff and Obershelp).
5. **The stand-in.** `start`, `blow`, `touches` by the person's fighting skill:

| Fights with | start | blow | touches |
|---|---|---|---|
| Melee | light swing | cut | metal |
| Ranged | throw | stab | metal |
| Magic | gather | burst | (none) |
| Spirit | gather | touch | (none) |
| no fighter | light swing | thump | wood |

   Anything else unknown is left out: silence, never a sound by chance.

Then: `along` given as one word counts as a list of one, loses doubles and keeps two; an unknown loudness is normal; silent work has no loudness. **Only a name that came to step 5 goes into the log,** with the person's sentence, so that `other names` can grow.

### When which sounds are used

| What happens | The sounds |
|---|---|
| New look, or new poses for the same look | from the same answer as the poses |
| The same poses drawn again | stay |
| **The player rewrites a pose** | asked again with `pose-sounds-alone.md` (below); only that pose's are taken |
| **The player picks a sound** (the picker) | theirs, until new poses are kept or that pose is rewritten: the new answer then takes its place for that part; "Back to the game's sounds" brings the saved answer back *(Claude's)* |
| Units that come with the game | already picked, by id: [`sounds/people.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/sounds/people.json) |
| No AI | nothing is asked: a unit without an answer has the stand-in attack and silent work |

**A pose rewritten:** a call of its own, sent together with the one that reads what is in the picture ([live-pictures.md](live-pictures.md) section 1), one price for both; only when the wind-up, the attack, a work picture or leisure changed. Instructions: `pose-sounds-alone.md`. The message is six lines, the changed sentences among them:

```
<clothes>. Carries <the thing carried>
wind-up: <sentence>
attack: <sentence>
work, first picture: <sentence>
work, second picture: <sentence>
leisure: <sentence>
```

The answer is the object of step 3 without its name `sounds` (take it with the name, too) and goes through the same check. **Take only what belongs to the changed pose:** wind-up or attack → `attack`; a work picture → `work`, `work loud`, `work beside`; leisure → `leisure`. Read again, an untouched attack can come out a little different. Any other pose has no sound: nothing is asked. (`alone()` in `pose_sounds.py`.)

### How they are played

- **Attack:** in layers, "How an attack plays" above, at the loudness of `loud`.
- **Work:** by its `plays` in `list.json`: *on each blow* as the second work picture comes on; *back and forth* on every change of picture; *as long as they do it* runs on; *once* the same (for work there is no difference; elsewhere *once* is not repeated). `work beside` sounds under it.
- **Leisure and `work beside`** are ambience, by their own `plays`: *all the while* runs on without a gap, *now and then* comes back at odd times (a bell, an owl).
- **Loudness:** soft 0.3, normal 0.65, loud 1.15 of the volume, as in the demo the designer heard; leisure and `work beside` always 0.3 *(Claude's)*.
- Only close by ("The fort" below).

### Does it work on the game's cheap writer?

The offline tables were written by Opus. In v6 gpt-6-luna writes everything ([ai-credit.md](ai-credit.md), point 3479; Opus in [unit-redraw.md](unit-redraw.md) is v5's), which has **not been tried yet**; Haiku and Sonnet stood in for it (`cheap.py`, 30 December): ten people each, poses and sounds in one answer, and the sounds alone. All 40 answers came whole at the first try, with 4 names from outside the lists (all four now in `other names`). Sonnet picks nearly as Opus did. Haiku is right on most attacks, but leaves more silent (a flute at leisure, two kinds of work), and asked for the sounds alone it once made an archer's shot a wooden thrust. **When the AI server stands, first run the ten people of `ten.py` on Luna** and read them: names from the lists, bows that sound like bows.

**The same lists and the same check serve the offline tables and the game,** and the build check sees that every listed name has its recording.

# When content plays

Built and tuned in v5 for quests and fights; the fort's part is new in v6. **The word lists here are v5's: the pass replaces them, the timing stays.**

## The fort

The fort's own sounds, only in v6 (FT-066, FT-106; point 3632, E-0729). The rules are *Claude's*; nobody has heard them in play.

**The place** is two loops: the land's background, by land and winter or not (`land-beds.json`), and the week's weather.

| Weather | Sound |
|---|---|
| Clear | the background alone |
| Rain, Downpour, Thunderstorm | `wx:rain`, `wx:downpour`, `wx:storm` with `thunder` at each flash |
| Fog, Snow, Blizzard | `wx:fog`, `wx:snowfall`, `wx:blizzard` |
| Sandstorm, Ashfall | `wx:sandstorm`, `wx:ashfall` |

Both are muffled (below) while the camera is so close, or so deep underground, that no sky shows.

**People at work** sound as their second work picture comes on, the moment of the stroke. Everybody's is in E-0758 `sounds/people.json` (by the id in the unit tables): `work`, a name of the finished list, or empty for silence. *It takes the place of the 37 words of `work.json` (E-0729).*

- **A room is heard only when the camera is close to it, or while its building's menu is open** (the designer, point 3791: "should work like in rimworld, its only when you zoom in there or opening their production buildings"). With the menu open its people and its own effects sound at full volume, wherever the camera is (*Claude's*).
- **The room's own things sound too:** up to three at once, by the pass (*Claude's*; it was one, and 113 of 489 room pictures lost something, mostly behind a torch). Decorations are heard the same way.
- **Only who is on the screen is heard, and closer is louder** (the designer, FT-066: "like in rimowrld"): full volume at the closest view, silent when the whole fort shows, in between by how tall a person is on the screen. Left on the screen is left in the ear.
- **How a word plays** (the designer, point 3783: "smithing is sound efect every tap. pouring water is probably just consistent"; which word goes where is Claude's). **Now each name's `plays` in E-0758 `list.json` says it; the words below are v5's, for the way it feels:**
  - **On each blow,** as the second work picture comes on, every time: hammer, chop, pick, dig, nail, thump, heave, spar, blade, bow, gun, whip, drum, bell, dishes, coins, snip, slice, glass, chain, splash, magic, holy.
  - **There and back,** on every change of picture: saw, scrub, scrape, grind, crank, stir, cloth, paper, leaves, write.
  - **All the while,** one running sound that fades in and out with the work: pour, fire, strings, horn. *Their files are short takes of about a second: real loops are needed.*
- At most four people at once, the nearest to the middle of the screen first.
- **The calm pictures sound too** (*Claude's*), each with its own word or quiet, by the same ways, on each blow once as the picture comes on.
- **A new look made in play** brings its work sound with its poses ("Made while the game runs"). Without one: silence.

## On the way

**Footsteps** follow the room. Each room has one ground word: dirt, grass, gravel, sand, stone, wood, metal, cloth, mud, water, snow. `step-<ground>` plays at half volume on every footfall of the walk, for everyone who walks.

- Outdoors only: snowfall makes any ground but water `step-snow`; rain or a storm makes dirt `step-mud`.
- No word: under a roof, wood in a settlement and stone anywhere else; in the open, stone in caves, ruins, strongholds and sanctums, snow in the frozen north, else dirt.
- Rooms are open (`outdoor`), `sheltered` or `indoor`: the weather changes the ground only outdoors, and muffling (below) is only for indoors.
- **A raid at home** walks the hold's own rooms: each hold room has its own step in v5, and no location background plays.

**The place** is up to three loops at once:

1. **The location's background** (`amb:…`), one for all its rooms. Some locations share another's: always take the name from the location's `bed`.
2. **The weather** (`wx:<kind>`), every kind but clear, louder than the background. `thunder` plays with each flash of a storm.
3. **The room's one detail** (`room-…`), when its picture shows one: lava, fire, water, steam, bubbles, drips, swarm or arcs, the first of that order.

In an indoor room the weather and thunder are muffled, and so is the background if the location is mostly open air. Changing rooms plays a soft `rustle`; loops the next room shares carry on without a break. The briefing already plays the quest's place.

## Curios

Each skill's line on a curio has an **action word**, and each curio has a **thing word**.

| Step | When | Sound |
|---|---|---|
| The merc walks up | at once | `check-step` |
| They work | on each working stroke, about every 0.6 s | `act-<action>`. Long ones play once: heave, pour, burn, read, magic, pray, music, shoot |
| The result | 1.2 s after they start | `pass` or `fail` |
| The curio answers | 0.2 s after the result | `open-<thing>` on a pass, `shut-<thing>` on a fail |

- **Talking and threatening** are the merc's own recorded voice in place of the action sound: `base` to talk, `angry` to threaten.
- **A curio that is a man or a woman** answers with a recorded voice: `happy` on a pass, `angry` on a fail.
- **No word:** no action sound, and on a pass `lock-open` (`door` for a person).
- **A check the player skips** goes silently to its result.
- Action words: pick, pry, hammer, chisel, dig, chop, cut, heave, pour, burn, read, magic, pray, shoot, strike, talk, threaten, tend, sneak, music.
- Thing words: wood, metal, stone, pot, cloth, paper, plant, water, bone, machine, magic, fire, air, animal, man, woman.

## Fights

Each unit sounds like **its own look**, so two enemies of one type can differ. A look has a weapon word and a body word, and an enemy's look a voice word too.

- **Weapon:** blade, knife, axe, blunt, spear, fists, claws, bite, whip, slam, bow, crossbow, gun, throw, flask, net, machine, spell, song.
- **Body:** flesh, armour, bone, stone, metal, shell, plant, slime, spirit.
- **Voice:** man, woman, brute, imp, undead, ghost, demon, beast, bird, reptile, dragon, insect, plant, slime, bones, stone, machine.

| Moment | Sound |
|---|---|
| The fight opens | one enemy, once: `cry/<kind>` of the first one, or of the boss in its fight (points 4116, 4120) |
| A close blow | `swing-<weapon>` 0.16 to 0.2 s before it lands: a whoosh is loudest about 0.1 s in, so it peaks just before the blow |
| A shot or throw | `swing-<weapon>` as it leaves |
| A spell | `cast-<element>` as it leaves |
| It lands | `land-<weapon>` (a spell `land-spell-<element>`), with `body-<body>` when an enemy is struck (none for a merc or thrall, point 3947); blocked: `hit-metal` in place of the body |
| It misses | *not in v6: every blow lands ([Fight.md](v6-modules/Fight.md)); `miss` stays unused* |
| It does nothing (immune) | silence |
| A critical hit | `crit` over the landing |
| A heavy hit on an enemy | *in v6 nothing more* (point 4101): the weapon and the body are enough |
| An enemy falls, from a blow or from poison | once the blow's freeze is over: `fall/<kind>` (point 4120), and the body once more (volume 0.8, pitch × 0.9). A boss adds `boss-death` |
| A merc falls | `merc-downed` |
| Help and harm | `heal`, `ward`, `buff`, `debuff-weaken`, `debuff-stun`, `debuff-mark`, `debuff-poison` (any harm over time) as the blow leaves them. A move that heals or shields sounds only when it struck nobody. A battle item plays `heal`, `buff`, `ward` or `bomb` |
| A thrown weapon on several enemies | `bomb` in place of its landing |
| A cut-in | `cutin`: the boss's introduction, and a merc's big move, at most one each 2.5 s of the fight |

- **A plain blow is the swing, the weapon's landing and the body;** an element adds its layer on the landing.
- **A blow on several enemies lands once,** on the first one struck.
- **Force is volume:** a big blow lands at 1, a medium one at 0.85, a small one at 0.7. **Big** (also what "heavy" and "big move" mean here): it takes 30% of the struck unit's full HP, or is a critical hit on a weakness, or kills an elite, the boss or the last enemy. **Medium:** 15%, a critical hit, a weakness, any other kill, a boss's blow, or a rule that fires. **Small:** the rest.
- **Bigger is lower:** the pitch of a unit's weapon, body and voice is × (180 / height in cm) ^ 0.6, kept between 0.72 and 1.25.
- **Mercs keep their own recorded voice:** `hurt` on half the blows that reach them (never a miss), `attack` on three in ten of their own blows. A blow on several counts its first target only.
- **An enemy's kind of cry** is the word `cry` in E-0758 `sounds/enemies.json` (21 kinds). Without one it is a person: `man` or `woman`; but orc men and ogres `brute`, goblins, kobolds, redcaps and pixies `imp` *(Claude's)*. The recordings: assets `v6/sound/cry` and `fall`, made by E-0758 `recipes.py` (`CRIES`) and `cries.py`.
- **What counts as a spell** is the attack as drawn, not the class: a focus (staff, orb, book) always casts, so do a cast with bare hands or through a held weapon, and a breath. A caster who shoots a bow or throws plays that weapon.
- **When the attack is plainly another weapon** the drawn weapon's shape decides: a far-reaching word (bow, crossbow, gun, throw, flask, net) on a close blow, a close one on a shot (song and machine can be both), or `spell` on a plain blow. Shapes to words: blade → blade, haft → blunt, point → spear, flexible → whip, launcher → bow, thrown → throw, shield → slam, unarmed → fists, natural → claws, companion → bite, focus → blunt. The same map serves a unit with no word.
- **No body word:** the enemy type's material, else flesh.

## Recorded voices

**v6's voices, their 25 kinds of noise and when each plays: [voices.md](voices.md)** (points 3810, 3839). The table below is v5's.

Every unit has a voice set: a merc by archetype and gender, a thrall by temperament and gender (D-0785, E-0365, E-0494). `job`, `quest` and `thanks` are words, two takes each; the rest are wordless.

| When | Clip |
|---|---|
| Given a job; put on the quest squad; given a gift, with a spoken reply | `job`; `quest`; `thanks` |
| A speech bubble or face shows | by the face: calm `base`, happy `happy`, serious `angry`, shocked `surprised` |
| On the quest | setting out `base`, before a room's test or fight `angry`, after it `happy` |
| In a check or a fight | as above |

## Levels and playback

- **Three volumes under a main one:** effects, ambience, music; mute, and a switch for recorded voices. Today's defaults: main 0.5, effects 1, ambience 0.8, music 0.7. A slider's value is squared to a gain, so its low half stays quiet.
- **Loops** play without a gap and fade in and out over 0.8 s. The location's background sits at −30 LUFS, 6 dB under the weather.
- **Muffled** means a low-pass at 1,400 Hz and 0.65 of the volume, reached over 0.5 s.
- **A tune** (rarity from Rare up, `prestige`, `week-end`, `farewell`) plays one at a time: a new one fades the last out in 0.12 s, and the music drops to 0.3 of its level under it.
- **A crowd of sounds:** the same sound again within 30 ms is dropped, at most 32 play at once, and a gentle limiter sits on the main output.
- **Late is silent:** a sound that could not start within 0.25 s (a voice, 1 s) is dropped. Load a quest's voices as it opens.
- **Recorded voices** play among the effects at 0.85, the pitch within 1.5%. One at a time: a second is dropped, unless it cuts in (a merc's hurt, a bubble on the quest, a spoken reply, a curio's answer).

## Where today's words come from

Rooms, curios, enemies and the shared merc and thrall looks were labelled once, offline (E-0617): two AIs label everything and a third settles where they differ. The lists' full meanings are in E-0617 `label.mjs`. A few odd words are likely; a wrong one is a slightly odd sound.

The people's work was labelled the same way by one AI (E-0729 `label_work.py`; `run` again after work pictures change, it asks only for the changed ones, then `write`).

**In v5:** labels in `v5/src/web/audio/places.json` and `units.json`, read by `labels.ts`; when each sound plays in `v5/src/web/stage/{stage,beat,sound}.ts`, `quest/beats.ts` and `sound.tsx`; the redraw's words in `v5/src/unitart/sound.ts`. `v5/test/audio.test.ts` fails on anything without a word and on a word without a sound.

## Still open

- **The recordings are unheard:** Claude chose them by name, by an ear model and by measure. First to listen for in play: the elephant, the lockpick, the bow string, a knife through rope or something soft (how to change one: E-0758 README "Next").
- **Every moment that needs a sound,** 881 of them, interface and content apart, with what we have to listen to: https://claude.ai/artifact/NPi2mm6FmUbRP1L5c5mNq5 (E-0757).
- **Nobody has judged the quest and fight sounds in play yet.** The designer is playing v5 and gives feedback if something is off (2026-12-22). Changes are made in v5 first, then carried to v6 by the export.
- **Nobody has heard the opening's and the fort's sounds in the game yet**: Claude chose them by name and by measuring, and cannot hear. v5 has neither. One that sounds wrong is changed in E-0729 (`final.py`, `mix_work.py`), then exported.
