# Decorations: the core document (v6)

**For the implementor, and for whoever thinks up a new one ([What makes sense](#what-makes-sense-choosing-one)).** The list, the pictures and the wall slot are accepted (2026-12-29, the designer, D-1103 points 3786, 3790, 3794). 169 decorations, one for every goal and every achievement. They are for looks only. See them move: [Fort decorations](https://claude.ai/artifact/WeaVgrgmcYryWr7Vz4wqBi). How they were made: [E-0740](../../experiments/E-0740-fort-decorations-for-v6-the-art-style-then-one-for-every-goa/README.md).

**The files:** the assets repo's `v6/decorations/` (linked in every folder): `<id>.webp` and `decorations.json`, one line a decoration. Never typed in twice: names, texts, places and effects come from that file.

## The rules

- **One decoration for every completed goal (56) and every achievement (107).** (3770) The two goals of 31 December (4161) have the Potted Palm and the Mailbox (4302).
- **A decoration changes nothing in the game but the look.** (2894, 3736)
- **Two kinds of slot: one in every room, one in front of every wall between two rooms.** (3769, 3785)
- **In front of a wall, the wall turns into the tier's plain wall** while something stands there, and gets its own look back when the slot is empty again. (3785)
- **People on the walkway pass in front of a wall's decoration.** (3785)
- **Some have unlimited copies** (`copies: "unlimited"`, 36 of them): once won, the player can put up as many as they like. All others are one of a kind: put it somewhere else and it leaves its old place. (3785)
- **They are won for good: every new company has all decorations won in earlier games from its first day.** (3797)
- **The player can flip a decoration left/right.** (3794)
- **Every decoration has a moving effect,** so that it stands out. (3775)
- Decorate hides the people and shows the free slots as rings of light: [the Decorate screen](concept-art.md#the-build-layer-and-decorate-notes-for-the-v6-implementor).

*Claude's readings, change them if the designer says otherwise:*
- `places` says where a decoration may stand. Slim things may stand in both kinds of slot, wide ones only in rooms.
- A wall that a stair passes in front of has no slot.
- Raids and fights in the fort show no decorations ([scene-art.md](scene-art.md): a fight shows only the room's own layers).
- `tab` is the tab of the Decorate chest it lies in: Lights, Fire and warmth, Plants, Water, Statues, Furniture, Treasures and wonders.
- `suits` on the 21 skill rewards names the rooms they were made for. They may stand anywhere; the chest can show them first when such a room is picked.

## One line of `decorations.json`

| Field | What it is |
|---|---|
| the key | the id and the picture's name |
| `name`, `text` | what the player reads: the name, and one plain sentence |
| `tab` | its tab in the chest |
| `from` | `kind`: goal or achievement; `name`: the goal's name in [goals.md](goals.md), or the achievement's working name in [epithets.md](epithets.md) ("Master of a skill: Smithing" for the 21) |
| `copies` | `one` or `unlimited` |
| `places` | `room`, or `room` and `wall` |
| `pixels` | the picture's width and height; the picture is cut close, its bottom edge is the ground line |
| `foot` | the middle of what touches the ground, as a share of the width: this point goes on the slot's place |
| `inRoom`, `inWall` | the size to draw it at, width and height, where a room is 1440 x 720 |
| `effects` | where its effects are (below) |
| `motion` | which part of the picture moves, and how (below) |
| `beam` | only on the Spotlight (below) |
| `flag` | only on Company Banner: a bare rod where the company's own flag hangs (below) |

Every place in it (`x`, `y`, `w`, `h`) is a share of the picture's width and height from its upper left corner; `x`, `y` is the **middle** of the box.

## Where it stands

**In a room.** `decoration` in `v6/fort/rooms/rooms.json` gives [middle x, height, ground line, mirrored] in hundredths of the room. Use x and the ground line; the size is `inRoom`. Put `foot` on x, then move it in until it is at least 6 from the room's edge. Only the player mirrors it.

- `inRoom` is as large as fits into 420 x 505: as tall as a person, or, for a wide thing, 29% of the room's width.
- **From back to front:** the room, the people whose ground line is higher in the picture than the decoration's, the decoration and its effect, the other people, the room's front piece.

**In front of a wall.** The middle of the wall between two rooms, the ground 8 above the storey's floor line. The size is `inWall`, as large as fits into 250 x 505, so that it keeps to about the wall's width (207).

- **From back to front:** the rooms, the wall (the plain one, `wall-u0` or `wall-d0`, while the slot is full), the walkway's floor, the decoration and its effect, the people walking, the rail.
- Working model: the page's "In front of a wall", made by E-0740 `wall7.py` and `page8.py`, with the measures of the fort page (E-0674 `page4.html`).

**Shadow:** a soft contact shadow under it, drawn by the game, as under every worker (pt 1880). None is painted in.

## Effects

**The game reads the effects and the motion from `effects.json` beside it** (the one form of [particles.md](particles.md) section 8, made from this file by E-0744 `export.py deco`; run it again after a change here). `effects` is a list; each has `type` (a kind of `v5/src/web/stage/particles.js`, the 39 kinds that Godot gets), its box, `color` and `strength` (1 to 3). The effects in Godot can look better than these, the places and colours stay: [effect-points.md](effect-points.md).

- **Kinds that glow** (`glow` in `TYPES`: flame, embers, magic, fireflies, wisps, rays, arcs ...) are added to the picture as light; the others (petals, leaves, water, smoke, steam, mist ...) lie on it. Two layers. With one layer the petals came out grey.
- **A lamp or fire should light its room a little:** use the `flame` and `magic` boxes. *Claude's proposal.*
- Only what is in sight needs to move. Start each one at its own moment, so that ten torches do not flicker as one.

## Motion

24 decorations have a part that moves. `motion` gives its box, `seconds` for one full round, `amount`, and for some `pivot` (`top` or `bottom`, the edge that stays still).

| Kind | What it does | `amount` |
|---|---|---|
| `sway` | cloth, feathers, branches lean from side to side, more the farther from the pivot | degrees to each side |
| `swing` | hangs and swings from its top | degrees to each side |
| `rock` | the whole thing rocks on its foot | degrees to each side |
| `bob` | floats up and down | % of the picture's height, up and down |
| `turn` | a wheel seen from the front turns round its middle | 360, or -360 for the other way |

**Never cut a moving part out of the finished picture along a box or a circle** (3794: "the circle cut is wrong"). There are two ways:

1. **A drawing of its own** (`motion` has `part` and `still`): Little Water Wheel, Golden Sunrise, Golden Pendulum Clock, Wheel of Fortune. From back to front: `<id>--still.webp`, the part at its box (behind the still picture when `behind` is true), and `<id>--front.webp` if named, which covers the part again (the water the wheel dips into, the pointer of the Wheel of Fortune). `<id>.webp` is the whole thing at rest, for the chest and the lists.
2. **A soft bend** (all others): a shader moves the picture's own pixels, fully inside the box and fading out to nothing within 6% of the picture's height around it, so there is no edge. The page's shader (`WARP` in E-0740 `page8.py`, 12 lines) can be taken over as it is.

Parts that would need drawings of their own, such as the music box's dancers, the chess pieces, the brass planets, the fish or the songbirds, stand still for now: only light plays on them.

**The Little Water Wheel needs moving water in the real game** (3797): a stream running from the trough's open end down onto the wheel's paddles, drops where it hits, and the basin's water moving. The three effects in its line (`flow`, `spray`, `water`) mark the places; the page's stand-ins are not enough.

## The spotlight's beam

`beam`, on the Spotlight only: where it starts (`x`, `y`), `angle` in degrees (0 = to the right, -90 = straight up), `length` as a share of the picture's height, its width at the lens and at the far end (`from`, `to`, shares of the length) and its colour. It is light, soft at the edges and fading to nothing, over the room and the people in it.

## Flipping left/right

The player can flip every decoration when placing it, and later (3794). It is kept with the slot. Mirrored are the picture with all its parts and their movement, `foot` (1 - `foot`), every effect's `x` (1 - `x`) and the beam (`x` and angle). **The company's flag is not:** it hangs at the mirrored place and is itself never mirrored.

## The company's flag on one of them

Company Banner has a bare rod. `flag`: the middle of the rod and the cloth's width; hang the player's own banner there as on any rod ([flag-art.md](flag-art.md)).

## What makes sense: choosing one

Read this before thinking up a decoration, then show the designer the concept, one plain sentence each, **before anything is drawn** ("can you table first think what makes sense and cool", 3777).

**The designer's rules**
1. **It has to look good.** "the goal of decoration is to allow players to personalize the rooms so we want things that looks good" (3771). Something a player would love to have in their room (3772).
2. **A goal gives an everyday decorative thing,** "for example lamps" (3785). An enemy's achievement gives a thing in that enemy's own style, a great deed a showpiece (3786), a master of a skill the legend of that trade (3778).
3. **It makes sense for what it is won by, and in our game's world.** A smith's fire knight "makes no sense" (3777), nor does a pot of strawberries for thralls (4112), nor a carousel in a mercenary fort: "makes no sense in our game" (4114); a newsboard does. Ask: would somebody in this world own it?
4. **Something on it moves or glows,** so that it stands out (3775), and that comes from the thing itself.
5. **No joke and no souvenir of the deed** (3771, 3772).

**How to find one** *(Claude's, from the accepted list)*
1. **Which family is it in?** Read the family's other decorations below. The new one must look at home among them: the same materials, colours and mood.
2. **What is the goal about, in one word?** Rest, trust, a place among us. Take an everyday thing that has this feeling. Not a scene of the goal, and not a thing with only a hidden meaning.
3. **The test:** tell somebody the goal's name and show them the thing. If they ask "why this?", think again. Then without the name: would they still want it in their room?
4. **Is it already there?** Read all names below. No second one with the same shape or the same idea.
5. **Tall and narrow is best,** as it then also fits in front of a wall.

| Family of goals | How its decorations look | Such as |
|---|---|---|
| Quests | arms, wood and iron, fire of the road | Standing Torch, Weapon Rack, Suit of Armor |
| Side quests | a rich client's fine things: brass, porcelain, feathers | Brass Oil Lamp, Porcelain Cabinet |
| Prestige | grand and public: marble, bronze, banners | Company Banner, Bronze Hero |
| Production and building | gardens, stoves, honest craft | Orange Tree, Green Tiled Stove, Iron Lantern |
| Morale | cosy and bright | Vase of Sunflowers, Reading Chair |
| New mercs | the tavern and the search | Barrel Table, Great Drinking Horn |
| Fortune, relics, items | wonders: gold, glass, light | Wheel of Fortune, Three Orbs |
| Captives | warm red and iron, the trader's riches | Fire Basket, Bright Parrot, Red Silk Lamp |
| **Thralls** | **dark: black iron, thorns, red glow, fire** | Hanging Cage, Black Thorn Lamp, Red Hourglass, Iron Hound, Black Roses, Bronze Bull |
| Factions | gifts from far away, many colours | Nine Flags, Painted Elephant, Tea Table |

## Drawing one again, or a new one

1. The concept, one plain sentence, in E-0740 `list.txt` (or `skills.txt`); its name, effects and motion in `game.txt`; its tab in `tabs.py`.
2. `table.py sheets` writes the prompts: nine on a square sheet; for later ones `table.py sheet <name> <nine ids>`, an id with `~2` for a second try, then `finish.py cut <name>` and the better try under the plain name, as in `pick16.py`. **Nine, not five:** larger drawings came out too sharp beside the people (3774).
3. **The line:** "solid near-black outlines, slim and even, only a little thicker around the outer silhouette". `linecheck.py` measures it: 3 to 4 px outside and about 2 inside, at the size seen (3786). The people have 5; the designer chose the slimmer line for decorations.
4. `draw.sh`, then `finish.py cut`, `look`, `points`, for a wheel, a pendulum or the like `layers.py` (the part is drawn alone, seen exactly from the front), then `export.py`, which writes the game's files, and E-0744 `export.py deco` for `effects.json`. Never edit those by hand.
5. What it should be: the part above.

## All 172

Written by E-0740 `doctable.py` from `decorations.json`; change it there. The names and the sentences are *Claude’s*, on the accepted list.

### Goals: everyday things (65)

| Won by | Decoration | What it is | Copies | Where |
|---|---|---|---|---|
| The first quest | Standing Torch | A burning torch on a tall wooden post. | unlimited | room, wall |
| Well prepared | Traveler’s Coat Stand | A wooden coat stand with travelling cloaks and a lit lantern on its hooks. | unlimited | room, wall |
| Three together | Three Candles | Three tall white candles on an iron stand. | unlimited | room, wall |
| Hard quests | Weapon Rack | A rack of polished swords, spears and a bright shield. | unlimited | room |
| The nightmare | Burning Black Armor | A suit of black armor with blue fire burning in its helmet. | one | room, wall |
| Healing wounds | Pot of Lavender | A big clay pot of lavender in bloom. | unlimited | room, wall |
| Defend the fort | Suit of Armor | A full suit of bright steel armor, standing with a halberd. | unlimited | room, wall |
| Runaways | Clipped Deer Bush | A bush clipped into the shape of a deer, in a stone tub. | unlimited | room |
| The first contract | Brass Oil Lamp | A brass oil lamp on a tall three-legged stand. | unlimited | room, wall |
| More contracts | Porcelain Cabinet | A cabinet with glass doors, small lamps shining on the fine porcelain inside. | one | room |
| Better clients | Peacock Feather Vase | A tall blue and white porcelain vase with peacock feathers. | unlimited | room, wall |
| Introduction to Fame | Company Banner | The company’s own banner on a golden pole. | unlimited | room, wall |
| More Prestige | Flower Column | A white marble column with a bowl of flowers on top. | unlimited | room, wall |
| A name for yourself | Bronze Hero | A bronze statue of a hero raising a sword. | one | room, wall |
| A great name | Stained-Glass Arch | A stained-glass window in its own stone arch, sunlight falling through it. | one | room |
| Introduction to Production | Orange Tree | A small orange tree full of fruit, in a wooden tub. | unlimited | room, wall |
| Better goods | Golden Tapestry | A rich red and gold tapestry on a standing frame. | unlimited | room |
| Introduction to Building | Iron Lantern | A standing iron lantern with a warm candle in it. | unlimited | room, wall |
| The first upgrades | Green Tiled Stove | A big stove of glazed green tiles, a fire behind its little door. | unlimited | room |
| Higher tiers | Crystal Candelabra | A tall golden candelabra hung with crystal drops. | unlimited | room, wall |
| Introduction to Efficiency | Little Water Wheel | A little wooden water wheel turning over a stone basin. | one | room |
| Full speed | Copper Tea Urn | A copper tea urn on a little round table, always steaming. | unlimited | room, wall |
| Gold levels | Golden Beehive | A golden beehive on a carved stand, golden bees circling it. | one | room, wall |
| Introduction to Morale | Vase of Sunflowers | A tall vase of big sunflowers. | unlimited | room, wall |
| The first winter | Iron Winter Stove | A round iron stove, glowing red, a kettle steaming on top. | unlimited | room, wall |
| A better life | Reading Chair | A soft high-backed armchair with a blanket, a little lamp beside it. | unlimited | room |
| Rising higher | Crane Screen | A silk folding screen painted with white cranes, a lamp shining through it. | one | room |
| The first recruit | Barrel Table | A barrel for a table, two mugs and a candle in a bottle on it. | unlimited | room |
| Looking for a skill | Brass Telescope | A brass telescope on three wooden legs. | one | room |
| A bigger company | Great Drinking Horn | A huge drinking horn in a silver stand, foaming over. | one | room |
| The Market | Mosaic Lamps | Three hanging lamps of colored glass mosaic on one brass stand. | unlimited | room, wall |
| Introduction to Fortune | Wheel of Fortune | A big painted wheel of fortune, slowly turning between two candles. | one | room |
| Five stars | Five Floating Stars | Five golden stars floating one above the other over a dark blue stand. | one | room, wall |
| The first relic | Ancient Urn | An ancient painted urn on a stone pedestal, light rising out of it. | one | room, wall |
| Better relics | Three Orbs | Three glass orbs on a silver stand, glowing red, blue and gold. | one | room, wall |
| The finest relics | Jeweled Egg | A jeweled golden egg as big as a barrel, standing open, light pouring out. | one | room |
| The first items | Potion Shelf | A shelf of potion bottles that glow in every color. | unlimited | room |
| The first captive | Fire Basket | A tall iron fire basket full of burning logs. | unlimited | room, wall |
| Changing sides | Flower Cage | A tall iron birdcage with its door open, red roses growing out through the bars. | unlimited | room, wall |
| One of us | Friends’ Bench | A wide carved bench with furs and red cushions, a lantern hanging from its arm. | unlimited | room |
| The captive trade | Bright Parrot | A red and green parrot on a tall brass perch. | one | room, wall |
| A captive request | Red Silk Lamp | A standing lamp with a red silk shade and golden tassels. | unlimited | room, wall |
| Introduction to thralls | Hanging Cage | An iron cage hanging on a chain from a tall black post, a red lantern burning inside it. | unlimited | room, wall |
| Thrall recovery | Black Thorn Lamp | A tall black iron lamp with a thorny stem and red glass. | unlimited | room, wall |
| Under control | Red Hourglass | A tall hourglass in a black frame, glowing red sand running through it. | one | room, wall |
| More Control | Iron Hound | A black iron hound sitting upright, a lantern in its teeth. | one | room, wall |
| Introduction to Terror | Black Roses | A pot of black roses with glowing red hearts. | unlimited | room, wall |
| More Terror | Serpent Fire Bowl | A bowl of green fire carried by three iron snakes. | one | room, wall |
| Stronger thralls | Bronze Bull | A big bronze bull, fire glowing in its nostrils. | one | room |
| The first gift | Bunch of Red Roses | A silver vase with a huge bunch of red roses. | unlimited | room, wall |
| Quests for factions | Nine Flags | A brass stand with nine colorful flags in a fan. | one | room |
| Gifts from factions | Painted Elephant | A painted wooden elephant carrying a lit lantern on its back. | one | room |
| Great friends | Tea Table | A little round table laid for tea, with cakes and a steaming pot. | unlimited | room |
| Loved by all nine | Nine-Colored Flower | A great crystal flower with nine petals, each glowing in its own color. | one | room |
| The first vacation | Potted Palm | A small palm tree with broad green leaves in a big pot painted blue and white. | unlimited | room, wall |
| Old friends | Mailbox | A red wooden mailbox with a small round roof on a tall carved post, a brass flag at its side, letters sticking out of it. | unlimited | room, wall |
| A real fighter | Lion Shield | A tall shield painted with a golden lion, on a wooden stand between two small torches. | unlimited | room, wall |
| Battle items | Fire Arrows | A tall iron stand of long arrows, points up, small flames burning on their tips. | unlimited | room, wall |
| Morale workers | Dinner Gong | A big brass dinner gong hanging in a carved wooden frame, its padded mallet beside it. | unlimited | room, wall |
| Avatar Romance | Love Chair | A cushioned love chair for two, its high back carved in the shape of a heart. | unlimited | room |
| A Family of Your Own | Rocking Horse | A big painted rocking horse with a red saddle and little golden bells. | unlimited | room |
| More production | Spinning Wheel | A wooden spinning wheel with a basket of colored wool beside it. | one | room |
| Production Tiles | Flower Ladder | A wooden ladder stand with a pot on every step, a different flower blooming in each. | unlimited | room, wall |
| More recruits | Mug Tree | A tall wooden post with painted mugs hanging from its pegs, all different, a candle burning on top. | unlimited | room, wall |
| Learning a skill | Old Book Stand | A big old book lying open on a tall carved stand, a candle burning on each side. | unlimited | room, wall |

### Enemies: a thing in that enemy’s own style (38)

| Won by | Decoration | What it is | Copies | Where |
|---|---|---|---|---|
| the Deserter | Bronze Cannon | A polished bronze cannon on a carved carriage, its fuse glowing. | one | room |
| Once Upon a Time | Glass Dragon Lamp | A red dragon of stained glass, curled around a burning lamp. | one | room, wall |
| Life Sentence | Bandit’s Treasure | A bandit king’s open chest on top of a big heap of gold and jewels. | one | room |
| Same Old Gang | Endless Campfire | A campfire that never goes out, a pot hanging over it. | unlimited | room |
| Did Not Pay | Golden Cat | A fat golden cat with a raised paw and shining emerald eyes. | one | room |
| Weeding Day | Giant Jungle Flower | A giant orange jungle flower, taller than a person. | one | room, wall |
| Nobody Hunts Better | Moon Wolf | A white stone wolf howling at a silver moon that shines above it. | one | room, wall |
| Bad Dog | Honey Bear | A bear carved from a tree trunk, hugging a honeycomb that drips with glowing honey. | one | room, wall |
| Sea Legs | Giant Pearl Shell | An open giant shell with a glowing pearl, water running over its edge. | one | room |
| Mud on the Carpet | King’s Throne | A king’s golden throne with red velvet. | one | room |
| Never Again | Free Golden Bird | A golden bird flying up out of an open cage. | one | room |
| the Hotter Forge | Little Volcano | A small volcano of black stone, lava running down into its basin. | one | room |
| Found the Off Switch | Brass Planets | A brass clockwork model of the sun and planets, always turning. | one | room |
| Thanks for the Silk | Butterfly Tree | A bare white tree covered in glowing blue butterflies. | one | room |
| Jelly for Pudding | Slime Bowl | A big round glass bowl on an iron foot, a glowing green slime moving inside it. | one | room, wall |
| the Butler Did It | Vampire Candelabra | A black candelabra with red candles, silver bats and dark roses. | one | room, wall |
| Read the Small Print | Devil’s Fire Bowl | A grinning horned devil of red bronze, holding up a bowl of fire. | one | room, wall |
| Closed the Book | Great Violet Eye | A big violet crystal eye floating above a ring of black stone. | one | room, wall |
| There Is an Explanation | Haunted Well | An old stone well, blue mist and pale lights rising from it. | one | room |
| Too Late for a Doctor | Mossy Willow | A weeping willow in a mossy stone tub, green fireflies in its branches. | one | room |
| the Spelling Mistake | Golem’s Hand | A great stone hand, its cracks glowing blue, a light floating over its palm. | one | room, wall |
| Broke the Spell | Swinging Crystal | A sea-green crystal swinging in a tall silver frame. | one | room, wall |
| the Witch’s Turn | Pumpkin Tower | A tower of three carved pumpkins, candles burning inside. | unlimited | room, wall |
| Sorry, Heaven | Marble Angel | A white marble angel with wings of golden light. | one | room |
| Not Even Tempted | Demon’s Perfume | A tall bottle of pink perfume in the shape of a flame, pink smoke curling out. | one | room, wall |
| Sorry, Grandfather | Totem Pole | A tall painted totem pole, small spirit lights around it. | one | room, wall |
| Slept in a Tent | Dream Catcher | A big dream catcher of feathers and glowing beads on a wooden frame. | one | room, wall |
| the Right Form | Dragon Lanterns | Red paper lanterns hanging from a pole carved like a dragon. | unlimited | room, wall |
| Stole the Show | Spotlight | A red and golden theatre spotlight, throwing a beam of light. | unlimited | room, wall |
| Everyone’s a Critic | Gargoyle Fountain | A stone gargoyle spouting water into a basin. | one | room |
| Overdressed | Elven Light Tree | A slender silver tree whose leaves are little lights. | one | room, wall |
| Stand Up Straight | Goblin War Drum | A huge goblin war drum of painted hide, small torches around its rim. | one | room |
| Just Business | Orc War Banner | A red war banner between two great tusks, a torch on each. | one | room |
| Won the Argument | Longship Prow | The carved dragon prow of a longship, a lantern in its jaws. | one | room, wall |
| Took a Wrong Turn | Fairy Mushrooms | A cluster of giant glowing mushrooms, tiny fairy lights around them. | one | room |
| One Hood Too Many | Hooded Figure | A hooded stone figure without a face, holding a violet flame. | one | room, wall |
| Some Assembly Required | Bone Candle Stand | A candle stand built of white bones, its candles burning green. | one | room, wall |
| Just Passing Through | Painted Tent | A small round tent of painted hides, lit from inside. | one | room |

### Great deeds: showpieces (48)

| Won by | Decoration | What it is | Copies | Where |
|---|---|---|---|---|
| the Whole Army | Golden Rider | A golden hero on a rearing horse. | one | room |
| By a Hair | Sword on a Hair | A shining sword hanging by a single hair under a golden arch. | one | room, wall |
| Thunderclap | Bottled Storm | A thunderstorm in a giant glass bottle. | one | room, wall |
| Frying Pan | Sword in the Roses | A sword standing in a rosebush that has grown all around it, in full bloom. | one | room, wall |
| Last Word | Glass Serpent Cup | A green glass snake coiled around a golden cup, glowing poison dripping from its fangs. | one | room, wall |
| One Good Arm | Silver Torch Arm | A silver armored arm, as tall as a person, holding up a torch. | one | room, wall |
| First Day | Golden Sunrise | A golden rising sun on a tall stand, its rays slowly turning. | one | room |
| the Brains | Marble Chess Table | A marble chess table whose pieces move by themselves. | one | room |
| Against the Odds | Emerald Clover | A huge four-leaf clover of emerald glass in a golden pot. | one | room, wall |
| Lucky Boot | Pot of Gold | A pot of gold with a small rainbow rising out of it. | one | room |
| Butterfingers | Golden-Seamed Vase | A broken blue vase mended with gold, light shining through its cracks. | one | room, wall |
| Never Good at It | Mountain Pine | A strong little pine growing out of bare rock. | one | room |
| Late Bloomer | Moonflower | A tall white moonflower that has just opened. | one | room, wall |
| the Genius | Rainbow Prism | A great glass prism that turns a ray of light into a rainbow. | one | room, wall |
| Twenty years of service | Golden Pendulum Clock | A tall carved clock with a golden sun and moon on its face, its pendulum always swinging. | one | room, wall |
| Nowhere to Run | Lonely Portal | A stone gate standing all alone, a whirl of blue light in it. | one | room |
| the Big Speech | Golden Organ | A small organ with golden pipes that plays by itself. | one | room |
| Had a Thought | Little Lighthouse | A little stone lighthouse, its light always turning. | one | room, wall |
| Wouldn’t Hurt a Fly | Marble Unicorn | A white marble unicorn with a shining horn. | one | room |
| Not the Face | Feathered Mask | A golden mask with a crown of feathers, on a black velvet stand. | one | room, wall |
| Forgot the Bag | Horn of Plenty | A great golden horn of plenty, fruit and flowers pouring out of it. | one | room |
| Started Badly | Giant Candle | One giant white candle as tall as a person, years of wax running down it. | one | room, wall |
| Same Leg Again | Winged Boots | A pair of golden boots with wings, hovering above a pedestal. | one | room, wall |
| Patchwork | Patchwork Balloon | A small patchwork balloon with a little fire under it. | one | room, wall |
| Jack of All Trades | Silver Juggler | A silver juggler keeping glowing colored balls in the air. | one | room, wall |
| the Hard Way | Snowy Mountain | A snowy mountain as tall as a person, clouds drifting around its peak. | one | room |
| the Show-Off | Candle Peacock | A golden peacock with candles all along its spread tail. | one | room |
| Never Sat Down | Rocking Chair | A carved rocking chair with soft furs, rocking by itself. | one | room |
| Nothing Left to Learn | Silver Owl | A silver owl with shining eyes, on a tall pile of old books. | one | room, wall |
| the Wrong Talent | Blue Rose | A glowing blue rose under a tall glass bell. | one | room, wall |
| All Theory | Glass Sword | A sword of clear glass, shining like ice, on a velvet stand. | one | room, wall |
| Raised Their Voice | Amber Tiger | A roaring tiger of amber, light burning inside it. | one | room |
| Just One More | Goblet Tower | A tower of silver goblets with red wine running down from cup to cup. | one | room, wall |
| Made for Them | Three-Gem Necklace | A dark velvet stand wearing a necklace of three great gems, red, blue and green. | one | room, wall |
| Too Much Talent | Golden Comet | A golden comet on a tall stand, a long tail of light behind it. | one | room, wall |
| Steady Hands | Balanced Stones | A tower of round stones balanced one on another, water trickling down. | one | room, wall |
| Even the Dog Likes Them | Songbird Tree | A blossoming branch full of small singing birds, in a painted pot. | one | room, wall |
| Only Looked at the Monster | Glass Swans | Two swans of pink glass, neck to neck, a flame between them. | one | room |
| Trusted the Science | Lightning Machine | A machine of brass and glass with lightning jumping between two copper balls. | one | room |
| Sang From the Heart | Silver Music Box | A giant silver music box, its lid open, tiny silver dancers turning on it. | one | room |
| Picked the Lock | Golden Key | A golden key as tall as a person, glowing jewels in its handle. | one | room, wall |
| Follow Me, I’m Honest | Brass Fox | A brass fox walking upright, a lantern in its paw. | one | room, wall |
| Took a Step Back | Floating Island | A tiny floating island with a waterfall running off its edge. | one | room |
| the Rental | Pile of Trunks | A tall pile of travel trunks with a lit lantern on top. | one | room, wall |
| Count to Ten | Red Fish Bowl | Slow red fish in a big glass bowl on a carved stone foot. | one | room, wall |
| Already Friends | Newsboard | A wooden newsboard with a little roof, papers pinned all over it, a lit lantern hanging at its side. | one | room, wall |
| For Rent | Golden Sedan Chair | A golden sedan chair with silk curtains, lamps at its corners. | one | room |
| Could Have Run | Stone Knight | A stone knight leaning on his sword, a small flame burning at his feet. | one | room, wall |

### Masters of a skill: the legends of their trade (21)

| Won by | Decoration | What it is | Copies | Where |
|---|---|---|---|---|
| Smithing | Flaming Greatsword | A legendary greatsword standing point down in a black iron anvil on a tree stump, its long golden-hilted blade wrapped in orange flames. | one | room (Smithy, Armory) |
| Cooking | Dragon Cauldron | A giant golden cauldron full of bubbling golden stew, held up high by three upright bronze dragons who breathe fire under it. | one | room (Kitchen, Mess Hall) |
| Lore | Star Globe | A globe of dark blue glass with golden stars shining inside it. | one | room (Library, Scriptorium) |
| Nature | Little World Tree | A small ancient tree with a mighty twisted trunk and a crown of shining golden leaves, bright green light in the cracks of its bark, its roots gripping a mossy boulder. | one | room (Garden, Farm) |
| Animal Handling | Phoenix | A majestic phoenix on a tall golden perch, its burning red and gold wings raised high, its long tail of flames hanging down. | one | room (Zoo, Pasture) |
| Mining | Heart of the Mountain | A giant ruby as tall as a man, glowing deep red from inside, still half in its dark rock, molten gold shining in the cracks. | one | room (Mine, Museum) |
| Crafting | Flying Ship | A carved wooden flying ship with a dragon figurehead and tall full white sails, small lit lanterns along its deck, floating just above a tall golden stand. | one | room (Workshop, Port) |
| Tailoring | Cloak of Northern Lights | A royal cloak woven from the northern lights, flowing green, turquoise and violet light with a silver collar, spread on a tall golden stand. | one | room (Tailor) |
| Alchemy | Philosopher’s Stone | A glowing red stone floating in a big glass bulb at the heart of a tall tower of curling gold pipes and small bulbs of bubbling colored liquid. | one | room (Alchemy Lab, Bathhouse) |
| Doctor | Fountain of Life | A tall white marble fountain with silver leaves, glowing emerald green water running down from bowl to bowl, white lilies round its foot. | one | room (Infirmary, Apothecary) |
| Magic | Archmage’s Staff | An archmage’s tall silver staff floating upright over a round stone foot carved with glowing runes, a big violet crystal at its top, violet lightning wound round it. | one | room, wall (Mage Tower) |
| Spirit | Fox Spirit | A graceful white fox spirit sitting upright on a tall stone altar, its nine long tails of bright blue fire fanned out behind it. | one | room (Shrine) |
| Artistry | Harp of Light | A tall golden harp carved like a winged swan, its strings made of light in all the colors of the rainbow. | one | room (Atelier, Common Room) |
| Leadership | Emperor’s Crown | A splendid golden crown with rubies, shining, floating just above the head of a proud white marble lion that sits on a tall dark blue plinth. | one | room, wall (Guild Hall, Inn) |
| Negotiation | Scales of the Star | Tall ornate golden scales on a dark marble foot, a blazing white fallen star in the left pan, a heap of gold coins in the right pan, both hanging even. | one | room (Embassy, Tavern) |
| Roguery | Greatest Diamond | An enormous sparkling pale blue diamond held up high by two clawed hands of black shadow that rise from a black velvet pillar. | one | room (Salon, Brewery) |
| Athletics | Sun Bearer | A bronze statue of a mighty muscular bearded titan in a loincloth, standing on a stone plinth, carrying a blazing golden sun on his shoulders. | one | room (Work Yard, Dormitory) |
| Melee | Giant’s Axe | A giant’s huge double-bladed battle axe, head down, buried in a cracked grey rock, red burning runes glowing on its black steel blades. | one | room (Colosseum, Training Ground) |
| Ranged | Bow of Light | A great silver longbow standing upright on a carved white stand, drawn, an arrow of pure white and gold light on its shining string. | one | room (Tournament Grounds, Watchtower) |
| Survival | Antlers of the Forest Spirit | The enormous branching silver antlers of a forest spirit, glowing softly like the moon, white flowers and ivy growing on them, rising from a mossy carved tree trunk. | one | room (Hunter's Lodge, Laundry) |
| Intimidation | Demon Lord’s Skull | A huge horned demon skull chained to the top of a black iron post, bright red fire burning in its eyes and open jaws. | one | room (Torture Chamber, Broker's Hall, Training Pit) |
