# Brief: the curios and rooms of one location type (E-0398 version 34, D-1103 points 221-242)

You design, for **each of the 22 LOCATIONS of one location type**, its curios (for all 13 prizes and hazards) and its rooms. One JSON file per LOCATION. Read this whole brief first; the input data is `curios/input.json` (the key is your location type; each entry: the enemy type, the LOCATION's name and line, the enemy's signs, its lair, and its lean 1-3: 3 = the enemy's home).

## The game, in the few facts you need

A fantasy mercenary-company game. A **quest** sends a squad of mercs to one **LOCATION** (an enemy type in a location type: "Vampires in a Settlement" is "the plague town", say). The quest is a line of at most six **quest nodes**: 2-3 fights (the last holds the boss), one **prize check**, and 0-2 **hazard checks**. **Each node plays in its own room** of the LOCATION: the squad walks in from the left, the node happens, they walk off the right. A check node has one **curio**: the thing in that room the check is about. One merc rolls one skill against it.

- A **curio** is an object or a person, drawn once as its own picture and placed into a room. It has a **name**, the **prizes and hazards it holds** (one or more keys below), a **curio type** (a label), a **form** (object or person), a **look** (one line for its picture) and **1-4 skills**: the skills a merc could plausibly use on it. The engine picks one of them at random (leaning to what the squad has); the quest's AI call later writes the scene so it makes sense ("a jammed chest" for Athletics). Example: a treasure chest: Roguery (pick the lock) or Athletics (force the jammed lid).
- A **room** is one screen of the LOCATION: a spot in that place, drawn as a wide side-on background with walking ground. Rooms have **no room types**: you design each room for this LOCATION. Each room says which **curio types** can occur in it and which kinds of node it **hosts**: `curio` (a check), `fight` (a normal fight), `boss` (the boss fight), in any combination.

## The 13 prizes and hazards (the keys a curio's `holds` lists)

**Prizes** (the one prize check: a pass takes the prize, a fail loses it, and the curio shows it: the cage stays shut, the stranger walks off):

| key | prize | starting curio types |
|---|---|---|
| `gold` | gold coin | **Stash** (coin put away: a strongbox, a toll box, a miser's floorboard; gold only) |
| `lootbox` | a **loot box**, carried home closed (it is never opened here, so the curio is where a closed box is found) | **Treasure room** (a hoard chamber, a vault) · **Lucky find** (a box left on the road, in a hollow tree, washed up) |
| `recruit` | a person who joins the company as a merc | **Rescue** (someone held: a cage, a cell) · **Hire** (a fighter won over) · **Save** (someone in danger right now: drowning, cornered, under rubble) |
| `captive` | a person taken prisoner to the company's Prison (always an adult person of the game's peoples, never a monster; with a monster enemy it is someone among them: a cultist feeding the slimes, a beastmaster, a scavenger) | **Capture** (a foe run down) · **Tend** (a wounded foe healed and taken along) |
| `material` | a crafting Material (relic stuff) | **Harvest** (an ore vein, a rare bloom, a beast's trophy) |
| `goods` | trade goods (food, herbs, timber, cloth, tools) | **Storage** (a storeroom, a cargo hold, a supply dump) · **Forage** (game, herbs, timber on the way) |
| `item` | a valuable item (a tome, a potion, a charm) | **Hidden treasure** (buried, sunk, walled up: the wealth type; such a curio usually holds `item` and `gold`, and sometimes `material` too) · **Cabinet** (an alchemist's bench, a healer's kit, a scholar's trunk) · **Shrine** (a gift left as an offering) |

**Hazards** (every other check; boon or bane is only how it feels):

| key | hazard | pass | fail | starting curio types |
|---|---|---|---|---|
| `healing` | boon | the squad heals | no heal | **Spring** (clean water, a hot pool) · **Rest spot** (a shelter, a safe fire) · **Healer** (a hermit, a herb-wife) |
| `injure` | bane | through | every merc loses some HP | **Trap** · **Rockfall** · **Exposure** (cold, heat, smoke, a long climb) |
| `strengthen` | boon | the squad is buffed for the next fight | no buff | **Arms cache** (better weapons, oil, arrows) · **Blessing** (an altar, a war idol) · **War cry** (a rallying spot: a drum, a banner) |
| `weaken` | bane | through | the squad is weakened for the next fight | **Curse** · **Foul air** (spores, fumes, miasma) · **Sickness** (bad water, rot, a bite that festers) |
| `gate` | hard and nightmare quests only | through | **the quest fails**: the way is shut | **Barrier** (a sealed door, a broken bridge, a flood, a rockslide across the pass) |
| `wound` | special | through | one merc takes a lasting injury | **Trap** · **Deadfall** · **Lurker** (something that strikes one person from hiding) |

## The rules for curios

1. **One list of curios a LOCATION; each curio lists what it holds** (point 225): "Buried strongbox: gold, item"; a prison cell: recruit, captive; a pit: injure, wound, gate. A curio holds every key it truly fits.
1b. **Every key is held by one curio, or two when both are strong and clearly different** (a different form or a different curio type, not two flavours of one thing), and **at most two of the 13 keys are held by two**. So most keys are held by one curio, and a curio that holds several keys saves a picture.
2. **Every curio belongs to this one LOCATION** (point 242): design it for this enemy in this place, so it fits and shows them (a blood-wine cask in the vampire cellars, an egg sac in a hive, a frost-cracked supply sled in the frozen pass). Never reuse a curio or its name across LOCATIONS, and never write a generic one to be shared: no merging, no compatible lists. Vary them as much as you can across your 22 LOCATIONS: different things, materials, forms and situations, not the same chest restyled. One curio may still hold several keys (a chest: gold or an item).
3. **Names** are plain and short: "Hanging cage", "Miser's strongbox", "Rope bridge". No proper nouns. A name appears once in a LOCATION's list.
4. **A curio must stand in a room's picture** (point 226). It is drawn alone, cut out, and placed standing on the walking ground of a side-on room, so: (a) **one still thing**, from knee height to about two people tall (a stake, a crate, a cart, a stone ring, a log barricade; not a building, not a whole tree); (b) **no motion or moment**: nobody running, falling or mid-swing; a person sits, kneels, slumps, sleeps, stands bound or works; (c) **it needs nothing in the room to hold it** (no tree to be tied to or perched in, no wall to hang on, no height) and **reaches nothing beyond its footprint** (no rope across the path, no stream running off); the room carries the setting: a lookout platform belongs to the room, a dozing lookout on a crate is the curio; (d) **no ground curios** (point 233): a curio is always a standalone object or person, never a strip of water, mud or terrain laid over the room's ground (a stream drawn as a curio fights the room's own ground). Water, mud, bog, spores or rot come in a thing that holds them: a scummy water trough, a fouled well, a bubbling bog pot, a rotten log of spores, a stone basin. A curio may bring its own bit of ground (leaf litter, a dug patch) and its own small fire: that clash is fine (point 227). Bad: "a lookout fleeing into the trees", "a prisoner tied to a tree", "an archer's blind high in an oak". Good: "a cloaked figure asleep sitting against a crate, a signal horn in the lap", "a figure bound to a wooden stake", "a low hide of woven brush on the ground".
4b. **The look is an image prompt:** one line, the thing alone as its picture will show it, cut out on a plain background (no room around it, no squad, no sky): concrete shapes, materials and colours a painter can draw ("an iron-banded wooden strongbox half dug out of brown leaf litter, a rusted padlock on its hasp"). No writing or symbols to read, no feelings or story ("the only water for miles" can't be drawn), nothing that needs a second scene. Keep the size sensible for something standing in a side-on room (a trunk, a cart, a stump, not a whole forest).
5. **Recruit and captive curios draw their person, kept unspecific** (points 222-223). Name the situation, not who ("Bandit about to quit", not "scarred robber"): the ticket can give anyone, and the drawing need not match it. In the look, draw the character, but never too specific: a silhouette, a figure seen from behind, a face hidden in shadow, a hood or hair; but show the face when the scene needs it to read (a sleeping guard: eyes closed, mouth open in a snore, point 235) ("a hooded figure seen from behind, sitting hunched by a small campfire, a packed knapsack beside them"; "a gaunt silhouette rotting in a cell, chained by one wrist"). Show what the scene needs for immersion (a bare-chested captive is fine). No face details, no named people, adults only. **Men and women, hot by default** (points 233, 241): vary the people across your LOCATIONS, about half men and half women (a captive, a recruit, a healer, a lurker); a man is a hunk or a bara (broad, muscular, hairy chest welcome), a woman sexy (curvy, fit, cleavage or bare midriff where the clothes allow), tasteful and non-explicit, the unit art's own bar; adults only. The curios are drawn in the sprites' art style, not the rooms' painting style. The same for any other person in a curio (a lurker: the dark shape of an archer in the blind).
5a. **A curio faces left** (point 234), toward the squad walking in from the left: a person turns that way, a chest's lock and a hut's door face that way. The sheet prompt says so.
5b. **Two states, no failure state** (point 231). **A captive's opened state shows the person taken** (point 237): the same person tied up, bound hand and foot or kneeling with wrists roped, maybe gagged, never gone. `look` is the curio unopened; `opened` is the same thing after the check is passed (the lid open and empty, the ropes cut and nobody there, the trunks rolled apart, the fire burned down), same size, place and view, only its state changed. A curio also has a `size`: `small` (a box, a chest: knee to waist high), `medium` (a stake, a crate with someone sitting, a campfire: about a person) or `large` (a cart, a barricade, a broken trunk: a little taller and wider than a person).
5c. **The image model refuses weapons rigged against people** (E-0398 v25: a loaded crossbow trap was blocked twice as violence): a trap or hazard is drawn as a natural or plain mechanical thing (a hornet nest, a pit under leaves, a jaw-trap, loose rocks), never weapons aimed or loaded. Keep weapons out of person curios too (none in the hands or lap): a person with a weapon risks the same refusal. The bulk run also had refused (v34): a woman bound on an altar slab, and a sexily dressed woman tied and gagged. So a captive's opened state stays plain (sitting with wrists roped in front, kneeling with hands tied behind, bound to a post): no gag on a sexily dressed woman, nothing sacrificial or helpless-erotic.
6. **Skills: 1-4 per curio, each one a real way to deal with it**, from this list of 21: Melee, Ranged, Magic, Spirit (the combat skills count too), Nature, Athletics, Cooking, Crafting, Tailoring, Mining, Artistry, Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery, Animal Handling, Doctor, Alchemy, Survival. Spread them: across your 22 LOCATIONS every skill should appear often, and Roguery and Athletics must not take over. A curio with one obvious skill gets one; four only when all four make sense.
7. **Curio types:** use the starting types above. You may add a new curio type when no starting type fits; give it a short name and list it, with a one-line meaning, in `newTypes`. A curio type may serve several keys (Trap for `injure` and `wound`).

## The rules for rooms

1. **12 rooms a LOCATION** (up to 14 when the place logically has more spots: a town, a castle). Each room: a short name, a one-line look, its `curioTypes`, its `hosts`. The rooms are this LOCATION's own too: vary them as much as you can, within a LOCATION (twelve different spots, not one clearing twelve times) and across your 22 (the same location type held by a different enemy is a different place).
1b. **The look is staged for a side-on stage** (it goes into the image prompt): it starts with what the walking ground is ("the walking ground is the plank deck of a bridge, filling the bottom quarter; behind it the gully"; "the walking ground is a gravel bar along the stream"), then puts everything else *behind* it or *at the sides*. Nothing stands on the walking ground (no coach in the middle of the road: it lies against the back bank). A bridge, ledge or wall-top is the walking ground itself: its deck fills the bottom quarter from edge to edge and the drop shows *behind* it, never below it (E-0398 v26: a thin bridge left the squad standing on air). The prompt sets the scale (an adult two fifths of the picture's height). The enemy's signs are added by the prompt builder. A boss room's prompt keeps an open patch at the back centre for the hoard, so don't fill it.
2. **Most rooms host fights** (variety: the designer wants places able to be used for fights). A room with `curio` in `hosts` lists the curio types that can stand in it (a cage fits the camp's edge; a spring fits the glade); a room without `curio` has an empty list.
3. **At least two rooms host `boss`**: the enemy's lair built into this place (the input's `lair`) is one; another strong set-piece spot is the other. The boss room shows the quest's other loot piled in its background.
4. **No particles here** (point 229): describe the place as it is. Particles (torches, glowing mushrooms, wisps) are added after, by the central particle system reading the finished image, wherever it has a source; many rooms have none. A light belongs in a look only where the place would really have one.
5. **Coverage** (the checker enforces it): a LOCATION need not use every curio type, but every curio type it uses stands in at least two rooms; at least 5 rooms host `fight`; and any quest (one prize curio, two hazard curios, two fights, the boss) can always be given six different rooms.

## The output

One file a LOCATION: `curios/out/<location-type-slug>/<enemy-slug>.json` (slug: lower case, letters and digits, words joined by `-`: `mountains-frozen-north/ensorcelled-thralls.json`). Write each with the Write tool, then run `node curios/check.mjs curios/out/<location-type-slug>` from the experiment folder and fix every error it prints before you finish. Shape:

```json
{
  "locationType": "Wilderness", "enemy": "Bandits", "location": "The outlaw camp",
  "curios": [
    {"name": "Buried strongbox", "holds": ["gold", "item"], "type": "Hidden treasure", "form": "object", "size": "small", "look": "an iron-banded wooden strongbox half dug out of brown leaf litter, a rusted padlock on its hasp", "opened": "the same strongbox in the leaf litter with its lid thrown open, empty inside", "skills": ["Athletics", "Roguery", "Mining"]},
    {"name": "Prisoner at the stake", "holds": ["recruit", "captive"], "type": "Rescue", "form": "person", "look": "a bare-chested figure slumped on their knees, bound with rope to a thick wooden stake driven into the ground, head hung low and face hidden by hair", "skills": ["Roguery", "Ranged", "Doctor"]},
    ...
  ],
  "rooms": [
    {"name": "Camp edge", "look": "lean-tos under pines round a trampled clearing, lanterns hung from their poles", "curioTypes": ["Rescue", "Storage", "Trap"], "hosts": ["curio", "fight"]},
    {"name": "The hideout", "look": "a cave mouth behind a log wall, torches on the wall, loot piled inside", "curioTypes": [], "hosts": ["fight", "boss"]}
  ],
  "newTypes": {"Ferry": "a crossing the squad must work"}
}
```

When all 22 files pass the checker, finish with a short report (your return value): the new curio types you added and why, and anything in this brief that did not fit your location type. No file dumps.
