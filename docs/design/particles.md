# Particles: the core document

**In one line: a picture gets kinds from section 2; an attack gets a way, what flies, a path and what comes off it from section 3; the element, the ability and who is hit the game knows itself.**

Every effect the game lays over a picture or plays in a fight, in one place: the list, what is asked of each kind of art, how the effects play, and how they sound. Asked for by the designer ("you definitely need a core particles document for this", D-1103 point 3791).

**State: the list is final (accepted 29 December 2026, point 3796: "ok looks great!").** Sections 2 to 4 rule every table and every look. Section 5's looks are Claude's, to be seen moving. The designer on what it had to be: "the final set of particle effects to be added that youll use to ask haiku/yoursel fto classify / which obviously includes attacks? / which reminds me attacks can have elements" (point 3795). Everything moving: [Every effect in the game](https://claude.ai/artifact/WgrYCm2c75AzUqHUaoV1A7).

**Where the rest is:** which art gets its look and how far it is: [effect-points.md](effect-points.md). The columns of the sprites' table: [sprite-columns.md](sprite-columns.md). Weapon trails and what flies: effect-points.md and [presentation.md](presentation.md) "Effects". The six damage colours: [damage-types.md](damage-types.md). How a hit becomes a timed beat (trails, projectiles, impacts, attachments): [unit-effects-system](unit-effects-system.artifact.html), still right for v6. v5's stand-ins: `v5/src/web/stage/particles.js`.

## 1. The rules

1. **One list** (point 236). Tables, vision questions and the game use the same words from [`particles.json`](particles.json); there is never a second list. A row is changed in E-0741 `list.py`, which writes the json and the tables below.
2. **The table says what, a cheap look says where, code does the rest** (point 3779).
3. **A kind is one motion.** Its colour, size and strength (faint, normal, bright) come from the picture (point 259), so blue fire is `flame` in blue and honey is `drips` in gold.
4. **All the while, or in a burst.** A burst belongs to a stroke, a touch or a landing. On a still picture code drops a kind that only bursts, unless it is marked "while somebody works".
5. **What gives light, lights the room.** The list says which kinds do; no separate question about lamps. Flames and glows grow stronger towards night.
6. **Most pictures need little.** Plain metal, cloth and skin have nothing. `glint` is for treasure, `breath` for the cold only: without these limits Haiku gave them to 1,315 and 4,820 of the curios' effects.
7. **A word of its own.** When nothing on the list fits, the AI writes "other: " and one or two words, and it is looked at before the set is finished.
8. **Pictures are never drawn for the effects** (point 229), and what the game adds is not painted in ([sprite-columns.md](sprite-columns.md) part 1).

## 2. The list an AI picks from

<!-- kinds -->

**Fire and heat**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `flame` | a torch, candle, campfire, anything on fire | flickering tongues and a warm light | all the while | yes | yes | `room-fire` |
| `embers` | glowing coals, a stirred fire, a forge | small glowing bits rise and go out | both | yes | yes | `room-fire` |
| `sparks` | metal on metal or stone, a grindstone | bright bits fly and die at once | both | yes | yes |  |
| `smoke` | a pipe, incense, a fire just out, a gun just fired | a slow plume that spreads | all the while |  | yes |  |
| `steam` | hot food or drink, a kettle, a hot bath | white puffs, quick and soon gone | all the while |  | yes | `room-steam` |
| `ash` | a burnt or burning place | grey flakes sink slowly | all the while |  |  |  |
| `lava` | molten rock or metal | a breathing glow, slow blobs | all the while | yes |  | `room-lava` |
| `heat` | the air over a furnace, lava or desert | the picture behind wavers | all the while |  |  |  |

**Light**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `glow` | something that is itself a light: a lantern, a lit window, a halo, a rune, a glowing plant or crystal | a light that lives: what is alive or magic swells and dims, a flame flickers, daylight stands still (`light`, section 8) | all the while | yes | yes |  |
| `rays` | a beam of sun, moon or coloured light falling in | slanting light with dust floating in it | all the while | yes |  |  |
| `glint` | treasure or a gem that is the point of the picture, never plain metal | a small star flashes here and there | all the while | yes | yes |  |
| `stars` | a night sky, or little stars as magic or decoration | they twinkle | all the while | yes | yes |  |

**Water**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `ripples` | a pool, pond, sea or basin that is still | light plays on the surface | all the while |  |  | `room-water` |
| `flow` | a stream, a river, a waterfall, a running tap or fountain | streaks run along with the water | all the while |  |  | `room-water` |
| `spray` | the foot of a waterfall, waves on rocks | white drops thrown up | all the while |  |  | `room-water` |
| `drips` | water, wax, honey, ink, slime or any liquid that drips | drops form, fall and land | all the while |  | yes | `room-drips` |
| `splash` | a liquid that is hit, stirred, poured into or stepped in | drops leap up once | burst |  | yes |  |
| `bubbles` | soap, a brew, a bog, beer foam | they rise and pop | all the while |  | yes | `room-bubbles` |
| `mist` | fog over water, a cave or a graveyard floor | a pale band drifts low | all the while |  |  |  |

**Cold**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `frost` | ice or something icy | cold air sinks from it, tiny glitter | all the while |  | yes |  |
| `snow` | snow blown off something, or stirred | flakes whirl | both |  | yes |  |
| `breath` | breath that can be seen in the cold, never otherwise | a small puff, in and out | all the while |  | yes |  |

**Plants and animals**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `leaves` | a tree, a bush, herbs being cut | leaves sail down | both |  | yes |  |
| `petals` | flowers, a blossoming tree | petals sail down | both |  | yes |  |
| `straw` | hay, straw, grass, chaff | light stalks scatter | burst |  | yes |  |
| `seeds` | grain, rice, nuts, beans, beads | small hard bits bounce and roll | burst |  | yes |  |
| `feathers` | a bird, a pillow, feathered clothes shaken | they rock from side to side as they sink | both |  | yes |  |
| `hair` | hair being cut, fur or wool being combed | tufts drift down | burst |  | yes |  |
| `spores` | mushrooms, pollen, rot | tiny dots float up | all the while |  | yes |  |
| `fireflies` | a meadow, reeds or a garden in the dark | tiny lights blink and wander | all the while | yes | yes |  |
| `flies` | bees, wasps, flies, gnats | dark dots buzz round one spot | all the while |  | yes | `room-swarm` |
| `butterflies` | butterflies, moths | two or three flutter about | all the while |  | yes |  |
| `birds` | bats, crows or gulls far off | small dark shapes cross | all the while |  |  |  |

**Dust and bits**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `dust` | sweeping, beating, stamping, landing, an old dry place | a soft puff that settles | both |  | yes |  |
| `sand` | dry sand that is poured, dug or blown | fine grains run and trail | both |  | yes |  |
| `earth` | digging, mud, a plant pulled up | clods jump and fall back | burst |  | yes |  |
| `flour` | flour, powder, salt, sugar, chalk | a white cloud | burst |  | yes |  |
| `wood chips` | an axe, saw, plane or knife on wood | chips and curls fly off | burst |  | yes |  |
| `stone chips` | a pick or chisel on rock | chips fly off | burst |  | yes |  |
| `grit` | a cracked ceiling, a leaning wall, a loose rock heap | a little falls now and then | all the while |  |  |  |
| `shards` | glass, pottery or ice that breaks | sharp bits fly and fall | burst |  | yes |  |
| `scraps` | armour, chain, a buckle, scales, horn, bone, wax or stuffing that breaks off | small hard pieces fly and drop | burst |  | yes |  |
| `threads` | cloth, yarn, lace, ribbon or rope being cut or torn | short ends float down | burst |  | yes |  |
| `paper` | loose pages, cards, confetti | sheets turn over as they fall | both |  | yes |  |
| `coins` | coins tossed, poured or counted | they spin, fall and bounce | burst |  | yes |  |
| `crumbs` | food being eaten, cut or thrown | bits drop | burst |  | yes |  |

**Magic**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `magic` | a spell, a blessing, a charm at work | sparkles in the colour of the magic | both | yes | yes |  |
| `lightning` | storm magic, a charged coil | small arcs jump | both | yes | yes | `room-arcs` |
| `wisps` | a ghost, a soul, a will-o'-the-wisp | pale lights swim about | all the while | yes | yes |  |
| `shadow` | living darkness, a rift, a dark altar | dark smoke seeps out | all the while |  | yes |  |
| `curse` | a spell that binds or controls, a cursed thing | dark signs turn round it | all the while |  | yes |  |

**Body and feelings**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `sleep` | somebody asleep | Z, z, z over the head | all the while |  | yes |  |
| `music` | somebody sings or plays, a music box | notes float up | all the while |  | yes |  |
| `hearts` | a kiss, somebody plainly in love | small hearts float up | all the while |  | yes |  |
| `dizzy` | somebody dizzy or knocked silly | little stars circle the head | all the while |  | yes |  |
| `tears` | somebody crying | drops run and fall | all the while |  | yes |  |
| `sweat` | heavy work, great heat, fear | a drop or two fly off | all the while |  | yes |  |

**Danger**

| Kind | On a picture | What moves | Plays | Light | On people | Sound |
|---|---|---|---|---|---|---|
| `poison` | poison, acid, a foul smell, rot | sick green vapour curls | all the while |  | yes |  |
| `blood` | a fresh wound, a butcher's hook | slow dark drops | all the while |  | yes |  |

<!-- /kinds -->

*Left out:* portals and cobwebs (too rare in the texts), blushes and anger marks (the artist draws faces).

**How it was made (E-0741):** v5's 39 kinds and the 37 of the sprites merged; words counted in 93,489 texts (sprites, rooms, curios, fort rooms, decorations); 1,000 texts by chance read by Haiku with no list shown, to see what it names by itself (new from that: threads, shards, straw, seeds); the lists of Minecraft, Terraria and Darkest Dungeon 2 (new: stars, butterflies, hearts, dizzy). RimWorld's and Stardew's own lists could not be read. **The last check, 1,200 fresh texts, enemies among them for the first time:** 21 words fell outside, most of them hard bits of armour, horn, bone and wax that break off: new, `scraps`. The rest hang and sway, or fly in an attack.

## 3. Attacks

Every merc, thrall and enemy has one attack, drawn as a wind-up and an attack. **Asked of the table:** the way, what flies (how many, together or one by one, the path, its own colour), and what comes off it. **Asked of Haiku:** the places (where the weapon is held, its end, where a shot leaves). **Never asked:** the element.

### How it is done

<!-- ways -->

| Word | What it covers | What is seen |
|---|---|---|
| `swing` | a blade, axe, club, tail or any held thing swept round | a sweep behind it |
| `thrust` | a spear, rapier, horn or anything pushed point first | a thin straight streak, a ring where it goes in |
| `slam` | brought down hard on the enemy or the ground, a stamp, a body dropped on them | a thick sweep, cracks and dust |
| `lash` | a whip, chain, rope, flail or tongue that stays in the hand | a curling line, a crack at the tip |
| `push` | a shield, a wall or something big shoved | a flat wave of air |
| `strike` | a fist, foot, knee, head or the whole body | a short smear, a round burst of air |
| `claw` | claws or nails | four thin scratches |
| `bite` | teeth, a beak, jaws | two rows closing |
| `shoot` | a bow, crossbow, gun, sling, cannon or blowpipe | a flash or a ring at the weapon |
| `throw` | anything let go of by hand or flung out of a vessel | the open hand |
| `cast` | magic sent out by a hand, a staff, a book, a look | it gathers first, then goes |
| `breathe` | out of the mouth or a nozzle: flame, water, spit, gas | it pours out |
| `sound` | a voice, a horn, a bell, an instrument is the weapon | rings go out |
| `creature` | an animal, a spirit or a servant does it | a streak behind the creature |

<!-- /ways -->

### Which way a swing goes (point 3954)

The game draws the sweep between the weapon in the wind-up and the weapon in the attack, and there are always two ways round: over the head, or past the feet. **Haiku's mark decides:** it says where the tip is halfway through the swing (`via` of `attack:main` and `attack:off` under `arcs`; `swing` on the held thing). Work out both sweeps and take the one whose middle part passes nearer to that spot. Never simply the shorter way: a blade that hangs down behind the back would run past the feet, and some swings go nearly a full circle.

Only where there is no mark, or it lies as near to both (about one swing in ten): the short way; but for a blade that starts behind the back and turns more than a quarter, over the top.

**For whoever builds it:**

1. Put both pictures in one frame: add the pair's shift to every point of the attack.
2. `a0` and `a1` are the angles from grip to tip in the wind-up and in the attack; `d` is the turn between them the short way (at most half a circle), `o` the other way round (`d` less or more a full circle).
3. For each of the two, move grip, length and angle evenly from start to end, and note how near the tip comes to the mark in the middle part (a fifth to four fifths of the way).
4. The nearer one wins. A difference under a tenth of the weapon's length counts as no mark.
5. Test it with [swing-cases.json](swing-cases.json): twelve swings with the turn each must make, eight the long way round and four the short. The first is the smith whose sword went past his feet.

Weapon in the off hand: the same, by its own mark. A thrust has no sweep. The accepted demo's code: `path()` in `docs/design/effect-points-page/weapons.html`. Units drawn during the game carry the same mark, for they are asked the same question.

### What flies at the enemy

Nothing, when a weapon, the body or something still held strikes them.

<!-- flies -->

| Word | What it covers | What is seen |
|---|---|---|
| `arrow` | an arrow, a dart | a thin line you can follow |
| `bolt` | a crossbow bolt, a harpoon, a hook | too fast to follow |
| `bullet` | a shot of lead, a cannonball | a bright streak |
| `knife` | a throwing knife, a scalpel | it spins |
| `star` | a throwing star | it spins |
| `axe` | an axe, hammer or club that is thrown | it tumbles |
| `spear` | a spear, javelin, trident, lance of magic | a long streak |
| `disc` | a ring, hoop, boomerang, plate, wheel | it whirls |
| `stone` | a rock, a brick, any hard lump, ice too | it tumbles |
| `card` | a card, a page, a paper charm | it flutters straight |
| `bottle` | a flask, a jar, an egg: it breaks and what is in it splashes | it tumbles, then breaks |
| `bomb` | it explodes | it tumbles with a fuse, then a blast |
| `net` | a net, a web | it opens in the air |
| `thing` | any other object: a pan, a fruit, a shoe, a lantern, coins | it tumbles |
| `ball` | a ball of magic, fire or snow | a glowing ball with a tail |
| `shards` | needles, thorns, splinters, seeds, many small sharp bits | a fan of thin splinters |
| `beam` | a ray of light, a straight line of magic that holds | it reaches out and holds |
| `stream` | a jet that keeps coming: flame, water, wind, gas | it widens towards the enemy |
| `lightning` | a bolt of lightning | a zigzag, there at once |
| `wave` | a wall of water, flame, earth, shadow or wind that rolls on; a flying cut of a blade | a crescent that grows |
| `ring` | sound or force that spreads: a shout, a note, a palm in the air, a ring of light | rings that widen |
| `splash` | one throw of a liquid, mud or ink | a lump that breaks into drops |
| `cloud` | powder, gas, smoke, darkness, a swarm, petals or leaves in a whirl | it rolls over and stays a moment |
| `whip` | a rope, ribbon, vine, chain or thread of magic or liquid | a curling line |
| `hand` | a fist, a claw or jaws made of magic | it grows and closes |
| `creature` | a spirit or an animal that rushes at them | it runs or flies at them with a streak behind |
| `pillar` | light, flame or water that stands over the enemy | a column from sky to ground |
| `spikes` | roots, ice, stone, bones or blades that come out of the ground | they burst up one after another |
| `mark` | a rune, a curse, a hex that simply appears on the enemy | it is drawn on them and flares |

<!-- /flies -->

**What the AI may choose** (D-1103 point 4470, the designer), when it makes up an attack for a person or an enemy in the game: the words above by name, and among the drawn things these: arrow, bolt, bullet, spear, knife, axe, hammer, star, disc, stone, card, bottle, bomb, net, hand, wolf, bird. *Claude's:* `wolf` and `bird` take the place of `creature`, which leaves it to chance which of the two comes, so that word isn't offered either. **`thing` is not offered to it,** nor what stands for it: pan, apple, egg, boot, lantern, coins, plate. Those are for the sheets that are drawn already.

**What goes through** (4469): `bullet` has no picture of its hit; it flies on through the one it strikes and out of the picture, with the effect of the blow where it passes.

### How it gets there

<!-- paths -->

| Word | What it covers |
|---|---|
| `straight` | the usual way |
| `arc` | lobbed, thrown high |
| `ground` | along the ground |
| `above` | down from the sky onto the enemy |
| `below` | up out of the ground under the enemy |
| `there` | simply there, no way between |

<!-- /paths -->

### What comes off it, and its own colour

- **What comes off it:** one kind of section 2, because of what the thing is made of: a burning axe `embers`, a wave of rose petals `petals`, a flung jug of wine `drips`. Nothing for plain steel, wood and stone.
- **Its own colour:** only when it is made of something that has one (red pepper, black ink, tea). Plain magic and plain steel have none.

### The element, over all of it

The element comes from the fighter ([damage-types.md](damage-types.md): Physical for Melee and Ranged, one of four for Magic, Spirit for Spirit) or from the Element mod on the weapon. **Any element goes with any way and anything that flies.** The thing keeps its own colour; the element colours the edge, the bits and the burst. Plain magic is wholly in the element's colour.

<!-- elements -->

| Element | Wind-up | Trail | Burst | After | Bits (kinds of section 2) | Sound |
|---|---|---|---|---|---|---|
| **Physical** | nothing | steel-white, sheds nothing | white sparks and a ring; dust from a heavy blow | the victim's own bits (below) | `sparks`, `dust` | `land-<weapon>` |
| **Fire** | the weapon smoulders, a flame grows in the hand | a flame edge that sheds embers | a flare and flying embers | a scorch that smokes | `embers`, `flame` | `land-spell-fire` |
| **Frost** | cold air sinks from it, rime creeps along | a pale edge that sheds snow and glitter | ice shards and a cold puff | rime on the victim, then gone | `frost`, `snow`, `shards` | `land-spell-frost` |
| **Lightning** | small arcs jump along it | a jagged edge that sheds arcs | arcs crawl over the victim | a last crackle | `lightning`, `sparks` | `land-spell-storm` |
| **Dark** | dark smoke gathers inward | a purple edge that leaves smoke | smoke drawn inward, then thrown out | a dark wisp rises | `shadow`, `curse` | `land-spell-dark` |
| **Spirit** | light gathers, a ring on the ground | a gold edge that leaves sparkles | a gold flash and a column of light | sparkles settle | `magic`, `glint` | `land-spell-spirit` |

<!-- /elements -->

### Who is hit

<!-- bodies -->

| Made of | Who | Bits | What is seen | Sound |
|---|---|---|---|---|
| **Flesh** | all people and animals: mercs and most enemies | `blood` | a few small drops, never a spray | `body-flesh` |
| **Dead flesh** | Zombies, Vampires | `blood` | the same, dark and slow | `body-flesh` |
| **Bone** | Skeletons | `dust`, `wood chips` | pale chips and dust | `body-bone` |
| **Stone or clay** | Gargoyles, Golems of stone and clay | `stone chips`, `dust` | chips and grit | `body-stone` |
| **Metal** | Constructs, iron Golems, plate armour | `sparks` | sparks, a clang | `body-metal` |
| **Shell** | Insects, crabs and turtles | `shards`, `drips` | bits of shell, a pale drop | `body-shell` |
| **Plant** | Plants, wooden totems | `leaves`, `wood chips` | leaves and splinters | `body-plant` |
| **Slime** | Slimes, much of the Eldritch | `splash`, `drips` | a splat in the body's own colour | `body-slime` |
| **Mist or light** | Ghosts, Spirits | `wisps` | pale wisps tear off, nothing falls | `body-spirit` |

<!-- /bodies -->

### What each ability adds

All 29 abilities of the game, for mercs and enemies alike.

<!-- abilities -->

| Ability | Where | What is seen | Sound |
|---|---|---|---|
| **Attack** | one enemy | the attack as the table says |  |
| **Heavy Attack, Slow Cleave** | one enemy, or two | a longer wind-up, everything half as big again, the screen shakes a little |  |
| **Quick Attack** | one enemy | a short wind-up, everything smaller and thinner |  |
| **Cleave, Double Attack** | the first two enemies | a sweep goes through both; a shot, a throw or a spell goes out twice |  |
| **Area Attack, Slow Area Attack** | every enemy | a sweep that grows across all; one flying thing each; a ball bursts once over all; a beam sweeps; lightning jumps on; a stamp runs along the ground |  |
| **Stun, Area Stun** | whoever is hit | a white ring knocks outward, dizzy stars | `debuff-stun` |
| **Weaken, Area Weaken** | whoever is hit | the dull violet haze sinks down | `debuff-weaken` |
| **Mark** | one enemy | the red mark is stamped over the head | `debuff-mark` |
| **Harm over time (DoT, Pure DoT, Slow Pure DoT, Area DoT)** | whoever is hit | a light hit; then the element's bits keep coming off the victim for 3 seconds | `debuff-poison` |
| **Guard, Shield Wall, Brace** | the user | the pale shield of light rises after the blow; Shield Wall's is bigger, Brace's only flashes | `ward` |
| **Spikes** | the user | a ring of thorns flashes when struck |  |
| **Self Heal, Heal** | the user, or the most hurt ally | green-gold sparkles; to an ally a thread of light runs first | `heal` |
| **Ward** | the ally in front | a thread of light, then the shield | `ward` |
| **Rally** | the other allies | rings from the user; gold streaks rise on each | `buff` |
| **Inspire, Empower** | the other allies, or one | a thread of light to each, gold streaks rise | `buff` |
| **Execute** | one enemy | the more hurt the victim, the bigger the burst |  |
| **Berserk** | the user | red steam from the head, more with every wound |  |

<!-- /abilities -->

### What each mod adds

<!-- mods -->

| Mod | Where | What is seen | Sound |
|---|---|---|---|
| **Element (Fire, Frost, Lightning, Dark)** | the weapon's working end, all the time | the element smoulders on it; the trail and the burst take its colour |  |
| **Poisonous** | the weapon's working end | green drips; harm over time on the victim | `debuff-poison` |
| **Leeching** | from the victim to the user | red drops fly back |  |
| **Stunning, Weakening, Strengthening** | as the ability of that name | the same, smaller |  |
| **Guarded** | the user | the shield flashes after the blow | `ward` |
| **Berserking, Executioner** | as Berserk and Execute | the same, smaller |  |
| **Potent, Heavy, Quick, Keen, Slow Start, Lumbering** | the attack itself | only its size and speed; nothing extra |  |
| **The passive ones (Strong, Tough and the like)** | the unit | nothing |  |

<!-- /mods -->

**How the attack words were made and checked (E-0741 `final_check.py`, E-0738 `attackwords.py`):** 960 attacks by chance in Haiku's own words: more than a quarter of what flew had no good word in the first list of 19 (magic ropes, clouds, splashes, nets, everyday things thrown), and nothing said how it got there. The new list on 1,216 fresh attacks, all 95 styles and 480 enemies: **no word outside it.** Read twice: the way the same on 86%, what flies on 91%, the path on 87% (most of the rest: nothing flies, so no path), what comes off on 82%.

## 4. What is asked of each kind of art

| Art | The table says | The look marks |
|---|---|---|
| Mercs and thralls | held, struck, poured, others, in the air, heard; which effects; the attack (section 3) | [effect-points.md](effect-points.md): body, hands, ends of weapons, trails, eyes, what hangs, each effect's place |
| Envoys | the same (the designer: "envoys only the sprite i think and its just a merc sprite so use the same rule") | the same, on the sprite only |
| Enemies | the same | the same, for their own layout |
| Quest rooms | which effects | each effect's place, size, colour, strength. Nothing sways, except one great sail or flag cut out of its picture (point 3917) |
| Fort rooms | which effects; which run only while somebody works | the same as quest rooms; in other seasons only what differs |
| Curios | which effects before and after; what each skill sets off | only pictures where the table names one that is not marked yet; marks the table does not know are dropped |
| Decorations | done: drawn and marked by v5's names ([decorations.md](decorations.md), point 3790) | nothing more; the old names are read by the table below |
| Backgrounds of the reveal | nothing | by hand, section 9 |
| **Art that looks drawn on paper:** the world map, the title screen, the opening story, every woodcut and drawing of the journal and the guides | nothing | **never any effect** (point 3822) |
| The fort's outside | nothing | torches; chimneys, windows and the flag are known, roof edges are code |
| Lands | what lives there ([land-and-sky.md](land-and-sky.md) "Polish for v6") | painted masks |

- **Old names.** Curios and decorations were marked with v5's 39 kinds. The game reads them by `old` in `particles.json`: motes = rays, window and fungi = glow, haze = heat, water = ripples, rime = frost, fumes = poison, swarm = flies, debris = grit, flock = birds, arcs = lightning, hex = curse; the other 27 kept their names.
- **Where rain and snow fall is not asked** (the designer: "id ont think its necessary? its already magenta right so itll just be in panorama?"). In the fort the openings are cut out and the weather is the panorama's. In a quest room the table's `cover` decides: outdoors it falls over the whole room, indoors not at all, half covered only behind the people (*Claude's*).
- **The question for rooms and things:** `LOOK` in E-0741 `places.py`, with a grid of percents over the picture. **Every look asks for a place as a box (left, top, right, bottom) and the spot inside it where the effect starts:** asked as a point with a width and a height, 13 of 43 boxes on the sprites came back wrong, the point read as a corner (folder 1, E-0737). Tried again so on 19 pictures: all 76 whole. Tried on 8 rooms: about 5 of 48 places wrong, a few lamps missed. To add before the big read: up to 14 places instead of 8, and code that checks a light is brighter than what is round it.

## 5. What the game plays by itself

No picture is looked at for these; the places are known. *The looks are Claude's; the designer sees them moving before they are final.*

### In a fight

<!-- states -->

| What happens | Where | What is seen | Sound |
|---|---|---|---|
| **Hit** | chest | a flash at the point struck and a burst in the damage type's colour (steel, orange-red, ice blue, strong blue, purple, gold); more, larger and farther the harder it strikes (4478, section 7) | `land-<weapon>` |
| **Critical hit** | chest | the same and half as much again, with a ring that widens to all sides and long streaks | `crit` |
| **Blocked** | the shield or front hand | sparks, no burst | `hit-metal` |
| **Harm over time** | chest | by damage type: bleeding, burning, freezing, crackling, withering, a gold brand | `debuff-poison` |
| **Stunned** | over the head | dizzy stars | `debuff-stun` |
| **Weakened** | round the body | a dull violet haze sinks down | `debuff-weaken` |
| **Marked** | over the head | a red mark | `debuff-mark` |
| **Guarded, warded** | in front of the body | a pale shield of light, flashes when hit | `ward` |
| **Stronger, faster** | the ground and up | gold streaks rise | `buff` |
| **Healed** | chest | green-gold sparkles rise | `heal` |
| **Stands up again** | the ground | a gold ring and a column of light | `heal` |
| **Falls** | the ground | a puff of dust; coins if it had any | `voice, body` |

<!-- /states -->

### What a quest's enemies can do

<!-- traits -->

| Trait | Where | What is seen | Sound |
|---|---|---|---|
| **Regenerating** | chest | green sparkles, always |  |
| **Vampiric** | from the victim to the enemy | red drops fly back on each hit |  |
| ~~Evasive~~ | | *not in v6: nobody dodges ([Fight.md](v6-modules/Fight.md))* | |
| **Thorns** | round the body | a ring of thorns flashes when hit up close |  |
| **Mirrored** | in front | a glassy pane flashes when hit by magic |  |
| **Volatile** | chest | an unsteady orange glow, a blast on death | `bomb` |
| **Ethereal** | the whole body | half see-through, trailing mist |  |
| **Venomous** | its weapon | green drips; the victim gets the harm over time | `debuff-poison` |
| **Ambush** | the squad's feet | dark hands of shadow hold them for the first seconds | `debuff-weaken` |
| **Boss** | the ground | a slow dark-red ring | `boss-death` |
| **Undying** | chest | a violet flame that lights again when it rises |  |
| **Ironclad** | the outline | dull steel shine, sparks on every hit | `hit-metal` |
| **Frenzied** | the head | red steam |  |
| **Herculean** | the ground | cracks and dust at each step |  |
| **Fire-, Frost-, Storm-touched** | its weapon | the weapon glows in that colour |  |
| **Iron-, Hex-, Radiant-skinned** | the outline | a thin shine: steel, purple, gold |  |

<!-- /traits -->

### Battle items

<!-- items -->

| Item | Where | What is seen | Sound |
|---|---|---|---|
| **Climbing rope, Map** | before a check | no particles; the item's card shows | `rustle` |
| **Whetstone** | the weapon, once as the first fight opens | sparks run along the edge | `work-grind` |
| **Padded jack** | chest, once as the first fight opens | a puff of dust | `work-cloth` |
| **Healing draught** | the drinker | green-gold sparkles rise | `heal` |
| **Smelling salts** | the head of the fallen | a white puff, then stands up again | `heal` |
| **4 coatings: Venom, Corrosive, Soulbane, Melting** | the weapon, all quest | slow drips: green, yellow, pale blue, orange | `debuff-poison` |
| **Withering rite, Null ward, Vigil charm** | over the squad, as the fight opens | a ring of signs that closes: black-green, silver, gold | `ward` |
| **3 ward scrolls: Fire, Frost, Storm** | in front of the squad | a pane of light in that colour, flashes when it stops a hit | `ward` |
| **3 bombs: Shrapnel, Spirit, Dark** | from the thrower's hand to every enemy | one arc, one blast: iron bits and smoke, gold light, purple smoke | `bomb` |
| **Turn undead scroll** | over the enemies, as the fight opens | a beam of gold light | `cast-spirit` |
| **Chilling elixir** | over the enemies | frost sinks on them | `cast-frost` |
| **Blinding smoke** | over the enemies | a cloud of dark smoke that thins | `bomb` |

<!-- /items -->

### Weather

<!-- weather -->

| Weather | Where | What is seen | Sound |
|---|---|---|---|
| **Rain** | outdoors and roofs | slanting streaks, splashes, drips from the edges | `wx:rain` |
| **Downpour** | outdoors and roofs | thick streaks, puddles jump, a grey light | `wx:downpour` |
| **Thunderstorm** | outdoors and roofs | a downpour with lightning far off | `wx:storm` |
| **Snow** | outdoors and roofs | slow flakes, breath shows | `wx:snowfall` |
| **Blizzard** | outdoors and roofs | flakes driven sideways, far things vanish | `wx:blizzard` |
| **Cold snap** | everywhere | glitter in the air, breath shows | `wx:cold` |
| **Fog** | outdoors | a pale veil, thicker far away | `wx:fog` |
| **Sandstorm** | outdoors | sand streams sideways, ochre light | `wx:sandstorm` |
| **Ashfall** | outdoors | grey flakes, smoky light | `wx:ashfall` |
| **Dust** | quests only | dust blows low over the ground | `wx:dusty` |
| **Smoke** | quests only | smoke drifts across, warm light | `wx:smoky` |
| **Gloom** | quests only | dark mist creeps along the ground | `wx:gloom` |

<!-- /weather -->

### Footsteps, by the room's ground

<!-- footsteps -->

| Ground | Where | What is seen | Sound |
|---|---|---|---|
| **Stone, wood, metal, cloth** | the feet | nothing | `step-<ground>` |
| **Dirt, gravel** | the feet | a little dust | `step-<ground>` |
| **Sand** | the feet | grains kicked back | `step-<ground>` |
| **Grass** | the feet | a blade or two | `step-<ground>` |
| **Mud** | the feet | a small dark splash | `step-<ground>` |
| **Water** | the feet | a splash and a ring | `step-<ground>` |
| **Snow** | the feet | a puff of snow | `step-<ground>` |

<!-- /footsteps -->

### Building and digging

<!-- building -->

| What | Where | What is seen | Sound |
|---|---|---|---|
| **Building a room** | its frame | wood chips and dust while they hammer; dust as the cloth comes off | `build-tools, build-off` |
| **A room, floor or roof lands** | its lower edge | dust to both sides | `build-land` |
| **Digging a room out** | the rock face | stone chips, then earth bursts out | `work-pick, build-earth` |
| **Raising a room's tier** | its frame | as building, then a glint over the new room | `build-tools, level-up` |
| **Setting down a decoration** | its foot | a small puff | `assign` |

<!-- /building -->

### Moments on the screen

<!-- moments -->

| Moment | Where | What is seen | Sound |
|---|---|---|---|
| **Level up, a skill grows** | the unit's card and the unit | gold streaks rise | `level-up` |
| **Coins come in or go out** | from the thing to the counter | coins fly over | `coins` |
| **A goal is finished** | its picture | confetti, once | `pass` |
| **A chest opens** | the chest | light and glints in the colour of its stars | `loot-<stars>` |
| **Opening an unknown** | the cover | the drawn cover bursts, then dust | `cover-burst-<stuff>` |
| **The paper arrives** | the newspaper | no particles: it unfurls | `paper` |
| **A stamp or a signature** | the paper | ink dots | `stamp` |
| **A couple is formed** | between the two | hearts, once | `heal` |
| **Somebody leaves or dies** | their card | petals sink, once | `fail` |
| **A raid is coming** | the edge of the screen | smoke and embers from the side it comes from | `thunder` |

<!-- /moments -->

## 6. Sound

- **A fort room is heard only when the camera is close to it, or while its building's menu is open** (the designer: "sound effects in particular should work like in rimworld, its only when you zoom in there or opening their production buildings"). From afar only the land and the weather. Details: [sound.md](sound.md) "The fort".
- **A room's own sound comes from its effects** (the Sound column above): up to three at once, as Haiku's pass says ([sound.md](sound.md) Part B). The people working there sound by their own word, each blow, there and back, or all the while.
- An effect with no sound in the list is silent.

## 7. In Godot

**The structure first, then the looks** (point 3800; *the parts are Claude's*):

1. **One effect player for the whole game.** Fort, quests, fights, reveals and menus all ask it: this kind, here, this size, colour and strength, for this long. No screen makes particles of its own.
2. **It reads two things:** the list (`particles.json`) and the marks of a picture (section 8). A new picture or a new enemy needs data, never code.
3. **A fight's effects follow the record of the fight.** The simulation says who hit whom with what and what came of it; the player turns each line into a timed beat (wind-up, flight, burst, after) by section 3. **A sweep goes the way the mark says, never simply the shorter way** (section 3, "Which way a swing goes", with test cases). Effects never decide anything, and their dice are never the simulation's.
4. **Light, sound and motion hang on the same call:** a kind that gives light lights the room, its sound plays by section 6.
5. **Then one fight and one room,** moving, to the designer; then all the kinds.

The details:

- **How it is built** (1 January 2027, *Claude's*): `v6/apps/game/Effects` is the player, `Looks.cs` the table of kinds, one row each; `v6/apps/game/Battle` shows a fight.
  - **A bit has no memory.** Where it is comes from its number and the time alone, worked out on the graphics card. So everything goes by one clock: it pauses, slows down for a critical hit, and a room's embers are there from the first moment.
  - **On a painting the painting itself moves:** the painted flame flickers and the painted light breathes in their own places, and bits come on top (embers, sparks, smoke). Where nothing is painted, on people and in the air, it is bits alone.
  - **How strong a blow looks (4478, *Claude's* numbers):** one number, `Battle/Impact`: `All` for every blow, times small, medium or big, times critical, less when resisted. It goes into `Effect.Force`, and `EffectDrawings` makes the bits more, larger and faster by it. To make all hits stronger or quieter, change `All`; one element alone, its row `hit/<element>` in `Looks.cs`. Eight kinds side by side: the gallery's `--kit=hits`.
  - **How fast a fight goes (4597; the number is the designer's, 4826: "maybe 10% too fast"):** one number, `Director.Goes` = .9 in `Battle/Director`: at 1x the fight's own time goes so much slower than all else, which gives about 0.5, 0.55 and 0.85 seconds from a small, medium or great blow to the next; 2x and 4x are its double and fourfold. The great moments (a boss felled, one of ours falling, the winning blow) and the picture of a great move keep their length, and so do walking, talk and loot (4350).
  - **Halos in the drawing instead of bloom** (point 195 asked for bloom): bloom would need the whole game drawn in high dynamic range, for every screen, and blurs the small text too.
  - An effect lies on its own picture's layer, under whatever stands in front (point 241).
- **Settings** (*Claude's*): effects full, half or off; half also halves the numbers. The states of a fight stay readable with effects off, by their pills.
- **Limits** (*Claude's*, to be measured): only what is on the screen runs; from afar the fort keeps its lights and smoke and drops the rest.

## 8. The data the game reads

*Claude's.* One form for every picture, whatever the set. The sets were read in forms of their own (sprites in pixels, curios with `sources`, decorations with `type`); each is turned into this one when it is finished, and the game knows only this one.

```json
{
  "effects": [
    {"kind": "embers", "x": 0.41, "y": 0.62, "w": 0.12, "h": 0.08,
     "start": [0.41, 0.66], "color": "#ff8a3c", "strength": 2,
     "when": "works", "behind": false}
  ],
  "motion": [
    {"kind": "sway", "x": 0.5, "y": 0.21, "w": 0.2, "h": 0.39, "pivot": "top", "seconds": 3.4, "amount": 2.5}
  ]
}
```

| Field | Meaning |
|---|---|
| `kind` | a name from `particles.json`; the old names are changed when the file is made, so the game never meets them |
| `x`, `y`, `w`, `h` | the middle of the place and its size, 0 to 1 of the picture's own width and height (of that one pose on a sprite) |
| `start` | the spot inside the place where it begins; the middle when left out |
| `color` | hex, from the picture; left out for an effect that has its own (tears, hearts, sleep) |
| `strength` | 1 faint, 2 normal, 3 bright |
| `when` | `always` (when left out), `works` (only while somebody works there), `burst` (on the blow, touch or landing of that picture) |
| `behind` | true when it is drawn behind the thing or person |
| `light` | only for `glow`, how it lives (point 3811): `breathe` for what is alive or magic (egg sacs, mushrooms, crystals, runes, a heart): from dimmer than painted to brighter, **each at its own beat, so that no pattern shows** (point 3814: `seconds`, below); `flicker` for lamps, candles, hearths; `steady` for windows and daylight. Read by code from the thing's name (E-0744 `page.py` `light()`). Only the painted bright pixels dim and shine, never the wall beside them |
| `seconds` | how long one swell of a breathing glow lasts, set for each glow by itself; left out, the game draws one between 2.6 and 7.2, a start of its own, and a second, slower swell (1.5 to 2.5 times as long, about a quarter as strong) over it, always the same for the same glow (point 3814) |
| `motion` | what moves by itself: `sway` from its `pivot` (`top` or `bottom`), or `turn` with its cut-out parts, as in [decorations.md](decorations.md) |

- **`motion` is only for cut-out pictures** (point 3806): decorations, curios, hair and capes; never for a painted room, unless the cloth itself is cut out of it and the place behind filled in (a flag, point 3896; E-0744 `sway.py`). **Painted pictures that are not sprites** (buildings, quest rooms, lands; point 3898): Haiku finds the cloth, Codex paints the picture again without it, the difference of the two is the cloth, and it waves in front of the new one: how, step by step, in E-0755. **What sways** (points 3901, 3906): flags, banners, ribbons, sails, washing on a line. **Never** curtains and drapes ("its a curtain not a flag"), awnings, tablecloths, a towel over a barrel, nor anything heavy: a hanging chain, keys, a bell ("its heavy not meant to sway"). On people and enemies the AI gets a rule, not a list (the designer: "whitelisting for ai sounds pretty bad?", point 3909): a thing sways when it is light, held at one end, hangs free in the air and is big enough to notice, at least a seventh of the figure's height. What is worn on the body moves with the body (a coat and its lining, a skirt, a mane); what is heavy hangs still. Fewer is better.

**The wind** (point 3906), one of five for every place:

| Wind | Strength | Where |
|---|---|---|
| none | 0 | indoors where no air comes in: shut rooms in the rock |
| faint | .35 | indoors: the most any room inside may have |
| light | .65 | outdoors, on a day without wind |
| breeze | 1 | outdoors where it is windy: a lookout, a mountain pass, a ship at sea |
| strong | 1.7 | a windstorm |

The Gate, and the Guild Hall's tiers 2 and 3, have only the player's flag, no cloth of their own (points 3908, 3926: [flag-art.md](flag-art.md)). Each fort room's wind: E-0755 `plan.json`; each quest room's: `quest.json`. Outdoors the weather may raise it, up to strong in a storm (C); indoors it never does. **Quest rooms:** only where one great sail or flag is what the picture is about (point 3917): so far the Sea king's shell ship (q137-r12) and the fish sail of the Floating town gate (q327-r1). **Sprites, and pictures drawn during the game:** the piece is cut out along its black outline (E-0744 `swaylook.py`, `swaycut.py`).
- **What a curio gets** (point 3811): only what its text says in words that can be quoted ("hot steam shooting out"), or fire, smoke, steam, embers, lava and glow that are plainly painted and pass a strict look. What a thing could do, or does when touched, is no reason: most curios are still. (E-0744 `curio2.py`.)
- **Curios:** the form twice, `before` and `after`, with where each skill touches it (`hits`) and what that sets off.
- **Rooms in another season:** a list of their own, under the picture's name (`watchtower-t1-winter`). `layer: "front"`: it lies on the room's front picture. `on`: the thing it comes from, for people who read the file.
- **What the AI is asked about a sprite's picture** (point 3924; the words: E-0738 `question.py`): first the texts say WHAT is there, sounds too, read by Opus at medium, never by Haiku ([sprite-columns.md](sprite-columns.md); points 3925, 3927); then two prompts at the same time find WHERE. **1. Body and hands:** 13 places on the body, height, eyes, held things and their ends, what is before or behind, what stands still, others, things in the air, the part that stays in place, the swing, the attack, where a shot leaves, what is drawn wrong, and where a blow lands (only in work pictures whose text names something struck). **2. What moves:** effects, what pours, and what sways in the standing picture. **For new units one command does all of it: [unit-art.md](unit-art.md) section 8, "The effects of a sprite".** **Then close-ups:** of each weapon (its edge, so that the glow keeps off the handle), of each swaying thing. The same for a unit drawn during the game.
- **What sways on a sprite is chosen strictly** (point 3921): light and soft, held at one end, nearly all of it free in the air, at least a fifth of the height (C), at most two (C); most people have none or one.
- **Swaying cloth of the fort rooms:** `v6/fort/cloth` (E-0755 `export_cloth.py`): the room without its cloth, each piece, how each point of it moves; `cloth.json` says the wind and the order of drawing.
- **The Port's open sky** (points 3916, 3927): `v6/fort/rooms/outside` and [land-and-sky.md](land-and-sky.md), "The Port".
- **Files,** made by E-0744 `export.py`, never by hand: `v6/quests/effects.json` (`rooms` by the picture's name; `curios`, both sexes, by the sheet's name, `before` on `<sheet>a`, `after` on `<sheet>b`), `v6/decorations/effects.json` (made from `decorations.json`, the old names turned into the new; a box may be larger than the picture), `v6/fort/rooms/effects.json`, `v6/land/effects.json` (by land and layer; `seasons` says when a mark shows: the Tundra's falls freeze in winter, blossom falls in spring only).
- **Sprites:** one small file a sheet, made by E-0744 `unitgame.py`, packed beside its WebP. `attack` once: `{"way", "flies": {"what", "count", "together", "path", "colour"}, "sheds"}` in the words of section 3 (enemies and envoys also `element`, `heavy`). `shift`: where the second picture's top left corner stands, seen from the first one's, so that nobody jumps (`work` to `work-b`, `windup` to `attack`), in pixels of the sheet. `pxPerCm`: the scale. `poses`, for each picture: `box` on the sheet, `size`, `low` (the lowest painted point), `effects` as above, `points` of the body, `items` held (`grip`, the working end, `glow` circles as `[x, y, radius]`, `swing` = the tip halfway through the blow), `contact` (where a work blow lands and what `flies`), `leaves` (where a shot leaves), `eyes`, `stream`. Every place is 0 to 1 of that one picture. `"doubtful": true` on an item: the checks were not sure of it; no trail then (C).
- **A name the game does not know, or a place outside the picture,** is left out and written in the log; it never stops a picture from showing.

## 9. The reveal hall, by hand

*The designer (point 3811): "very, very important ... the candles, the fire should be per candle (just for this one)".* The six foyers have a data file of their own, [`hall.json`](../../experiments/E-0744-effect-marks-on-everything-but-the-mercs-20-of-each-set-show/hall/hall.json), and a worked example, `hall.js` beside it (moving on [the page](https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn), tab "Reveal hall"). All numbers are pixels of the 1672 x 941 picture.

| What | How |
|---|---|
| **Each flame** (2 in tier 2, 16 in tier 3, 9 in tier 4, 18 in tier 5) | The painted flame is lifted off the wall (the wall behind it filled in from both sides) and moved by itself: it leans at the tip, grows and shrinks by about 15%, each at its own beat. Never one flame laid over a chandelier |
| **Its light** | a small halo with each flame; the warm light on the wall round a lamp, and its shine on the polished floor of tiers 4 and 5, follow the flames of that lamp |
| **Tier 1** | closed lanterns: the glass flickers |
| **Moonlight** | the beams swell and fade slowly, as clouds pass; dust floats in them; the stars in the windows twinkle |
| **Tier 6** | light runs up the runes, dimmer than painted at the lowest; the two orbs breathe, sparks circle them |

Tier 4 is enlarged 1.22 from the bottom edge and tiers 4 and 5 are dimmed for the screen ([concept-art.md](concept-art.md), FT-117): the effects are laid on before that, so they are enlarged and dimmed with the picture.

## 10. Next

**No design is left open.** The words, the colours of the elements and what is seen for each thing are written above. What remains is work, a row each in [v6-todo.md](../v6-todo.md):

1. *Done, 31 December 2026:* the marks on every picture, in the form of section 8, and what sways on people ([v6-media.md](v6-media.md) part 6). New characters: [unit-art.md](unit-art.md) section 8.
2. **C42:** the effects built in Godot. The designer sees one fight and one room moving first: whether it is pretty, too much or too little can only be judged moving. The page's effects are stand-ins; the accepted ones are written down here with their numbers (how many, how long, how big).
