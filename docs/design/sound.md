# Sound: what plays, when, and how loud

Every sound of the game but the music: the interface, the quests and the fights. Built in v5; v6 builds from this page with the data and files in `v6/apps/game/sound/`.

The designer approved this system and leaves the choice of sounds to Claude (D-1103 points 1986, 1990); the interface sounds are the designer's own picks by ear (points 1960 to 1981, E-0610). **v6 coder: read this page for what to build, then the [v6 sound guide](../../v6/tools/sound/README.md) for the data, the files and Godot.** The music has [its own page](music.md). Names in `code` are sounds in `sounds.json` (`step-<ground>` stands for one sound per word), except the clips of the recorded voices: `base`, `happy`, `angry`, `surprised`, `hurt`, `attack`, `job`, `quest`, `thanks`. Times are at normal speed and shorten with the game's speed.

## The rules that hold everywhere

- **An AI picks a word from a closed list; code only maps the word to its sound.** Nothing in the game guesses a sound from free text while it plays.
- **A missing word is never silence:** each kind has a fallback, given below.
- **A sound follows something the player sees or did.** Sound only presents: no rule of the game reads it.
- **No sound repeats itself exactly:** each play draws a pitch and a volume from the sound's own ranges, and a sound with several takes never plays the same take twice running.
- **Gold always sounds as coins.** A press that spends gold, sells something or delivers a side quest plays `spend` over its own sound; an upgrade bought keeps only its own. Gold found plays `coins-few` or `coins-pile` (below).

## Interface

**One wiring for all buttons,** on the shared button and panel parts, never screen by screen:

| The player | Sound |
|---|---|
| moves the mouse onto a button | `hover` (very soft, at most every 80 ms) |
| presses a button | `click`; the main button of a panel `confirm`; a tab or switch `toggle`; Cancel or Back `back` |
| presses a disabled button | `deny` |
| opens or closes a panel | `open`, `close` |
| gets a notice | `notify`, or the notice's own (`deny`, `bad-news`, `level-up`, `farewell`) |
| picks up a unit or item to drag, drops it | `pick-up`, then the action's sound, else `drop`. Let go over nothing: silence. Refused: the notice's `deny` |

**Actions with a sound of their own:**

| Action | Sound |
|---|---|
| put someone on a job; start a lesson; set down a room, stair or decoration | `assign` |
| take someone off a job, the squad, a lesson, or a relic off; send a thrall back to the pens | `unassign` |
| add someone to the quest squad | `squad` |
| give a relic | `relic` |
| hire; take a captive into the pens | `hire`; `captive` |
| start making a captive a thrall, or winning them over | `thrall`; `win-over` |
| build a room or open a slot | `build`; as it goes up three knocks at half volume, 0.32 s apart: `hit-wood` (`hit-stone` for digging); at 1 s `level-up` (`confirm` for an opened slot). Raising a room's tier plays the same |
| raise a skill's star | `star-up` |
| decline, dismiss, let go | `decline` |
| pick a quest on the board | `poster` |
| open the week's paper | `paper` |
| end the week | `week-end` |

**The week and its rewards:**

- **A find's rarity:** `loot-common` to `loot-mythic` as a box's or ticket's card turns; several cards at once play the best one only. Common and Uncommon are one or two soft notes; the tunes start at Rare. A ticket's four rarities are common, rare, epic and legendary.
- **Quest loot** sounds piece by piece as each lands in the bag, 0.15 s apart, by the same rarities. Gold is `coins-few` as it pops out, then `coins-few` as it lands, `coins-pile` from 100.
- **Prestige:** `prestige` when a new tier is reached, never on a small step.
- **The report's news:** one sound after its popups are closed, the gravest first: somebody lost to hunger, thirst or escape `farewell`; a captive won over `win-over`; a captive made a thrall `thrall`.
- **A quest leaves and returns:** `send-off`, the leader's shout in their own voice (`angry`), one cheer (`cry-man`, `cry-woman` or both, by who is in the squad), and `stamp` once they have marched out. Home again: `homecoming`, then for each merc three `xp-tick`, their voice, and `level-up` if they gained one.
- **The quest's treasure** opens with `chest`. In the report a hurt merc is `hit-flesh`, a level gained `level-up`.

**Two sounds at one moment:** the general ones (click, toggle, confirm, back, open, close) wait 40 ms. An action's own sound replaces them; of several general ones only one plays: toggle, confirm and back win over open, open over close, close over click. A notice stays quiet within 400 ms of an action's sound and within 250 ms of another notice.

## Opening an unknown

The covers flying off ([the reveal screen](concept-art.md#to-build-it-in-v6-ft-117), FT-117). Only in v6. The designer left the choice to Claude (point 3632; E-0729).

| When | Sound |
|---|---|
| A cover shakes | `cover-shake-<stuff>`, from the shake's start; the burst cuts it off (0.06 s) |
| It bursts | `cover-burst-<stuff>` |
| 5 stars | `cover-five`, a low boom, under the burst |
| Feet, or the carried thing, land | `step-stone`; `drop` |
| The big card of 4, 4½ or 5 stars | `loot-epic`; `loot-epic-plus`; `loot-legendary`. Below 4 stars no tune |

- **The stuff:** cloaked people `cloak`; a cage `iron` or `wood`; a tied captive `rope`, `chain`, `wood` or `iron`; a relic tied in cloth `bundle`; a relic under a cloth shakes as `cloak` and bursts as `veil`. Which cage and bond is which, by kind and star: `covers.json`.
- **Nothing is given away early** (FT-085): the shake tells only what the cover is made of, which is in plain sight. The boom and the tunes start with the burst or after it.
- **Several at once:** of one stuff one sound, at most three stuffs, each at 0.6 of its volume.
- **A treasure chest** keeps [its own opening's sounds](concept-art.md#the-lootbox-notes-for-the-v6-implementor-ft-118); a find of 4½ stars plays `loot-epic-plus`.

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

**People at work** sound as their second work picture comes on, the moment of the stroke. Everybody has one word for it in `work.json` (by the id in the unit tables): 37 words such as `hammer`, `saw`, `pour`, `write`, played as `work-<word>`. `quiet` (talking, teaching, petting an animal) plays nothing.

- **A room is heard only when the camera is close to it, or while its building's menu is open** (the designer, point 3791: "should work like in rimworld, its only when you zoom in there or opening their production buildings"). With the menu open its people and its own effects sound at full volume, wherever the camera is (*Claude's*).
- **The room's own effects sound too:** one loop, by [particles.md](particles.md) section 6 (a flame crackles, water runs).
- **Only who is on the screen is heard, and closer is louder** (the designer, FT-066: "like in rimowrld"): full volume at the closest view, silent when the whole fort shows, in between by how tall a person is on the screen. Left on the screen is left in the ear.
- **How a word plays** (the designer, point 3783: "smithing is sound efect every tap. pouring water is probably just consistent"; which word goes where is Claude's):
  - **On each blow,** as the second work picture comes on, every time: hammer, chop, pick, dig, nail, thump, heave, spar, blade, bow, gun, whip, drum, bell, dishes, coins, snip, slice, glass, chain, splash, magic, holy.
  - **There and back,** on every change of picture: saw, scrub, scrape, grind, crank, stir, cloth, paper, leaves, write.
  - **All the while,** one running sound that fades in and out with the work: pour, fire, strings, horn. *Their files are short takes of about a second; v6 needs real loops for these four.*
- At most four people at once, the nearest to the middle of the screen first.
- **The calm pictures sound too** (*Claude's*): the pose table's sound column gives each a word from the same list, or quiet, and it plays by the same three ways, on each blow once as the picture comes on. Eight more words need a voice and have no file yet: snore, sob, laugh, sing, eat, drink, growl, sigh.
- **A new look made in play** brings its word with its work pictures, from the same list, as its attack sound does (below). Without one: `work-cloth`.

**Building** ([the four animations](concept-art.md#the-forts-animations-notes-for-the-v6-implementor)); these take the place of v5's three knocks. `level-up` ends each, as now.

| Moment | Sound |
|---|---|
| The drape falls | `build-cloth` |
| Hammers and a saw behind it | `build-tools`, once |
| It is blown out and whipped away | `build-off` |
| A room, floor or roof lands | `build-land` |
| A pickaxe strikes; the earth bursts | `work-pick`; `build-earth` |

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
| The fight opens | the battle cry of the boss, or of the first enemy: `voice-<voice>-cry` |
| A close blow | `swing-<weapon>` 0.16 to 0.2 s before it lands: a whoosh is loudest about 0.1 s in, so it peaks just before the blow |
| A shot or throw | `swing-<weapon>` as it leaves |
| A spell | `cast-<element>` as it leaves |
| It lands | `land-<weapon>` (a spell `land-spell-<element>`), with `body-<body>` of the one struck; blocked: `hit-metal` in place of the body |
| It misses | `miss` alone |
| It does nothing (immune) | silence |
| A critical hit | `crit` over the landing |
| A heavy hit on an enemy | their `voice-<voice>-hurt` over it |
| An enemy falls, from a blow or from poison | once the blow's freeze is over: the same voice a little lower (pitch × 0.86; a recorded voice as it is), and the body once more (volume 0.8, pitch × 0.9). A boss adds `boss-death` |
| A merc falls | `merc-downed` |
| Help and harm | `heal`, `ward`, `buff`, `debuff-weaken`, `debuff-stun`, `debuff-mark`, `debuff-poison` (any harm over time) as the blow leaves them. A move that heals or shields sounds only when it struck nobody. A battle item plays `heal`, `buff`, `ward` or `bomb` |
| A thrown weapon on several enemies | `bomb` in place of its landing |
| A cut-in | `cutin`: the boss's introduction, and a merc's big move, at most one each 2.5 s of the fight |

- **At most three sounds make a plain blow:** the swing, the weapon's landing, the body. The voice is a fourth on heavy hits only.
- **A blow on several enemies lands once,** on the first one struck.
- **Force is volume:** a big blow lands at 1, a medium one at 0.85, a small one at 0.7. **Big** (also what "heavy" and "big move" mean here): it takes 30% of the struck unit's full HP, or is a critical hit on a weakness, or kills an elite, the boss or the last enemy. **Medium:** 15%, a critical hit, a weakness, any other kill, a boss's blow, or a rule that fires. **Small:** the rest.
- **Bigger is lower:** the pitch of a unit's weapon, body and voice is × (180 / height in cm) ^ 0.6, kept between 0.72 and 1.25.
- **Mercs keep their own recorded voice:** `hurt` on half the blows that reach them (never a miss), `attack` on three in ten of their own blows. A blow on several counts its first target only.
- **Enemies that are men or women** use the same recorded voices as the mercs (`attack` for the cry, `hurt` for the rest): one archetype's voice, picked from the unit's own key, so the same enemy always sounds the same.
- **What counts as a spell** is the attack as drawn, not the class: a focus (staff, orb, book) always casts, so do a cast with bare hands or through a held weapon, and a breath. A caster who shoots a bow or throws plays that weapon.
- **When the attack is plainly another weapon** the drawn weapon's shape decides: a far-reaching word (bow, crossbow, gun, throw, flask, net) on a close blow, a close one on a shot (song and machine can be both), or `spell` on a plain blow. Shapes to words: blade → blade, haft → blunt, point → spear, flexible → whip, launcher → bow, thrown → throw, shield → slam, unarmed → fists, natural → claws, companion → bite, focus → blunt. The same map serves a unit with no word.
- **No body word:** the enemy type's material, else flesh. **No voice word:** `kill` as it falls (`boss-death` for the boss), and as the fight opens `cry-man` for a type that is people, `cry-monster` for any other.

## The mercs' and thralls' recorded voices

**v6's voices, their 25 kinds of noise and when each plays: [voices.md](voices.md)** (points 3810, 3839). The table below is v5's.

Every unit has a voice set: a merc by archetype and gender, a thrall by temperament and gender (D-0785, E-0365, E-0494). `job`, `quest` and `thanks` are words, two takes each; the rest are wordless.

| When | Clip |
|---|---|
| Given a job; put on the quest squad; given a gift, with a spoken reply | `job`; `quest`; `thanks` |
| A speech bubble or face shows | by the face: calm `base`, happy `happy`, serious `angry`, shocked `surprised` |
| On the quest | setting out `base`, before a room's test or fight `angry`, after it `happy` |
| In a check or a fight | as above |

## A unit redrawn in play

The designer: "since unit arts can be regenerated mid-game including unit sprites so their sound effects may depend on that" (point 1990).

- The AI call that writes a new look, and the one that writes new poses, each answer two more fields: `attackSound` (one weapon word) and `hitSound` (armour or flesh).
- The words belong to **the sprites**. New sprites bring theirs; a redraw that keeps the sprites keeps theirs.
- When the word is missing or off the list, or the player has rewritten the gear or clothes since it was written, the gear line's own nouns give it ("a yew longbow" → bow), then the drawn weapon's shape.

## Levels and playback

- **Three volumes under a main one:** effects, ambience, music; mute, and a switch for recorded voices. Today's defaults: main 0.5, effects 1, ambience 0.8, music 0.7. A slider's value is squared to a gain, so its low half stays quiet.
- **Loops** play without a gap and fade in and out over 0.8 s. The location's background sits at −30 LUFS, 6 dB under the weather.
- **Muffled** means a low-pass at 1,400 Hz and 0.65 of the volume, reached over 0.5 s.
- **A tune** (rarity from Rare up, `prestige`, `week-end`, `farewell`) plays one at a time: a new one fades the last out in 0.12 s, and the music drops to 0.3 of its level under it.
- **A crowd of sounds:** the same sound again within 30 ms is dropped, at most 32 play at once, and a gentle limiter sits on the main output.
- **Late is silent:** a sound that could not start within 0.25 s (a voice, 1 s) is dropped. Load a quest's voices as it opens.
- **Recorded voices** play among the effects at 0.85, the pitch within 1.5%. One at a time: a second is dropped, unless it cuts in (a merc's hurt, a bubble on the quest, a spoken reply, a curio's answer).

## Where the words come from

Rooms, curios, enemies and the shared merc and thrall looks were labelled once, offline (E-0617): two AIs label everything and a third settles where they differ. The lists' full meanings are in E-0617 `label.mjs`. A few odd words are likely; a wrong one is a slightly odd sound.

The people's work was labelled the same way by one AI (E-0729 `label_work.py`; `run` again after work pictures change, it asks only for the changed ones, then `write`).

**In v5:** labels in `v5/src/web/audio/places.json` and `units.json`, read by `labels.ts`; when each sound plays in `v5/src/web/stage/{stage,beat,sound}.ts`, `quest/beats.ts` and `sound.tsx`; the redraw's words in `v5/src/unitart/sound.ts`. `v5/test/audio.test.ts` fails on anything without a word and on a word without a sound.

## Still open

- **What this page does not cover yet:** 343 moments of v6 have no sound at all, 256 only a general one (E-0757, `list.json`; https://claude.ai/artifact/NPi2mm6FmUbRP1L5c5mNq5). The designer picks (point 3907).
- **Nobody has judged the quest and fight sounds in play yet.** The designer is playing v5 and gives feedback if something is off (2026-12-22). Changes are made in v5 first, then carried to v6 by the export.
- **Nobody has heard the opening's and the fort's sounds in the game yet**: Claude chose them by name and by measuring, and cannot hear. v5 has neither. One that sounds wrong is changed in E-0729 (`final.py`, `mix_work.py`), then exported.
