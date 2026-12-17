# Places: the one place list for every picture

Every picture with a place in it deals its place from this list: unit splashes (mercs, thralls, enemies) and event pictures alike (D-1103 points 1693, 1703). The designer: "the places for events and splashes i think should use the same pool, and its not limited to that pool? we want VARIETY" and "first create list of places... starting point: each of the combat locations, plus each building, plus some like 'outside fort', etc. base them on the text concepts."

**960 places**: the fort 323, around the fort and the wild near it 164, town and road 58, the world 9, battle locations 360, battle land, by location type 46. The machine list is [places.json](places.json); this page is built from it.

## How a picture uses it

- **A script deals the place**, apart from the job or role (pt 1649): a gladiator can fight in a jungle or rest in a cell. Each place is its own family for the variety checker ([art.md section 4](art.md#4-variety-rules-for-every-art-set)); a set caps repeats.
- **Inspiration, never a limit** (pt 1693): a writer may set a picture somewhere new when the story needs it; a good new place is added here.
- **The look line is the place's words in the prompt's scene**, with its own materials and objects (art.md section 5). The writer adds the hour, the weather and the light; a battle location's weather comes from its location type (the `weather` field). The writing style matters little: a written look line and its raw concept drew about the same (E-0561 round 2, pt 1709). What matters is that the words can be shown: no lettering (signs, sigils), nothing a picture cannot show ("set above the street"), and an hour and weather that leave the place's objects visible.
- **Spots**: a battle location's rooms (and its lair, the boss's room) are spots inside it. A spot gives a second picture at the same place a different corner, never a new family.
- **Battle locations carry their holders' signs** (banners, totems, cages). A picture there shows the place, not the holders, unless its story puts them in.
- **The fort's places are its buildings and rooms.** An event uses a building only when its trigger names it (D-1103 point 1688). A splash may use any.

## Where each group comes from

| Group | Source | Written by |
|---|---|---|
| Battle locations (360) | each combat location's text concept: name, line, signs, lair, land, rooms (E-0398 `curios/input.json`, [location-concepts](location-concepts/), `v5/src/engine/data/locations.json`) | an Opus writer, one look line each (E-0561) |
| The fort's buildings and rooms, the fort, around it, the wild near it, town and road, battle land by type | E-0553 `places.jsonl` (from the 50 buildings' concepts and the location types) | Opus writers (E-0553) |
| Faction homes (9) | `v5/src/engine/data/worldmap.json` landmarks | as written there |
| Old splash venues | `v6/tools/merc-looks/location-pool.mjs`, those not already here | as written there |

## Growing and changing it

Edit a source, never this page or `places.json`, then rebuild: `python3 build.py build` in E-0561 (art.md section 11). A new combat location or building gets its place on the rebuild: `python3 build.py write` writes look lines for any location without one. Small groups are grown first (the faction homes, town and road).


## The fort: its buildings and rooms


### Alchemy Lab (6)

- **The copper still cellar** (metal): Cellar packed with copper stills shaped like onions, looping coils across the ceiling, a glowing fire trench, green flasks under every spout, a brass pressure dial.
- **The tank laboratory** (glass): Round room of tall glass tanks holding red, violet and lime liquids, spiral tubes overhead, a black table covered in chalk circles, a crocodile skeleton.
- **The bomb bunker** (sand): Sunken square of stacked sandbags, round clay bombs half buried in raked sand beds, a drum of fuse cord, a cratered test wall, a lead door.
- **The star observatory** (metal): Rooftop dome of dark blue enamelled copper, an enormous brass ring model of the planets, silver constellations inlaid overhead, a sighting tube on a cradle, a slit of night sky.
- **The homunculus crypt** (crystal): Hushed crypt of upright rose crystal pods, small curled shapes inside, silver roots feeding each base, a heartbeat drum, wax-sealed jars, pink light pooling across black flagstones.
- **The salt circle** (salt): Bare black-walled hall with a huge summoning wheel drawn in white salt, seven fat candles, a scorched centre, a silver rake, claw marks stopping exactly at the edge.

### Apothecary (6)

- **The drawer shop** (wood): Shop wall of three hundred small walnut drawers with white labels, a rolling ladder, a long counter with brass scales, a mortar, a tall jar of leeches.
- **The herb loft** (plants): Triangular loft hung so thick with drying herbs that the roof disappears, lavender bundles, orange poppy heads, flat seed trays, one low path between.
- **The leech pond** (water): Small round pond covered in bright duckweed, a crooked plank jetty, dozens of glass jars hanging on strings, tall white foxgloves, a stone frog spout.
- **The poison garden** (plants): Locked round garden behind a fence of iron snakes, purple monkshood, drooping white trumpet flowers, glossy black berries, skull-shaped plant labels, long gloves on a hook, dead moths.
- **The viper room** (glass): Hexagonal room of stacked glass cases lit from behind, coiled emerald and coral snakes, venom dripping into tiny silver cups, forked sticks, shed skins hung like ribbons.
- **The honey crypt** (brick): Amber-lit crypt of arched brick niches filled with giant sealed honey jars, dim shapes suspended within, wild combs dripping from the vault, beeswax blocks, a long-handled golden ladle.

### Armory (6)

- **The hall of armour** (metal): Long hall with two facing ranks of empty silver armours on stands, crossed halberds, pale blue pennants, a model horse in full plate.
- **The sword rotunda** (plaster): Round white room with swords, axes and maces fixed on the walls in sunburst patterns, a star of daggers on the domed ceiling, a red rug.
- **The siege engine shed** (wood): Broad shed filled by a catapult and a giant crossbow on wheels, pyramids of stone balls, coils of thick hair rope, spare beams.
- **The great forge** (metal): Cavernous smithy with five anvils in a line, a water-driven hammer shaped like a ram's head, white-hot blades in a trough, leather bellows tall as doors, showers of sparks.
- **The cursed blades well** (rock): Deep shaft of raw black rock with hundreds of rusted swords driven into its sides, a spiral ledge, warding chains, one greatsword glowing dull red at the very bottom.
- **The saddle and shield loft** (leather): Long sloping loft of tan hides, war saddles on humped racks, round leather shields painted with yellow eyes, hanging bridles, pots of beeswax, a half-stitched horse mask with horns.

### Arsenal (6)

- **The pack room** (cloth): Small room with walls of stuffed canvas packs on numbered hooks, coils of white rope, rolled green tents, bandage rolls in a basket, whetstones.
- **The potion racks** (glass): Narrow corridor of glowing bottles in honeycomb racks, red on one side and blue on the other, sliding mesh doors, a padded handcart.
- **The monster kit alcove** (plaster): Chapel-blue vaulted alcove hung with garlic ropes, silver nets, crossed stakes and mirror shields, a shelf of holy water flasks, a horned skull.
- **The fire powder vault** (sand): Thick-walled round vault floored in deep yellow sand, small black kegs painted with red flames, felt slippers by the door, copper scoops, a lantern sealed behind a thick window.
- **The arrow loft** (wood): Steep triangular loft with tens of thousands of arrows racked point-out like bristles, fletchings sorted in scarlet, white and green bands, glue pots, feather bins, a swinging bowstave rack.
- **The venom cellar** (tile): Cold cellar of acid-green tiles, coiled snakes in deep glazed pits, fangs hooked over milking cups, rows of tiny black vials, long iron tongs, an antidote cupboard with a white hand.

### Atelier (6)

- **The pigment room** (plaster): Small white room splashed with spilled paint, sacks of powdered ultramarine, crimson and yellow, grinding slabs, coloured footprints across the floor, dripping brushes.
- **The marble giants' yard** (marble): Walled yard of half-carved white marble giants, one hand taller than a door, scaffold ladders, drifts of stone dust, chisels in a bucket, a hoist.
- **The pottery** (earth): Round mud-walled workshop, kick wheels, curved shelves of wet grey pots, a small domed kiln, strings of blue-glazed test tiles, buckets of slip.
- **The glassblowers' pit** (glass): Sunken workshop around a beehive furnace with three white-hot mouths, long blowpipes, racks of twisted orange and teal vases, a glass serpent half finished, glittering shards underfoot.
- **The tapestry loom hall** (cloth): High hall with one loom as wide as the room, a half-woven battle of red knights and black wolves, hundreds of hanging wool bobbins, baskets of yarn, a tall mirror.
- **The bronze casting pit** (metal): Deep sooty pit holding a giant clay horse mould bound in iron hoops, a tipping crucible of molten bronze, glowing runnels, a finished bronze horse head lying on its side.

### Bathhouse (6)

- **The steam room** (tile): Small domed chamber in turquoise tile, stepped benches round the wall, a brass brazier heaped with black stones, star-shaped holes pierced through the dome.
- **The great pool** (marble): Vast white marble hall around a long emerald pool, a double row of columns, gilded lion-head spouts, sea monsters painted across the ceiling.
- **The furnace crawlway** (brick): Cramped space between rows of short red brick pillars, an orange furnace mouth at the far end, fat lead water pipes overhead, ash buckets and a coal rake.
- **The snow plunge** (snow): High terrace buried in deep snow, one round steaming black pool at its centre, birch switches in a bucket, bearskin robes on iron hooks, icicles fringing the parapet.
- **The mud baths** (earth): Low cavern of bubbling grey mud pits edged with ochre clay, thick ropes hanging over each pit, wooden scrapers, dried footprints, sulphur-yellow crust creeping up the walls.
- **The salt sweat room** (salt): Egg-shaped chamber built of glowing orange salt bricks, candles burning behind the walls, curved loungers of white salt, a floor of loose pink grains, a hanging hourglass.

### Brewery (6)

- **The mash house** (wood): Two-storey room around three giant staved vats of golden froth, narrow catwalks, bulging green hop sacks, wide mash paddles, a dripping overhead trough.
- **The cellar vaults** (stone): Endless cellar of squat cream arches, barrels in triple stacks with chalk marks, cobwebbed green bottles in alcoves, a locked gilt gate.
- **The grape treading court** (tile): Sloped court of terracotta tiles stained purple, wide shallow treading vats, baskets of dark grapes, a giant screw press, juice channels running to a spout.
- **The hop tower** (plants): Open-topped tower of climbing green hop vines on tall strings, pale cones hanging in curtains, stilts leaning at the base, wicker picking baskets, a narrow slot of sky above.
- **The copper still** (metal): Tall room filled by one onion-shaped copper still, swan-neck pipe looping round the walls, a roaring firebox with a dragon-face door, small spirit cups, blue flame in a dish.
- **The yeast caves** (rock): Bubbling limestone cave with open stone basins of creamy foam, pale fungus shelves climbing the walls, dripping stalactites, muslin covers on hoops, a chalk skull warning of bad air.

### Broker's Hall (14)

- **The carpet room** (cloth): Tiny windowless room behind a beaded curtain, walls and floor hung with rust-red carpets, one round brass table, two low chairs, a caged green parrot.
- **The letter wall** (paper): Tall corridor of pigeonholes stuffed with rolled letters, ribbons in five colours, a rolling ladder, brass message tubes, drifts of torn paper along the floor.
- **The carriage court** (stone): Curved court paved in pale fan-shaped cobbles, a blue-glazed porch roof, three black lacquered coaches, a row of painted crests, a stone mounting block.
- **The coin vault** (metal): Round steel-plated vault behind a door thick as a wall, gold coins drifted like sand dunes, caged shelves of ingots, a balance taller than a horse, one green lantern.
- **The raven tower** (stone): Hollow tower of white-streaked basalt ringed with hundreds of nesting holes, black feathers drifting down, tiny message capsules on a rack, a spiral ledge, a bowl of raw meat.
- **The contract chapel** (glass): Narrow chapel with walls of red and amber stained glass showing handshakes and daggers, an altar desk with a giant quill, a basin of sealing wax, one kneeling bench.
- **The chalk yard** (stone): Sunken court of pale limestone, white chalk lines and numbered circles on the ground, iron rings set at every circle, a tall stepped platform for the drill merc, high walls without a window.
- **The hall of lanterns** (metal): Long black room with one bright hooded lantern over each of twelve floor plates, chains running from plate to plate through brass pulleys, the rest lost in the dark.
- **The bell stair** (brick): Steep red brick stair climbing four floors round an open shaft, a small bronze bell at every landing, iron handrails worn bright by cuffs, buckets hung on a hoist.
- **The wind terrace** (rock): Bare shelf of dark rock on the outer wall, a thick post at each corner, a chain strung round the edge, banners cracking, a long drop to the river.
- **The kneeling floor** (tile): Round room of black and ochre tiles laid in rings, a raised oak chair at the centre, shuttered slits throwing bars of sun over the floor, coiled leads on pegs.
- **The yoke shed** (wood): Tall tarred barn hung with carved wooden yokes, weighted collars and harness chains sorted by size, a treadmill wheel big enough for three, sand on the floor.
- **The glass gallery** (glass): Narrow upper walk with slanted panes looking down into a row of roofless training rooms, velvet stools for clients, a brass speaking horn at each pane.
- **The salt court** (sand): Dazzling courtyard floored with raked white salt, a single black post in the middle, footprints showing every step, canvas awnings, water jars out of reach on a shelf.

### Captive Market (6)

- **The auction yard** (brick): Sunken octagon of yellow brick, a raised round block at the centre, stepped benches on all sides, a bronze bell on a post, red numbered paddles.
- **The exchange rotunda** (marble): Round hall of black marble veined with gold, a wide turntable platform, curtained viewing boxes, a giant ledger on an eagle stand, a chalk price wall.
- **The cage wagon park** (metal): Gravel yard crowded with empty iron cage wagons in green and black paint, yellow spoked wheels, coils of rope, a flat weighing plate, feed buckets.
- **The branding tent** (leather): Round tent of patched tan hides, smoke hole open above a fire drum, branding irons fanned out like a peacock tail, a padded post, scorched leather samples pinned in rows.
- **The river dock** (water): Dark canal basin beneath a spiked water gate, three flat black barges with empty shackle rails, orange lanterns on tall prows, mooring rings held by stone hands, drifting mist.
- **The silk pavilion** (cloth): Vast peacock-blue silk pavilion on gilded poles, a raised white runway, velvet thrones under tasselled canopies, incense bowls, a golden chain coiled on a display cushion.

### Captive Yard (6)

- **The hut lane** (plaster): Crooked lane of tiny whitewashed huts with bright blue doors, clay pots on window ledges, a shared washtub, a bell on a red striped pole.
- **The smock store** (cloth): Square store with cubbyhole walls stuffed with folded brown smocks and grey blankets, numbered wool caps on pegs, a counter piled with straw cushions.
- **The cabbage plot** (plants): Cramped triangular plot between tall grey walls, fat blue cabbages in rows, bean poles tied like tents, a sack scarecrow, a green water butt.
- **The well court** (tile): Small sunken court in chipped orange and white tiles, a deep well under an iron cage lid, rows of yoke poles, dented pails, one fig tree growing through the floor.
- **The earth burrows** (earth): Grassy mound riddled with round burrow doors, smoke curling from clay pipes in the turf, woven door mats, a ring ditch full of spikes, strings of rag charms.
- **The shrine wall** (rock): Leaning cliff face carved with hundreds of palm-sized niches, each holding a stub candle or pebble doll, wax running down like white roots, faded ribbons, a chained offering box.

### Colosseum (6)

- **The arena sand** (sand): Vast oval of raked white sand, arcaded tiers of empty seats rising on all sides, a bronze gate, long red awnings on masts.
- **The lifts under the arena** (brick): Maze of narrow brown brick passages, huge winches, rope lifts, trapdoors in the ceiling trickling sand, animal ramps, big painted arch numbers.
- **The emperor's box** (marble): High balcony of purple marble, a gold throne beneath a shell canopy, lion armrests, a fruit bowl, a steep drop to distant seats.
- **The flooded arena** (water): Arena drowned for a sea battle, two painted galleys locked prow to prow, burning pitch on the water, a fake island with a volcano, dark fins circling, sluice gates pouring.
- **The gate of the dead** (bone): Low passage beneath an arch of giant tusks, stretchers leaning along stained walls, a heap of broken helmets, hooks trailing chains, a ferryman's mask, one shaft of dusty daylight.
- **The gladiators' baths** (plaster): Barrel-vaulted bath painted with red fighters on cracked ochre plaster, a long sunken plunge pool tinged pink, oil flasks, curved bronze scrapers, stone massage slabs, scratched victory tallies.

### Common Room (6)

- **The playhouse backstage** (cloth): Backstage space of painted canvas scenery in stacked layers, a rippled blue cloth sea, a gilded moon on ropes, a crimson curtain, a rack of animal heads.
- **The pipe den** (paper): Low lounge with walls of midnight blue paper printed with gold poppies, nests of floor cushions, tall glass water pipes, round red paper lanterns.
- **The skittle alley** (brick): Long narrow cellar of whitewashed brick, one polished lane down the middle, nine fat white skittles, chalk scores on black slate, balls in an iron cradle.
- **The trophy stair** (marble): Sweeping double staircase in blood-red marble, captured crowns on every post, a shattered giant's helmet at the landing, torn enemy flags overhead, tall candle stands shaped like spears.
- **The war map floor** (sand): Sunken square floor filled with coloured sand shaped into mountains and coasts, tiny lead armies, long brass rakes, a viewing balcony all round, one lantern hung as the sun.
- **The winter garden** (glass): Domed glass hall thick with snow outside and warm within, orange trees in blue pots, white wicker couches, a birdcage tall as a tower, a small round fire pit.

### Contracts Office (6)

- **The notice passage** (paper): Open passage with both walls layered in hundreds of pinned notices, red wax seals, torn corners, a hand-shaped signpost, an ink stand.
- **The clerks' grilles** (metal): Office of tall desks behind curling brass grilles, green glass lamps on chains, a ticket wheel, stacked coin scales, a row of little windows.
- **The bureau lobby** (marble): Tall lobby with smooth grey marble pillars, a giant wall clock, trade roads inlaid in the floor, a stone lion whose mouth takes letters.
- **The bounty wall** (stone): Grim courtyard wall of dark stone set with iron hooks holding monster heads, a tusked troll, a one-eyed serpent, a blood gutter, a payment hatch, chalked prices under each.
- **The blood seal chamber** (marble): Small circular chamber of red-veined black marble, a waist-high stone hand holding a silver needle, one endless contract unrolling from the ceiling, crimson wax pooling in floor grooves.
- **The dead files** (earth): Burrow-like clay tunnels with contract scrolls pushed into grave-shaped slots, dented name tags nailed below, a wheeled bier piled with folders, pale roots gripping papers, a single grave lantern.

### Discipline Yard (6)

- **The stone-breaking yard** (rock): Blinding white yard heaped with broken limestone, sledgehammers in a rack, tip carts on a short rail, one uncut boulder taller than a house.
- **The treadwheel** (wood): Walking wheel three storeys high, spoked dark oak, set in a narrow stone slot, worn steps round its inner rim, a brass counting dial, greasy ropes.
- **The hanging cages** (metal): Row of empty iron birdcages big as wardrobes, hung from a curved black crane over a deep dry basin floored with red gravel.
- **The snow posts** (snow): Wide empty square of untouched snow with nine black posts in a line, frozen manacles hanging from each, one trodden circular track, a brazier burning far out of reach.
- **The judgement steps** (marble): Steep pyramid of grey-veined marble steps leading to an empty black throne, stone hounds on either side, a blindfolded statue with a whip, two roaring fire bowls.
- **The sand hourglass** (sand): Circular court beneath a house-sized hourglass in a bronze frame, red sand pouring into a spreading cone, shovels standing in a ring, yoked buckets, shadow lines cut in the paving.

### Dormitory (6)

- **The hammock loft** (cloth): Long attic under a steep thatched ceiling, striped canvas hammocks slung in two layers, boots hanging from hooks, a knotted rope ladder through the floor hatch.
- **The barracks vault** (stone): Low grey barrel vault like a tunnel, iron cots in two straight rows, red blankets folded square, a numbered locker niche cut above every bed.
- **The turret bedroom** (plaster): Small round turret room in pale blue plaster, a curved bed built into the wall, a copper hip bath, a brass key rack, a white bearskin rug.
- **The ice bunks** (ice): Long cave cut into blue glacier ice, sleeping shelves carved in the walls and heaped with black wolf furs, whale-oil lamps in frosted hollows, a sledge standing by the entrance.
- **The saddle tents** (leather): Rooftop camp of seven pointed tents in oxblood leather, saddles used as pillows, tall horsetail standards, a fire bowl on three legs, stitched hides laid over the flagstones.
- **The rib bunkhouse** (bone): Sleeping hall inside a dragon's ribcage, huge ivory ribs arching overhead, green wool bedrolls slung between them, candles along the spine, the horned skull forming the doorway.

### Embassy (6)

- **The flag hall** (cloth): Long narrow hall with sixty bright flags hung in two tilted rows, a mirror-black floor, gilt chairs along the walls, a double door with two gold seals.
- **The crane screen room** (paper): Low square room of sliding paper screens painted with white cranes, straw mats, a sunken hearth with an iron kettle, one branch in a vase.
- **The star tile court** (tile): Courtyard covered in blue and yellow star-pattern tiles, horseshoe arches with carved lace edges, a slim water channel, four potted orange trees.
- **The ice envoy's hall** (ice): Long hall of carved clear ice blocks, a frozen table set with silver, white bearskins on ice benches, pale blue lamps inside the walls, narwhal tusks framing a tall throne.
- **The nomad's yurt** (cloth): Round white felt tent on a red lattice frame, orange painted roof spokes, a central stove of dung fire, layered patterned rugs, a horse-head fiddle, an eagle perch with hood.
- **The hostage suite** (marble): Beautiful rose marble bedchamber with a swan-shaped bed, sugared fruits on gold plates, fine gilded bars across every window, a long ankle chain of silver, a spyhole in a painted eye.

### Farm (6)

- **The hay barn** (plants): Cavernous barn filled with golden hay up to the rafters, a pulley and hook, a red cart tipped on its shafts, swallow nests, a smooth slide worn in the stack.
- **The flax field** (plants): Broad field of sky-blue flax flowers in straight strips, a tall scarecrow in dented armour, a stone roller, a line of striped beehives on posts.
- **The mandrake house** (glass): Long low glasshouse with dripping panes, black pots on slatted shelves, leafy mandrakes showing pale forked roots, purple soil, a bowl of wax earplugs.
- **The mushroom caves** (earth): Damp earthen cave terraced with black compost, glowing blue mushrooms tall as chairs, red-capped clusters on rotten logs, curved harvest knives, shallow baskets, threads hanging like lace.
- **The terrace paddies** (water): Hillside staircase of flooded mirror-bright terraces edged with low mud banks, vivid green shoots, a bamboo water pipe, white herons, broad straw hats hanging on a pole.
- **The bone mill** (bone): Round mill where a millstone crushes bones into white meal, dusty ivory heaps, a donkey harness on a beam, sacks stamped with black skulls, a huge ribbed hopper.

### Garden (5)

- **The rose walk** (plants): Straight gravel path beneath nine hoops of pink climbing roses, clipped box edges, tall white urns, a bronze sundial at the far end.
- **The lily court** (water): Wide square lily pond crossed by flat round stepping stones, jets rising from stone shells, orange carp, tall reeds, a tiny red pavilion.
- **The hanging terraces** (plants): Brick terraces stacked six levels high, ferns and trailing purple flowers pouring over every edge, thin ribbons of falling water, spiral stairs, palms in pots.
- **The poison beds** (plants): Circular walled garden behind a spiked black gate, beds of purple monkshood and white trumpet flowers, skull-shaped plant markers, glass bells over red toadstools, a dead fountain of crows.
- **The yew maze** (plants): Dark maze of yew hedges twice a man's height, clipped tops shaped as chess pieces, pale sand paths, lost gloves on twigs, a lantern-topped stone tower at the centre.

### Guild Hall (6)

- **The painted ceiling hall** (plaster): Broad hall beneath a ceiling painted with ships, clouds and gods, gilt mouldings, a horseshoe table with green cloth, twenty high-backed chairs.
- **The speaking stone** (rock): One tall pitted standing stone in the middle of a round grassy bowl, stepped turf seats, a hand-worn hollow, copper trade tokens pressed into the cracks.
- **The banner stair** (marble): Wide double staircase of dark green marble, a red carpet held by brass rods, hanging trade banners with hammers, fish and shears, a bronze ship lantern.
- **The oath furnace** (brick): Octagonal red brick chamber around a floor-level furnace mouth, rows of branding irons shaped as guild marks, scorched handprints on the walls, a stone kneeling block, a black smoke hood.
- **The masters' tombs** (stone): Long undercroft of carved stone guildmasters lying on tombs, each holding a real tool, rusted shears, hammers and scales, blue votive lamps, one tomb open and empty.
- **The weighing house** (metal): Lofty square hall dominated by colossal iron scales hung from the rafters, pans broad enough for oxen, graded lead weights shaped like sitting bears, a brass measuring line in the floor.

### Hunter's Lodge (6)

- **The antler hall** (bone): Eight-sided hall covered in antlers from floor to roof, an antler chandelier, a stuffed brown bear standing upright, crossed spears above a fieldstone hearth.
- **The treetop blind** (plants): Tiny lookout nest high in a pine crown, green needles on every side, a swaying rope bridge to the next trunk, a feathered lure, a crossbow rest.
- **The hound kennels** (brick): Half-circle of low plum-coloured brick kennels with arched doors, spotted hounds, a name tile over each arch, a long trough, a heap of knucklebones.
- **The tanning racks** (leather): Windy ridge of stretched hides laced in square frames, striped, spotted and scaled, half-moon scrapers, stinking bark pits, one enormous wyvern wing pegged out against the sky.
- **The trap cellar** (metal): Cellar walls crowded with toothed iron traps, from rat-sized up to one jaw wide as a cart, coils of snare wire, bait jars, a grease pot, warning bells.
- **The ice fishing hole** (ice): Frozen grey lake with a great sawn hole, a sealskin windbreak, a giant pike hanging from a tripod, bone hooks, a lantern on a pole, dark shadows under the ice.

### Infirmary (6)

- **The long ward** (plaster): Long whitewashed ward with tall arched windows, twelve white beds with blue blankets, a small brass bell above each headboard, folding linen screens, a mint green floor.
- **The operating theatre** (tile): Steep round room with three tiers of standing rails, cream tiled walls, a steel table on a turning base, bone saws in a glass cabinet, one huge lamp.
- **The false-limb store** (wood): Narrow store with carved beech arms and legs hanging in rows from the ceiling, leather harness straps, trays of brass hinges, a jointed hand on a stand.
- **The plague tents** (leather): Walled yard of waxed black leather tents joined by tunnels, beaked masks on a post, smoking herb pots, a ring of white lime powder, yellow warning flags.
- **The bone library** (bone): Tall octagonal room shelved with labelled bones, full skeletons of man, ogre and horse on stands, a spine-shaped spiral stair, magnifying lenses, a skull drawn in quarters.
- **The ice mortuary** (ice): Silent crypt of milky ice slabs under a low frosted vault, shrouded shapes tied with black ribbon, pairs of coins in dishes, pale blue candles, a narrow sledge ramp.

### Inn (6)

- **The coach yard** (plaster): Square yard with three floors of red balconies on white plastered walls, a yellow coach, piled travelling trunks, a big swinging swan sign.
- **The cupboard beds** (wood): Room walled with stacked cupboard beds painted sky blue, sliding doors with heart-shaped holes, short ladders, patchwork quilts, a wash jug by each.
- **The boulder hearth** (rock): Round hall built about one colossal boulder fireplace, kettles on swinging arms, sheepskins, seats tucked inside the chimney, a ring of riding boots.
- **The sunken taproom** (brick): Cosy brick cellar with a long curved bar of stacked kegs, hundreds of pewter mugs hanging overhead, a knife-scarred dartboard, a stuffed wolf wearing a hat, a trapdoor beneath a rug.
- **The locked guest room** (plaster): Single crooked bedroom with peeling mustard plaster, a four-poster bed nailed to the ceiling, claw marks around the door, salt across the sill, a rocking chair facing the corner.
- **The treehouse rooms** (wood): Giant gnarled oak holding seven round shingled huts among its branches, sagging rope bridges, lit yellow portholes, a basket lift on a pulley, mossy roots forming a doorway below.

### Kitchen (6)

- **The banquet kitchen** (metal): Huge kitchen with a wall of glowing ovens, six turning spits, copper pans hung in size order from wall to wall, a flour-white pastry table, piled pheasants.
- **The ice cellar** (snow): Egg-shaped underground chamber packed with snow and sawn blue ice blocks, hanging sides of beef, frosted fish crates, a ladder curling down the wall.
- **The smokehouse chimney** (brick): Tall square chimney room of greasy black brick, hams and eels hung on rods tier above tier, oak chips glowing in a floor trench.
- **The salt pantry** (salt): Low room carved from pink salt blocks, white crusted fish stacked like roof slates, whole hams half buried in salt bins, a block-shaped salt lantern glowing orange, wooden scoops on hooks.
- **The bone broth pit** (bone): Sunken round pit lined with stacked ox bones, one black cauldron wide as a cart hanging over red coals, a ladle on a pulley, giant ribs arching overhead, thick yellow steam.
- **The herb roof** (plants): Flat roof striped with silver sage, purple basil and orange marigolds in lead troughs, six straw beehives, smoking chimney pots shaped like heads, bundles of drying chillies on wires.

### Laundry (5)

- **The washing lines** (cloth): Flagged yard crossed by ten washing lines, white sheets and red shirts hanging in layers like walls, wicker baskets, a tall peg pole, a stone drain.
- **The wash arcade** (stone): Open arcade of pale limestone, sloping scrubbing slabs round a long basin of milky blue water, flat paddles, soap cakes in shell dishes, a carved fish spout.
- **The boot and hat room** (plaster): Bright yellow plastered fitting room, wall pegs holding a hundred different hats, rows of brown boots on shoe lasts, a tall three-panel mirror, a footstool.
- **The bloodwash sluice** (water): Foaming stepped waterfall channel running pink, stained surcoats pinned under its flow by iron grilles, long hooked poles, heaps of torn banners, a red-streaked wheel turning below.
- **The flatiron room** (metal): Hot low room around a pyramid-shaped iron stove studded with dozens of flatirons, padded white tables, a giant screw press, starch bowls, stiff pleated collars stacked like plates.

### Library (6)

- **The stove room** (tile): Small six-sided reading room around a tall stove of moss-green relief tiles, two leather armchairs, a brass globe, a window seat with coloured panes.
- **The book canyon** (paper): Canyon of bookshelves five storeys high, thin iron bridges crossing the gap, sliding ladders, chained red folios, a floor inlaid with compass stars.
- **The sealed stacks** (stone): Low crypt of black slate cells, each holding one book wrapped in chain on a pedestal, glowing blue glyphs cut in the floor, a lead reading desk.
- **The flooded archive** (water): Half-sunk reading hall with still black water between arched bookcases, a flat punt piled with folios, lanterns on mooring posts, swollen books drifting, a green tide line.
- **The clay tablet hall** (earth): Stepped mud-brick hall with thousands of small baked tablets in square niches, two bearded winged bulls guarding the door, reed baskets, a bitumen-black ramp, flat bowls of burning oil.
- **The whispering dome** (plaster): Wide pale blue dome moulded with hundreds of white plaster ears and open mouths, a circular gallery, one ring-shaped desk below, listening horns on stands, silver candle branches.

### Mage Tower (6)

- **The ley well** (crystal): Circular chamber round a well of tall blue crystal prongs, a column of pale light, floating rune stones in a ring, silver chains, an etched black floor.
- **The scroll spire** (paper): Hollow tower with a spiral ramp, scrolls packed into wall holes all the way up, a round platform hanging on ropes, loose pages in mid-air, purple ladders.
- **The lightning roof** (metal): Round tower top beneath a crown of tall copper spikes, a cage of coiled wire, glass jars with trapped blue sparks, a scorched star burned on the floor.
- **The frozen summoning ring** (ice): Domed chamber sheathed in pale green ice, a huge clawed shadow frozen inside the far wall, a ring of black iron candlesticks, cracked frost circles, icicles pointing inward.
- **The star dome** (glass): Dome of dark violet glass pricked with gold constellations, a giant brass model of circling planets, a tilted observing couch, star charts on the curved floor, one cracked red moon.
- **The homunculus nursery** (leather): Round room hung with stitched brown leather sacs swelling like cocoons, faint amber glow inside each, bone hooks, copper feeding funnels, tiny cradles, a floor drain shaped like a mouth.

### Market (6)

- **The bazaar lane** (cloth): Narrow lane beneath overlapping orange and magenta awnings, cones of bright spice, stacked brass pots, strings of slippers, rugs hanging to the ground.
- **The glass arcade** (glass): Shopping arcade with a long curved glass roof, white shopfronts with gold lettering, window displays of clocks, gloves and tiered cakes.
- **The fish counters** (tile): Bright white tiled hall, slabs of crushed ice, silver fish, red crabs, a hanging octopus, chalk price slates, gutters of running water.
- **The night market steps** (stone): Steep crooked stone stairway lined with tiny stalls, hundreds of round red paper lanterns overhead, caged crickets, skewers over coals, jars of eyes, a cat-headed arch at the top.
- **The beast auction ring** (earth): Round trampled ring of ochre dirt, wedge-shaped pens fanning outward, a shaggy horned ox with painted numbers, an auction bell on a tall tripod, feed troughs, coloured paddles on pegs.
- **The flower barges** (plants): Green canal jammed with flat barges heaped with tulips, sunflowers and lilies, each boat one colour, a humped white bridge, watering cans, petals covering the water, striped mooring poles.

### Mess Hall (5)

- **The plate scullery** (tile): Narrow washing-up room in dark green glazed tile, three deep copper sinks, racks of white plates up to the ceiling, a dumbwaiter hatch, a gutter in the floor.
- **The supper arbour** (plants): Open-air dining court roofed by thick grape vines, long tables with red chequered cloths, hanging yellow gourds, a white clay bread oven shaped like a beehive.
- **The ice larder** (ice): Round domed pit lined with clear ice blocks, whole frozen boars hanging in a circle, silver fish stacked like firewood, long iron tongs, a lantern glowing behind the ice.
- **The spit kitchen** (metal): Wall of black iron spits turning before a fire trench, chains and toothed wheels climbing to the chimney, dripping geese, copper basting pans, a rack of huge carving forks.
- **The eel grotto** (water): Vaulted dining cellar flooded ankle deep, stepping stones leading to round stone tables, black eels circling in lit channels, long-handled nets, oyster shells piled in the corners.

### Mine (6)

- **The open quarry** (stone): Sheer pink granite hillside sawn flat like cut cheese, squared blocks on rollers, a swing crane, dangling rope seats, long lines of iron wedges.
- **The gem gallery** (crystal): Low crooked tunnel where violet crystals jut from every side, a narrow cart rail, brass lamps on hooks, glittering purple rubble, a belt of chisels.
- **The salt cathedral** (rock): Cathedral-high chamber carved from white and grey salt, ribbed walls, salt chandeliers, a winding carved stair, a still black lake across the floor.
- **The sulphur vent** (rock): Smoking crater crusted bright yellow, cracked clay pipes dripping molten orange sulphur, split baskets on shoulder poles, a chain handrail down the slope, sickly green fumes, blue flames.
- **The great shaft** (metal): Bottomless round shaft braced with iron rings, a bucket lift big as a cottage on four chains, lanterns spiralling down into blackness, a horse-turned winch, a canary cage.
- **The crystal geode** (crystal): Enormous hollow sphere lined with clear white crystal spikes, a hanging rope platform at its centre, one torch reflected a thousand times, padded hammers, velvet-lined baskets.

### Museum (6)

- **The dragon skeleton** (bone): Long high hall filled by one complete dragon skeleton on steel rods, spread wing bones, fossil slabs on the walls, rope barriers, a raised iron walkway.
- **The portrait gallery** (cloth): Corridor of crimson damask hung frame to frame with gilt portraits, a long padded bench down the middle, velvet ropes, small brass picture lamps.
- **The finds room** (tile): Basement workroom where a broken blue and gold mosaic is pieced across the floor, open crates spilling straw, trays of tagged potsherds, soft brushes.
- **The mammoth ice hall** (ice): Cold hall around a house-sized block of clear ice with a shaggy red mammoth inside, curved tusks breaking through, melt channels, fur-covered benches, lanterns shining from behind.
- **The rebuilt temple** (sand): Huge hall holding a yellow sandstone temple front, four seated jackal kings, sand spilled across the floor, painted turquoise columns, an open sarcophagus, numbered blocks waiting on sledges.
- **The butterfly cabinet** (glass): Small octagonal room covered wall to ceiling in glass-fronted drawers of pinned butterflies, shimmering blue, orange and lime, a giant black moth overhead, long pins, a swivelling lens stand.

### Pasture (6)

- **The cream dairy** (tile): Half-sunk room in blue and white picture tiles, wide copper pans of cream, a barrel churn on a crank, shelves of round yellow cheeses, a slate bench.
- **The goat crag** (rock): High stack of grey boulders with zigzag paths, white goats on every ledge, a pink salt lick block, a turf-roofed shelter, a bell rope.
- **The silk house** (cloth): Narrow warm room of stacked bamboo trays heaped with mulberry leaves, thousands of white cocoons, shining skeins of raw silk overhead, a steaming copper basin.
- **The snow paddock** (snow): Snowbound paddock ringed with blue-white drift walls, shaggy black oxen with frosted horns, hay heaped in an overturned boat, a steaming water hole, tall orange marker poles.
- **The griffin mews** (rock): Cliff ledge stables hollowed in rust-red rock, giant nests of branches, golden feathers long as swords, hooded perches, heavy ankle chains, sheep skulls scattered at the drop.
- **The shearing floor** (cloth): Round shed floor buried under clouds of cream fleece, iron shears on a wheel-shaped rack, bulging wool sacks hanging from hoops, a raddle pot of red paint, curly-horned rams.

### Port (6)

- **The ship on the slipway** (wood): Giant ribcage of an unfinished ship on a sloping slipway, curved bare timbers, tar barrels, ladders, a carved mermaid figurehead lying in shavings.
- **The sea cave dock** (rock): Flooded cave with a tall ship moored inside, iron rings in black rock, barnacled stairs, a hand crane, bright turquoise water lighting the roof.
- **The harbour mole** (water): Long curved stone arm reaching into green sea, a red and white striped lighthouse at its tip, chained buoys, stacked lobster pots, many masts.
- **The wreckers' beach** (sand): Grey crescent beach scattered with broken hulls, a ship's bow standing upright in the sand, a tall iron fire basket, rusted anchors, washed-up chests, gulls on ribs of timber.
- **The sail loft** (cloth): Vast bright attic carpeted by one enormous cream sail with a black kraken sewn across it, hanging rolls of canvas, curved bone needles, tarred twine, round gable window.
- **The chain gate towers** (brick): Twin squat brown brick towers facing across a harbour mouth, a monstrous iron chain sagging between them, weed dripping from links, great capstans, red fire beacons, a trapped broken mast.

### Prison (6)

- **The cell block** (metal): Three-storey shaft of iron galleries and barred doors, a spiral iron stair at the centre, numbered brass plates, one giant spoked wheel linked to every lock.
- **The pit pens** (earth): Row of round pits sunk in packed red clay, heavy grate lids, straw mats at the bottom, buckets on chains, narrow plank walkways running between the rims.
- **The visiting room** (plaster): Narrow lime-green plastered room split in half by a mesh screen, two facing stools, a sliding pass-through drawer, a shelf of tagged boots and belts.
- **The frozen oubliette** (ice): Bottle-shaped shaft of dark green ice seen from its floor, one tiny circle of daylight far above, a dangling hook, scratched tally marks, a frozen-over bowl.
- **The tide cells** (rock): Sea cave cells with barnacled arches and half-drowned gates, green water lapping the bars, white high-water lines above head height, seaweed on chains, a bronze tide bell.
- **The warrant office** (paper): Crooked room buried in yellowed warrants, paper columns reaching the ceiling, spikes stabbed through red-sealed sheets, a high pulpit desk, a giant key ring, dripping black candles.

### Reliquary (6)

- **The curio room** (bone): Crammed little room of skulls, tusks, horned masks and giant shells, a two-headed calf, paper tags on strings everywhere, one winding path.
- **The gold vault** (metal): Round vault with walls of small gold safe drawers, a wheel-locked door as thick as a wall, one crown on a velvet pillar, coins in trays.
- **The lit cases** (glass): Wide black hall with single glass cases standing far apart, each lit white, holding a finger bone, a chalice, a broken blade, violet carpet.
- **The giant's heart** (crystal): Hexagonal black chamber around a huge red crystal heart hung in golden chains, veins of ruby spreading through the floor, pulsing crimson light, four kneeling iron angels with hooded faces.
- **The salt tomb** (salt): Glittering white salt cavern with a glass-clear salt coffin, the dim shape of a crowned knight inside, salt-crusted roses, a still mirror pool, carved salt pilgrims along the walls.
- **The shroud gallery** (cloth): Pale high gallery hung with rows of ancient linen shrouds, each stained with a faint brown face, grey light behind them, incense bowls on chains, one shroud bulging outward.

### Salon (6)

- **The bird-paper parlour** (paper): Small parlour with pink wallpaper of painted birds and branches, two gilt chairs, a round tea table, a porcelain clock, a white harp.
- **The chandelier ballroom** (crystal): Oval ballroom beneath dozens of dripping crystal chandeliers, silver walls, a glossy black floor doubling every light, a curved balcony for musicians.
- **The gaming room** (cloth): Square room in midnight blue silk, three round tables covered in emerald felt, ivory counters in stacks, a spinning number wheel, low fringed lamps.
- **The shell grotto** (crystal): Artificial cave crusted with amethyst points and pearly shells, a trickling basin shaped like a giant clam, coral-legged stools, mirrored niches with candles, a sleeping stone sea god.
- **The steam baths** (tile): Domed bathhouse of sea-green tiles, star-shaped holes dropping beams through steam, a hot octagonal pool, heated slabs, stacked white towels, brass bowls, one drain grate slightly pushed open.
- **The puppet theatre** (cloth): Tiny theatre swathed in plum velvet, a gilded stage like an open jaw, long-nosed puppets dangling from strings, painted storm waves on rollers, footlight candles in shells, rows of stools.

### Scriptorium (6)

- **The parchment yard** (paper): Stretched pale skins on round frames standing in rows like sails, curved scraping knives, steaming lime tubs, heaps of curly white shavings.
- **The bindery** (metal): Narrow room crowded with black iron screw presses, book spines in red and blue leather, sheets of gold leaf, sewing frames, marbled papers on strings.
- **The writing cloister** (stone): Very long hall of white ribbed arches, slanted desks in two ranks, inkwells of blue glass, peacock quills, one enormous open choir book on a stand.
- **The ink works** (glass): Black-stained vault lined with fat glass jars of ink in violet, green and rust, baskets of oak galls, dripping funnels, a squid tank, one long black puddle reflecting candles.
- **The forbidden copy cell** (leather): Cramped cell padded with dark red quilted leather, a single desk fitted with wrist straps, a book bound in scaly hide, an eye-slit door, candles burning black.
- **The goose loft** (brick): Long orange brick loft with arched nesting holes, white geese on straw, barrels bristling with cut quills, drifting feathers, trays of hot sand for hardening tips, small curved penknives.

### Shrine (6)

- **The wax chapel** (stone): Tiny cave-like chapel, stone ledges buried beneath melted white and yellow wax, hundreds of candle stubs, a small bronze bell, a dark gold icon.
- **The sanctum** (marble): Tall empty cylinder of pale grey marble with one round opening far above, a sunken basin of silver water, winged statues in niches, a gold floor ring.
- **The charm tree** (paper): Old tree covered so thickly in paper charms and red ribbons that no bark shows, a ring of small stone foxes, raked white gravel.
- **The ossuary nave** (bone): Narrow vaulted nave walled with thousands of yellowed skulls, pillars of bundled thighbones, a chandelier made of jawbones and candles, a black altar cloth with one silver hourglass.
- **The drowned saint** (water): Flooded square crypt of dark green water, a colossal stone saint submerged to the chin, floating oil lamps in clay saucers, steps vanishing below the surface, coins glinting far down.
- **The wind bell ridge** (rock): Knife-edged grey crag with seven iron bells hung in natural rock holes, faded yellow prayer flags streaming sideways, a chain handrail, a flat offering slab, sheer cloud-filled drops.

### Smithy (6)

- **The foundry** (brick): Soaring soot-black brick hall, a tilting iron crucible pouring orange metal, a grid of sand moulds in the floor, overhead chains and a rolling crane.
- **The horseshoe yard** (metal): Small yard whose walls are covered by thousands of nailed horseshoes, five anvils on stumps in a ring, a leaf-shaped bellows, a tub of green oil.
- **The grinding room** (stone): Narrow room of six tall sandstone wheels standing in water troughs, leather drive belts, bare blades laid on blue felt, wet grey grit up the walls.
- **The lava forge** (rock): Volcanic cavern split by a river of bright lava, a black anvil on a rock island, a chain bridge, dragon-headed tongs, half-made greatswords stuck upright in cinders.
- **The quenching pool** (water): Dim round chamber with a deep hexagonal pool, red-hot blades lowered on chains, walls of rolling steam, floating oil rainbows, a rack of cooled swords, a water-stained war god.
- **The armour gallery** (marble): Long gallery floored in black and white marble squares, empty suits of armour posed like chess pieces, plumed helmets on plinths, polishing cloths, one horned suit twice human height.

### Tailor (6)

- **The loom room** (cloth): Two huge upright looms side by side, a half-woven green forest tapestry, spools of a hundred colours along one wall, baskets of raw fleece, a spinning wheel.
- **The mirror fitting room** (glass): Oval room lined with tall mirrors, headless dress forms in silk and velvet, a round pink pedestal, trays of pearl buttons, paper patterns on hooks.
- **The fulling mill** (water): Great hammers pounding grey cloth in long foaming tanks, a dripping mill wheel seen through a wall slot, splashing runnels, scarlet cloth stretched on hooks.
- **The fur vault** (leather): Cool vault hung with rows of silver, black and red pelts, snarling heads still attached, cedar chests, a stretching table, curved needles, a white wolf cloak on a throne.
- **The banner gallery** (cloth): Dizzying gallery where a five-storey black and gold war banner hangs half sewn, rope seats dangling before it, giant thread bobbins, buckets of gold tassels, a chalked dragon outline.
- **The pattern archive** (paper): Spiral room of hanging brown paper bodies, hundreds of flat sleeves and torsos rustling on strings, measuring tapes looped like vines, giant black scissors, a drum of pins.

### Tavern (6)

- **The brass bar** (metal): Long curved bar sheathed in polished brass, mirrored shelves of coloured bottles, a row of green leather stools, eight swan-necked beer taps, a glossy black ceiling.
- **The barrel booths** (wood): Round drinking booths built inside giant tipped barrels, curved oak staves, black iron hoops, red cushions, mugs on pegs, pale sawdust over the floor.
- **The tankard yard** (brick): Small beer yard of orange brick, one wall hung with hundreds of pewter tankards, a sunken bowling lane, upturned kegs, a large painted fox sign.
- **The skull taproom** (bone): Cramped drinking den walled with stacked yellow skulls, a candle in every jaw, a bar made from one giant thighbone, horn cups on hooks, dark violet curtains.
- **The wine cistern** (water): Underground lake of dark red wine beneath low arches, a small black rowing boat, floating candles, long silver dippers, purple tide marks staining every pillar.
- **The card attic** (paper): Slanted attic papered entirely with old playing cards, hexagonal tables in worn green felt, towers of ivory chips, a hanging dice cage, pinned debt notes fluttering round one skylight.

### The fort (19)

- **The main gate** (wood): Double gate of iron-strapped oak under a stone arch, a wicket door cut in one leaf, the bar as thick as a man on its brackets, murder holes above, cart ruts in the mud.
- **The wall walk** (stone): Narrow walk along the top of the curtain wall, crenels at chest height, a long drop on either side, arrow stacks under oilcloth, a horn on a hook, wind straight off the hills.
- **The corner tower** (stone): Round tower room with arrow slits on three sides, a ladder up through a trapdoor, a brazier on a stone plinth, sacks of sand, a bell rope dropping through the floor.
- **The main yard** (earth): Wide packed-earth yard inside the walls, puddles in the wheel ruts, a hitching rail, a pile of split logs, chickens underfoot, every door of the fort opening onto it.
- **The well** (stone): Deep round well under a little shingled roof in the middle of the yard, a crank and a wet rope, a trough beside it, moss on the stones, buckets stacked upside down.
- **The woodpile** (wood): Long stacked woodpile against the back wall under a lean-to, a chopping block with an axe in it, sawdust and chips everywhere, a tarp weighted with stones.
- **The leader's room** (plaster): Whitewashed room over the gate with a heavy table covered in maps and ledgers, a strongbox under it, a cot in the corner, a narrow window looking down the road.
- **The cellar** (brick): Low vaulted brick cellar under the main hall, barrels on their sides, hanging hams and onions, a dripping corner, a single lamp, steps worn to a dip in the middle.
- **The postern** (stone): Small iron-bound back door in the thickness of the wall, a tight passage barely shoulder wide, a chain and padlock, a peephole, a rough path down the slope outside.
- **The gatehouse** (stone): Guard room beside the gate, a table with dice and mugs, spears in a rack, a winch for the portcullis with its chain, a slit window onto the road.
- **The ditch** (earth): Wide muddy ditch below the outer wall, stakes set in the far bank, brown water in the bottom, nettles and reeds, a plank bridge that can be pulled in.
- **The stable** (straw): Long stable along the inner wall, horses in stalls, hay bales up to the beams, saddles on pegs, a muck heap by the door, swallows' nests in the rafters.
- **The bunk room** (wood): Crowded room of double bunks in rows, kit bags and boots under every bed, wet cloaks hung on lines, one smoky stove, a single window misted over.
- **The flagpole** (metal): Tall iron flagpole on a stone base in front of the main hall, the company's banner cracking at the top, halyards slapping, a drum and a horn at its foot.
- **The washing line** (cloth): Lines strung across a corner of the yard, shirts and sheets snapping in the wind, wooden pegs, a big tub of grey water, a mangle beside it.
- **The midden** (earth): Smoking heap of ash, bones and kitchen waste behind the walls, crows on it, a muddy path to the back gate, a cart with one wheel off.
- **The main hall** (wood): Big timber hall with a long trestle table, benches, antlers and old shields on the walls, a fire pit in the middle, smoke going up through a hole in the roof.
- **The road up** (stone): Steep cobbled road climbing the last stretch to the gate, milestones, a broken cart at the side, the fort's walls looming above, the valley spread below.
- **The watch fire** (rock): Signal beacon on a rock spur beside the fort, a tall cage of iron filled with pitch-soaked wood, a lean-to for the watcher, a sheer drop on three sides.

### Thrall Mess (6)

- **The trough hall** (stone): Long bare hall of dark grey slate, benches bolted to the floor, one stone trough running the whole length, a ladle on a chain, stacked tin bowls.
- **The gruel kitchen** (brick): Three enormous black cauldrons sunk in a soot-stained brick platform, short ladders leaning on them, paddles long as oars, oat sacks, a row of round serving hatches.
- **The turnip cellar** (earth): Dirt-walled cellar shaped like a tunnel, purple turnips piled to the roof, salt fish on strings, a handcart, pale roots poking through the ceiling.
- **The bread wall** (plaster): Tall blank wall of cracked ochre plaster pierced by one small barred hatch, black loaves on a chute, a painted queue line, hanging tally sticks, crows' nests along the top.
- **The broth bones** (bone): Yard heaped with boiled white ox bones, a cauldron resting on three mammoth tusks, marrow hammers, a fence of shoulder blades, greasy steam, a stack of horn spoons.
- **The brine cellar** (salt): Low white cellar crusted with salt, square brine pits full of grey cabbage, flat weighting stones on lids, salt-stiff aprons, rakes, a blue lantern on a frosted chain.

### Torture Chamber (6)

- **The chain pit** (stone): Round pit chamber of wet black stone, dozens of chains hanging from a ceiling ring, an iron chair, a glowing coal brazier, a drain in the floor.
- **The question room** (plaster): Bare white cube of a room, one iron lamp on a long folding arm, two chairs across a narrow table, a wall of small locked drawers.
- **The mask corridor** (metal): Corridor lined with riveted rust-brown iron plates, shelves of empty iron masks, collars and cuffs sorted by size, a thick round door with five bolts.
- **The drip cistern** (water): Flooded square cellar with a single stone chair on an island, a row of copper funnels dripping from above, black rippling water, a narrow causeway, a tall water clock.
- **The thorn cell** (plants): Circular cell overgrown by black briars with finger-long thorns, dark red roses, a bramble cage shaped like a standing man, iron shears on a hook, petals covering the floor.
- **The echo bell** (metal): Chamber filled by one enormous green bronze bell hung just above the floor, a stool beneath its rim, a swinging ram on chains, cracked walls stuffed with wool.

### Tournament Grounds (6)

- **The archery lawn** (plants): Flat lawn mown in light and dark stripes, ten round straw targets with painted rings, white chalk lines, arrow stands, a screen of tall poplars.
- **The jousting lists** (cloth): Long tilt barrier draped in red and white stripes, tiered stand beneath blue and gold canopies, hundreds of small pennants, racks of painted lances.
- **The running targets** (earth): Shallow gully crossed by rails, painted tin deer, boars and dragons on little wheels, a crank hut, a brown earth bank bristling with arrows.
- **The melee pit** (earth): Round churned mud pit ringed by sharpened stakes, splintered shields trodden into puddles, a tall pole hung with dented helmets, a huge ox-hide drum, smoking torches around the rim.
- **The champions' pavilion** (cloth): Towering round tent of black and gold silk, a silver bathtub, a bed heaped with wolf furs, laurel crowns on a helmet stand, hanging brass lamps, a trophy cup of wine.
- **The frozen joust** (ice): Long frozen lake marked with blue dye lanes, sledges fitted with lances, bonfires in iron bowls at each end, snow-block stands, one jagged black hole fenced with rope.

### Training Ground (6)

- **The drill square** (earth): Wide flat square of pale packed earth, white footprints and circles painted across it, straw dummies in rows, a water clock on a post.
- **The fencing school** (plaster): Long hall with lemon yellow walls, narrow black floor strips, racks of thin foils and mesh masks, painted coats of arms, high round windows.
- **The climbing wall** (stone): Sheer practice wall five storeys high studded with red and blue handholds, hanging nets and ropes, a deep bark pit, a small bell on top.
- **The pendulum bridge** (rock): Thin natural rock bridge over a misty chasm, swinging stone weights and blunt axe blades overhead, narrow stepping pillars, safety nets far below, red streamers marking the safe beats.
- **The snow circle** (snow): Round terrace of trampled snow on a mountain shelf, black standing posts worn by fists, a half-frozen waterfall, buckets of hot gravel, a huge bronze gong rimmed with icicles.
- **The blindfold room** (leather): Windowless round room padded in black oxhide, dozens of small brass bells on threads, hanging sandbags shaped like crouching beasts, white blindfolds on pegs, one thin candle in a cage.

### Training Pit (6)

- **The roped sand ring** (sand): Round pit of deep yellow sand ringed with thick white ropes, six padded blue posts, leather gloves drying on a line, a wide ladder down the side.
- **The cage arena** (metal): Eight-sided cage of blue steel bars beneath a domed roof, empty benches stacked steeply above it, a bronze gong, lamps on long chains, orange sawdust.
- **The beast gate** (rock): Underground ramp hewn through rough brown rock, a spiked portcullis at the top, deep claw marks along the walls, a rail of meat hooks, gnawed shields.
- **The frozen moat** (ice): Curved stretch of frozen moat scored by skate marks, straw dummies on sledges, a jagged black hole ringed with red flags, hooked spears upright in a snowbank.
- **The archery gallery** (cloth): Very long gallery hung with painted cloth targets of dragons, kings and giants, arrows bristling from each, quivers in barrels, coloured distance stripes, padded mattresses at the far end.
- **The blade maze** (stone): Roofless maze of shoulder-wide green slate walls, pendulum axes hanging across the turnings, pressure slabs marked with suns, chipped corners, a tall umpire's chair overlooking the centre.

### War Room (5)

- **The sand table** (sand): Low room filled by one enormous table of sculpted sand mountains and painted blue rivers, tiny flags, long rakes, a narrow viewing gallery above.
- **The map wall** (paper): Tall narrow room papered floor to ceiling with overlapping maps, red string between pins, a scaffold ladder, trays of coloured tacks, a huge magnifying lens.
- **The signal terrace** (stone): Round rooftop terrace with a compass rose cut in white flagstones, three brass telescopes, a signal mast with black arms, a row of speaking tubes.
- **The captured throne room** (leather): Dark tent-like chamber walled with stretched battle-scarred hides, a throne built from broken enemy shields, trampled crowns on spikes, a round drum table, a brazier of green coals.
- **The war table bunker** (earth): Dugout chamber of rammed red earth with roots hanging through the ceiling, an upturned cartwheel table, muddy periscope mirrors, stacked sandbags, candle stubs in helmets, a blocked escape tunnel.

### Warehouse (6)

- **The crate aisles** (wood): Towering aisles of stencilled pine crates up to a dark roof, a sliding gantry hook, rolling stairs, painted numbers, one straight narrow corridor.
- **The grain silo** (plants): Inside of a tall white cylinder, golden grain heaped like a dune, an iron ladder up the curved wall, a round hatch, a canvas chute.
- **The buried jars** (earth): Rows of huge clay jars sunk to their necks in the ground, red wax seals, rope handles, a low curved mud ceiling, long dipping ladles.
- **The wool hall** (cloth): Soft canyon of bulging cream wool bales stacked to a timber-trussed roof, spilled fleeces dyed saffron and teal, a hanging steelyard, sheep-shaped stamp irons, a cat's nest in a gap.
- **The salt barn** (salt): Cone-roofed round barn over one gleaming white salt mountain, wheelbarrow tracks spiralling up its side, long rakes, sacks stamped with a blue whale, a pair of boots sticking out.
- **The contraband hold** (brick): Hidden vault of sooty yellow brick behind a swinging false wall, hollowed statues stuffed with powder, bright caged parrots, smuggled idols, a shuttered lantern, a low canal hatch.

### Work Yard (6)

- **The clay pit** (earth): Stepped orange clay pit with a round pool of green water at the bottom, square spade cuts, sledges of wet blocks, long ladders, a tripod hoist.
- **The bottle kiln** (brick): Bottle-shaped brick kiln tall as a tower, scorched black round its iron doors, long stacks of fresh red bricks, a loading ramp, coal baskets.
- **The log slide** (wood): Steep flume of peeled yellow logs running down a hillside into a pond jammed with floating trunks, pike poles, a long saw frame.
- **The lime burners** (rock): Row of squat stone lime kilns built into a chalk cliff, white smoke, glowing eye-shaped vents, powder-dusted barrows, slaking pits hissing with steam, everything coated ghostly pale.
- **The siege park** (wood): Muddy field of looming trebuchets with folded arms, a ram carved as a snarling boar, a wheeled siege tower, pyramids of round shot, pots of pitch, mallets.
- **The glazing shed** (tile): Open shed stacked with thousands of shiny roof tiles in scarlet, teal and gold, dripping glaze tubs, curved clay moulds, a dragon-shaped ridge piece drying on trestles.

### Workshop (6)

- **The joinery** (wood): Bench room knee-deep in curled pale shavings, half-finished chairs hanging from the ceiling, planes in a rack, clamps, a giant glue pot on a stove.
- **The glassblowers' floor** (glass): Circular floor round a domed furnace with six glowing mouths, shelves of cobalt and amber bottles, long blowpipes, glittering heaps of broken glass.
- **The ropewalk** (cloth): Immensely long narrow shed, three parallel cords stretched to a far vanishing point, hooks on a spinning wheel, fluffy bales of blond hemp, tar tubs.
- **The paper mill** (paper): Damp hall hung with hundreds of wet white sheets, a vat of grey pulp, square wire frames, a heavy stone press, heaps of shredded rags, a stamped raven watermark.
- **The saddlery** (leather): Snug room crammed with tooled chestnut saddles on half-barrel stands, curtains of bridles, stitching awls, brass studs in trays, a life-sized stuffed warhorse wearing half-finished armour.
- **The statue yard** (marble): Walled yard of half-carved marble giants, a huge unfinished face lying sideways, loose hands and wings on pallets, mallets, chalk grids, white chips deep as snow.

### Zoo (6)

- **The gilded cages** (metal): Curved row of gold-painted cages with pointed roofs, straw floors, a white peacock, a striped ticket booth, painted signboards of beasts.
- **The lizard house** (sand): Hot hall behind one thick pane, heaped orange sand, twisted driftwood, giant green lizards, flat baking stones, barrel cactus, red lamps.
- **The ape island** (water): Round island of boulders in a wide blue moat, a bare climbing tree hung with ropes and wicker balls, brown apes, a curved viewing wall.
- **The griffin crag** (rock): Jagged red rock spire beneath a vast dome of iron netting, a nest of whole branches and cartwheels, a golden griffin crouched on top, picked sheep bones, shed bronze feathers.
- **The snow bear den** (snow): Deep white pit banked with packed snow, two huge white bears, a blue frozen pool with a seal-sized hole, a red feeding hook on a crane, claw grooves down the walls.
- **The night tunnel** (brick): Curving tunnel of dark plum brick, clusters of hanging bats, barred alcoves full of paired yellow eyes, glowing mushrooms along the floor, dim blue lanterns, a bowl of cut fruit.

## Around the fort and the wild near it


### Around the fort (79)

- **The main gate** (stone): Twin drum towers of red sandstone flanking a deep arch, a black portcullis, a carved griffin over the keystone, wheel ruts worn in the paving.
- **The wall walk** (stone): Long curving parapet path with square battlements, green valley far below on one side, crowded rooftops on the other, stacked javelins, iron fire baskets.
- **The beacon platform** (metal): Small round platform at the very top of a tower, one huge iron basket of burning logs, pitch barrels, a low chain rail, hilltops level with it.
- **The slate roofs** (stone): Steep blue slate roofs crowding together at many angles, crooked chimney pots, a copper weathercock, a narrow plank path, mossy gutters.
- **The flooded cellar** (water): Flooded undercroft where still green water mirrors squat round arches, a moored punt, floating barrels, a stair disappearing below the surface.
- **The spiral stair** (plaster): Tight spiral stair seen from below like the inside of a shell, whitewashed walls, hollowed steps, a thick red rope handrail, thin slit windows.
- **The well house** (tile): Deep well beneath a pointed roof of glossy orange tiles on four blue pillars, a donkey wheel, copper buckets, a mossy round rim.
- **The stables** (brick): Long aisle of pink brick bays with white ceilings, chestnut horses behind green half-doors, hay racks, brass nameplates, saddles on brackets.
- **The graveyard** (plants): Sloping green lawn crowded with leaning white headstones, rusted helmets set on some, a black iron fence, one huge dark yew.
- **The dry ditch** (earth): Deep V-shaped ditch with raw yellow earth sides, rows of sharpened stakes, a low iron door at the bottom, a cart without wheels.
- **The apple orchard** (plants): Rows of gnarled apple trees heavy with red fruit, three-legged ladders, round baskets, long grass full of windfalls, a line of geese.
- **The seven-arch bridge** (stone): Long narrow bridge of seven pale arches across a deep gorge, a tiny shrine on each pier, a toll hut, a thread of river below.
- **The patchwork camp** (cloth): Crowded tents patched from quilts, sails and old flags, cooking tripods, washing on guy ropes, loaded handcarts, painted clay jugs.
- **The caravan ring** (wood): Circle of round-topped travelling caravans carved and painted red, green and gold, a central firepit, tethered goats, hanging pans, small folding steps.
- **The ivy postern** (plants): Low hidden door nearly swallowed by glossy ivy, rusted iron studs, one crooked step, a stone fox, white mushrooms in a ring.
- **The escape tunnel** (earth): Narrow crawling tunnel through dark soil, held by arched ribs, roots hanging down, a candle niche, a small sledge, a round bright opening.
- **The rubbish hill** (bone): Steep hill of old bones, oyster shells, smashed pots and cracked wheels, black crows, a long chute dropping from a high window.
- **The dovecote** (plaster): Inside of a round tower, hundreds of square nest holes in chalk-white walls, a revolving ladder on a pole, grey doves, feathers deep on the floor.
- **The windmill** (cloth): Short round mill on a grassy hump, four enormous red canvas sails filling the view, sacks on a hoist, a spare millstone at the door.
- **The moat** (water): Broad green moat with two swans, sheer pale walls rising straight from the water, yellow irises, a sunken rowing boat, a grated outflow.
- **The clock works** (metal): Inside a clock tower, brass gears wider than carts, a long swinging pendulum, the back of a round white dial, a thin ladder.
- **The belfry** (metal): Open stone-arched belfry holding three green bronze bells of different sizes, thick striped ropes, owl pellets, rooftops tiny beneath.
- **The guardroom** (brick): Small triangular room of painted red brick, a wall of keys on numbered hooks, dice on a drumhead table, a round stove, a peephole.
- **The fallen tower** (stone): Half-collapsed round tower with its floors open like a cut cake, a fireplace hanging in mid-air, a rubble slope, young birches.
- **The wall of names** (marble): Curved wall of polished black marble cut with columns of small gold names, bronze hands holding bowls, white gravel, clipped bay trees.
- **The storm drain** (brick): Egg-shaped tunnel of slimy red brick, a shallow stream down the middle, iron rungs to a round lid, pale dripstones, rats.
- **The cliff stair** (rock): Narrow stair zigzagging down a sheer chalk-white cliff, a rope rail, seabird nests in holes, walls perched on the edge far above.
- **The snow court** (snow): Inner court buried in deep snow, paths dug through it like trenches, snow-capped lion statues, a red sled, icicles long as spears.
- **The crossroads** (earth): Bare brown heath where five rutted dirt roads meet, a signpost with many arms, a boulder painted with arrows, an empty iron gibbet.
- **The light well** (tile): Deep narrow shaft between buildings, yellow-glazed tile walls, dozens of small shuttered windows, pulley lines, one fig tree at the bottom.
- **The lime kiln** (brick): Fat bottle-shaped kiln of scorched yellow brick, white-hot glow in its low mouth, drifts of chalky powder, broken limestone heaps, long iron rakes, a whitened wheelbarrow.
- **The pillared cistern** (marble): Underground forest of mismatched marble columns rising from black water, two bases carved as upside-down giant faces, stepping stones, pale blind fish, hanging oil lanterns.
- **The skull crypt** (bone): Low vault lined floor to ceiling with stacked skulls and crossed thighbones, a chandelier made of ribs, dripping black candles, a chained stone coffin.
- **The ice house** (ice): Egg-shaped underground pit stacked with blue ice blocks, yellow straw between layers, frosted hooks holding whole boars, giant iron tongs, breath-white mist.
- **The bell foundry pit** (metal): Square casting pit with one gigantic upturned bronze bell, rivers of orange molten metal in clay channels, tall crucibles, sooty chains, a cracked bell mould.
- **The tannery yard** (leather): Yard walled by stretched hides in tan, russet and black on tall frames, curved scraping knives, bark heaps, a row of steaming square pits.
- **The glasshouse garden** (glass): Long leaning greenhouse of small green-tinted panes, lemon trees in terracotta pots, purple nightshade climbing lead frames, a warm tiled stove, cracked watering jars.
- **The map tower** (paper): Round room papered entirely with yellowed maps, a huge painted globe in a cradle, red threads pinned between cities, scroll tubes, brass compasses, candle stubs.
- **The falcon mews** (plaster): Narrow lime-washed hall with tall arched openings, hooded falcons on padded green perches, rows of tiny feathered hoods, bells, hanging lures, streaked white floor.
- **The skep garden** (plants): Terraces of purple lavender set with golden domed straw beehives in wall niches, clouds of bees, smoking clay pots, dripping honeycomb on slate slabs.
- **The tiled bathhouse** (tile): Steamy octagonal bath under a star-pierced dome, walls of turquoise and white tiles, a sunken hot pool, brass ladles, stacked red towels, wet slippers.
- **The powder vault** (sand): Squat vault with a floor of deep raked white sand, copper-hooped black kegs in rows, felt overshoes by the door, one lantern sealed behind thick glass.
- **The armour hall** (metal): Mirror-bright gallery of empty plate armour standing in two facing ranks, crested helms, a rearing steel horse, black and white floor, crossed halberds overhead.
- **The banner loft** (cloth): High loft hung with hundreds of captured banners, torn silk lions, suns and serpents, burnt edges, a sewing table, spools of gold thread, slanting dusty light.
- **The oubliette** (rock): Bottle-shaped pit cut in wet black rock, seen from the floor, one small barred hole far above, scratched tally marks, a dangling chain, a tin cup.
- **The sand arena** (sand): Circular training ring of orange sand sunk between low walls, straw dummies bristling with arrows, a spinning quintain with shield, weighted clubs, dark old stains.
- **The herb spiral** (earth): Snail-shaped mound of dark earth planted with silver sage, red poppies and blue borage, slate labels, a sundial at the top, buried clay bottles.
- **The gallows mound** (earth): Bald round hill of trampled grey clay, a three-sided gallows on stone posts, frayed nooses, a lone thorn bush, ravens, a short ladder lying flat.
- **The salt cellar** (salt): Vault crusted with glittering white salt, sides of pink bacon buried in troughs, silver fish hung like curtains, grey stone crocks, a wide marble rolling slab.
- **The wine caves** (rock): Curving tunnel hewn through honey-coloured rock, giant oval casks with carved bacchic faces, cobwebbed green bottles, candle wax mounds, a long glass wine thief.
- **The dragon skull gate** (bone): Outer gateway formed by a colossal yellowed dragon skull, road passing between its teeth, torches burning in both eye sockets, iron bands holding the cracked jaw.
- **The stained chapel** (glass): Tall narrow chapel walled by ruby and sapphire windows, coloured light across bare flagstones, a sword set upright in the altar, melted candles, kneeling cushions.
- **The trebuchet terrace** (stone): Broad semicircular stone bastion carrying one towering trebuchet, pyramids of round white shot, a hanging counterweight box, coiled slings, range marks painted on the paving.
- **The charcoal clearing** (earth): Ring of smoking black earth mounds shaped like giant beehives, blue haze, turf-covered hut, long rakes, baskets of glittering charcoal, scorched ground underfoot.
- **The fish ponds** (water): Chain of square stepped ponds joined by tiny sluices, fat orange carp under lily pads, wicker traps, a heron on a post, long-handled nets.
- **The bear pit** (stone): Deep circular pit with smooth grey walls, a dead climbing tree in the centre, clawed grooves in the stone, an iron feeding hatch, a huge broken chain.
- **The alchemist's cellar** (glass): Barrel vault crammed with bubbling glass retorts, coiled tubes of green and violet liquid, a squat athanor furnace, a hanging dried crocodile, chalk circles.
- **The drowned barbican** (water): Outer gatehouse sunk to its upper windows in a black mere, lilies around the battlements, a tilted portcullis top, plank causeway, frogs on stone shields.
- **The thorn maze** (plants): Defensive maze of towering blackthorn hedges with white blossom and finger-long spines, caught scraps of cloak, bleached helmets, narrow twisting mud paths, a central obelisk.
- **The great kitchen** (tile): Vast kitchen with blue-and-white tiled chimney hood, three roasting hearths, oxen on spits, walls of copper pans, strings of onions, flour-dusted marble tables.
- **The bread ovens** (brick): Row of five domed orange brick ovens along a wall, glowing mouths, very long flat peels, racks of round loaves, flour sacks, sparrows picking crumbs.
- **The rope walk** (wood): Endlessly long, narrow timber shed vanishing to a point, pale hemp strands stretched its whole length, toothed hooks, twisting cranks, tar kettles, coils like sleeping snakes.
- **The sail-shaded court** (cloth): Small courtyard roofed by overlapping triangles of saffron and crimson cloth, striped shadows, low cushions, a brass water urn, a chessboard inlaid in the paving.
- **The bone-carver's nook** (bone): Tiny alcove packed with antlers, tusks and whale teeth, half-carved ivory saints, fine saws, white dust on everything, a lamp behind a water-filled globe.
- **The murder passage** (stone): Tight dark gate passage with round holes in its ceiling, soot and tar streaks down grey blocks, arrow slits both sides, portcullis teeth at each end.
- **The statue forecourt** (marble): Wide white forecourt lined by giant marble captains with missing heads, the heads lying on the steps, dry leaves, a cracked basin, long evening shadows.
- **The ice-bound tower** (ice): Slim round tower sheathed in frozen waterfall ice from a burst cistern, blue ridges and fangs, a door trapped behind it, pickaxes, small fires burning below.
- **The bath of mirrors** (glass): Circular watchroom lined with tilted silver mirrors passing one candle flame around, a shallow black reflecting bowl, velvet covers, a cracked mirror turned to the wall.
- **The paper archive** (paper): Canyon of bundled ledgers and sealed contracts reaching the vault, red wax seals dangling on ribbons, rolling ladders, mouse nests, a slanted desk, spilled ink.
- **The saddler's loft** (leather): Attic draped with oxblood harness, glossy black boots hanging in pairs, half-stitched saddles on humps, curved needles, beeswax cakes, a boar-hide apron.
- **The sally crane** (wood): Huge treadwheel crane leaning from a cliff-edge platform, wicker basket swinging over empty air, greased pulleys, an anchor counterweight, clouds drifting beneath the jib.
- **The plague ward** (plaster): Long blue-washed ward with narrow arched beds, white curtains, beaked masks on hooks, vinegar bowls, smoking herb burners, a red cross painted across the far door.
- **The crystal oratory** (crystal): Tiny prayer cell built inside a giant split geode, purple crystals pointing inward on every side, a single white candle, a silver bowl, a worn kneeling stone.
- **The vulture tower** (stone): Roofless squat round tower with a sloping ringed floor, hunched vultures along the rim, scattered rags, a central dry shaft, a ramp blocked by chains.
- **The sluice gate** (metal): Three massive rusted iron gates holding back a high lake, white jets bursting through the seams, toothed winches, a lion-mouth spout, slimy weed curtains.
- **The pumpkin terraces** (plants): Steep terraces below the ramparts sprawling with huge orange pumpkins and curling vines, a scarecrow in rusty mail, clay bird-rattles, upturned glass bells.
- **The mosaic hall** (tile): Broad low hall whose floor is one sea-monster mosaic in teal, gold and black, gaps patched with gravel, thin columns, braziers on tripod lion feet.
- **The avalanche wall** (snow): Wedge-shaped stone bulwarks splitting a mountain of piled snow behind the fort, snapped pines sticking out, horn on a post, long probing poles, blue shadows.
- **The scorched keep** (plaster): Burnt-out great chamber, smoke-blackened plaster flaking from painted hunting scenes, melted chandelier on the floor, charred high-backed chair, ash drifts, sky through the roof.

### Old splash venues (30)

- **The colosseum**: The floor of an open colosseum, with broad sunlit tiers rising behind a low stone parapet.
- **The cell**: A roomy stone holding cell, with a barred window casting a strip of light across the floor.
- **The training yard**: A fortress drill yard with a worn practice lane under a line of timber galleries.
- **The jungle**: A jungle clearing under enormous buttress roots, with shafts of light cutting through the canopy.
- **The forest verge**: A birch forest verge with pale trunks, a ridge of exposed roots and bracken in the distance.
- **The riverbank**: A broad gravel bank above a slow river, with reeds bent downstream and fields on the far shore.
- **The high pass**: A high mountain pass with slate underfoot and layers of cloud behind the far peaks.
- **The moor**: An open heather moor, with a line of standing stones outlined against rain clouds.
- **The desert oasis**: The sandstone ledge above an oasis, with palm crowns below and bare ochre ridges beyond.
- **The sea cliffs**: A sheltered shelf high above sea cliffs, with gulls banking into the wind.
- **The ruins**: A fallen hill fort with a broad paved court and nettles growing through the broken outer wall.
- **The bridge approach**: The broad approach to a stone bridge, with worn milestones and an empty road climbing beyond it.
- **The roadside camp**: A sheltered camp above a wagon road, with an awning pitched against a low bank.
- **The shrine court**: A hill shrine court with weathered votive niches and a narrow cypress grove beyond the wall.
- **The cavern mouth**: The broad mouth of a limestone cavern, with morning light striking the stone floor from the valley.
- **The town square**: A cobbled town square beneath a well canopy, with coloured shutters around the far side.
- **The market arcade**: A market arcade with broad stone arches and folded stall shades overhead.
- **The estate yard**: A walled estate yard with a rain cistern below pale shutters and a line of worn stone steps.
- **The caravanserai**: An inn’s open caravan court, with tether rails and balconies around the flagstones.
- **The barn**: A high timber barn with slatted light across the boards and open doors onto a sloping pasture.
- **The kitchen garden**: A walled kitchen garden with cloches, espalier trees and a narrow gravel walk.
- **The orchard**: A farm orchard beneath a low canopy of fruit trees with russet leaves drifting along the path.
- **The covered porch**: A deep covered porch looking onto a rain-dark village lane.
- **The guild workshop**: A guild workshop with high windows, old oak beams and drawers built into the far wall.
- **The low hearth**: A stone hearth room with a smoke-dark lintel and copper pans hanging against the wall.
- **The field hospital**: A white field-hospital awning with a line of folded linen and sunlight filtered through canvas.
- **The archive**: An archive room with tall latticed windows and recessed shelves of tied manuscripts.
- **The assay office**: An assay office set above the street, with morning light picking out a slate floor and leaded windows.
- **The mine gallery**: A high mining gallery where an oil lamp picks out the grain of the ore in a supported wall.
- **The volcanic slope**: A broken basalt shelf on a volcanic slope, with fresh stones tumbling down a distant scree.

### The wild near the fort (55)

- **The birch cathedral** (plants): Perfect aisles of white birch trunks under golden leaves, black eye-shaped knots, ribbons tied at head height, a mossy altar log, drifting mist.
- **The red slot canyon** (rock): Twisting crack between smooth wavy walls of red and orange rock, one blade of sunlight, sand floor, a wedged tree trunk overhead, painted handprints.
- **The whale graveyard** (bone): Grey shingle beach lined with towering whale ribs like arches, barnacled vertebrae, an upturned skin boat, black seaweed, rusty harpoons, low fog on the surf.
- **The terraced hot springs** (water): White mineral terraces spilling bright turquoise pools down a hillside, thick steam, orange-stained rims, snow monkeys bathing, folded towels on a flat rock.
- **The standing giants** (rock): Ring of nine towering blue-grey standing stones on cropped turf, spiral carvings filled with red ochre, one fallen slab, a burnt circle, grazing sheep.
- **The field of spears** (metal): Old battlefield where thousands of rusted spears still stand upright among scarlet poppies, split shields, a toppled war chariot, crows, a low blood-red sun.
- **The black bog** (water): Flat peat bog of ink-dark pools and cottongrass tufts, pale blue ghost-lights, a sinking split-log track, antlers rising from the mud, cut peat stacks.
- **The amethyst cave** (crystal): Cavern crossed by violet crystals thick as tree trunks, shattered points glittering on the floor, torchlight split into sparks, abandoned chisels, a hanging rope.
- **The glacier mouth** (ice): Enormous blue ice cave at a glacier's foot, rippled glassy ceiling, milky river rushing out, boulders trapped overhead, a frozen mammoth tusk in the wall.
- **The singing dunes** (sand): Knife-edged golden dunes rolling to the horizon, a half-buried stone head with a crown, camel skeleton, windblown sand plumes, one line of hoofprints.
- **The salt flat** (salt): Blinding white plain cracked into perfect hexagons, a thin sheet of water mirroring the sky, an abandoned wagon crusted in crystals, pink flamingos far off.
- **The bamboo gorge** (plants): Dense jade-green bamboo rising from both sides of a narrow gorge, a stone lantern covered in moss, thin waterfall, round stepping stones, hanging wind chimes.
- **The spider hollow** (cloth): Sunken dell of dead pines smothered in sheets of grey web like torn bedding, man-sized silk bundles, dew beads, one boot hanging, a dark funnel hole.
- **The basalt shore** (rock): Coast of black six-sided stone columns stepping into white surf, a sea arch, green weed skirts, sleeping seals, a ship's figurehead jammed in a crack.
- **The wrecked galleon** (wood): Broken warship lying on its side on a mudflat, ribs bare, tattered black sails, gilded stern windows, spilled chests, crabs, gulls along the keel.
- **The fire mountain** (rock): Cone of black cinders split by glowing orange lava streams, ash falling like snow, charred tree stumps, yellow sulphur crust, a chained obsidian altar.
- **The mushroom deep** (plants): Damp cave floor crowded with glowing blue mushrooms tall as houses, floating spores, frilled shelf fungi up the walls, huge white snails, a still pool.
- **The heather moor** (plants): Endless rolling purple heather beneath heavy cloud, a lonely stone cross leaning sideways, grouse butts of turf, a sheep skull, one white winding track.
- **The hanging waterfall** (water): Broad curtain of water plunging over an overhanging cliff, a wet path running behind it, rainbow spray, ferns, a bronze serpent head rising from the pool.
- **The sunken temple** (marble): White marble temple half drowned in a clear green bay, columns wading into the sea, octopus on the altar, broken statues shimmering below, beached rowing boat.
- **The hollow oak** (wood): Inside of a vast living oak, twisting brown walls like frozen smoke, acorn heaps, a carved owl face, a knot-hole window, amber sap dripping over old coins.
- **The petrified forest** (stone): Fallen trunks turned to banded red, white and purple stone on a grey badland, stone stumps, scattered chips like jewels, a lizard, striped clay hills.
- **The frozen lake** (ice): Wide lake of clear black ice with white cracks like lightning, armoured knights and horses visible frozen beneath, a fishing hole, a bone-runner sledge.
- **The chalk giant** (earth): Steep green hillside cut with a huge white chalk figure holding two clubs, raked edges, grazing ponies, a burial mound at its feet, fluttering skylarks.
- **The barrow door** (earth): Long grassy burial mound with a low black doorway between tilted slabs, a spiral-carved kerbstone, offerings of milk bowls, dug soil spilling outward from within.
- **The painted cave** (rock): Low ochre cave covered with charging red bulls, black horses and tiny hunters, a ring of fat lamps, bear claw marks, shells of crushed pigment.
- **The hanging coffins** (wood): Sheer grey river cliff with dozens of weathered coffins resting on pegs above the void, faded red paint, trailing vines, bats, a cracked lid dangling.
- **The mangrove maze** (plants): Tangled arched mangrove roots standing in brown tidewater, narrow green channels, mudskippers, a skull-marked channel post, crocodile eyes, snagged fishing nets.
- **The broken aqueduct** (brick): Triple-tiered aqueduct of thin orange brick striding across a dry valley, snapped in the middle, stork nests on top, fallen arches, golden wild wheat.
- **The sulphur vents** (crystal): Barren hollow of hissing cracks rimmed with bright yellow sulphur crystals, grey bubbling mud pots, dead birds, clay collecting pipes, baskets of yellow lumps.
- **The skeleton king** (bone): Giant's skeleton seated against a mountain, grass growing through its ribs, a corroded bronze crown, a goat path climbing its shin, eagles nesting in one palm.
- **The rope gorge** (cloth): Bottomless misty gorge crossed by a sagging rope footbridge strung with hundreds of faded prayer flags, missing slats, cairns at each end, circling kites.
- **The wolf pines** (snow): Black pines bowed under heavy snow at dusk, yellow eyes between the trunks, a torn red sleeping roll, dying campfire, wide ring of paw prints.
- **The oasis pool** (water): Small round emerald pool ringed by date palms among bare dunes, a white domed tomb, kneeling camels, woven saddlebags, clay water jars in the shade.
- **The silver mine** (metal): Jagged mine chamber veined with bright silver, ore buckets on chains, tallow candles stuck to ledges, flooded lower shaft, a canary cage, a collapsed side gallery.
- **The tide causeway** (sand): Curving strip of wet silver sand leading to a steep abbey island, sea closing on both sides, refuge cage on stilts, stranded cart, cockle shells.
- **The bluebell dell** (plants): Shaded hollow carpeted in vivid bluebells beneath fresh green beeches, a ring of tiny stone chairs, a white stag, silver bells hung on low branches.
- **The burnt forest** (plants): Miles of black needle-thin trunks standing in pale ash, bright pink fireweed sprouting between, a melted iron cage, smouldering roots, a red smoky sky.
- **The bat chasm** (rock): Gigantic round sinkhole seen from below, a column of bats spiralling into daylight, dangling vines, a small jungle on the rubble cone, dripping limestone fangs.
- **The witch's stilts** (leather): Round hut of stitched hides raised on three crooked stilts above a marsh, smoke from a horn chimney, jars of eyes, hanging dolls, toads.
- **The terracotta army** (earth): Excavated trench holding endless ranks of life-size clay warriors, traces of pink and green paint, some toppled and headless, clay horses, dirt ramps, oil torches.
- **The sea stack shrine** (rock): Needle of dark rock standing alone in crashing waves, a tiny red-roofed shrine on top, iron chain ladder, puffins, a bronze gong, swirling spray.
- **The rice terraces** (water): Mountainside of curving flooded terraces reflecting a pink dawn, narrow mud banks, bright green seedlings, a wallowing black buffalo, a bamboo water hammer.
- **The cloud pass** (snow): Narrow saddle between two fanged white summits above a sea of cloud, stone cairns wearing horned skulls, frozen flags, a buried sled, blowing snow.
- **The marble quarry** (marble): Dazzling white quarry cut in giant square steps, a half-freed colossus lying in the rock, wedges in drilled lines, ox sledges, a milky green pool.
- **The drowned village** (water): Church steeple and chimney tops poking from a still grey lake, a bell hanging just above the surface, drifting cradle, dead trees, a road entering the water.
- **The wyvern ledge** (bone): High cliff shelf with a nest of cattle bones and bent lances, three speckled eggs big as barrels, shed green scales, claw-raked rock, dizzying drop.
- **The mirror tarn** (water): Perfectly round black mountain tarn under scree slopes, a sword hilt rising from its centre, a ring of white pebbles, one twisted rowan with red berries.
- **The vine ziggurat** (stone): Steep stepped pyramid choked by jungle creepers, jaguar heads along the stair, a dark doorway at the summit, bright parrots, a stained round sacrifice stone.
- **The gull cliffs** (rock): Layered red sandstone sea cliffs streaked white by thousands of nesting gulls, egg baskets on long ropes, a collapsed watch hut, green waves booming in caves.
- **The wheat sea** (plants): Ripe golden wheat stretching flat to every horizon, flattened into one huge strange spiral, a straw giant bound with red cords, scythes, towering storm clouds.
- **The salt mine chapel** (salt): Underground chapel carved wholly from grey-pink rock salt, salt-crystal chandeliers, carved saints worn smooth by licking, a brine pool, glittering steps, votive candles.
- **The mammoth steppe** (snow): Windswept white steppe with a hut framed in curved mammoth tusks, shaggy hide roof, drying fish racks, a painted skull post, green lights in the sky.
- **The wasp cliffs** (paper): Overhanging cliff hung with giant grey paper wasp nests, swirled layers like marbled pages, dark entrance holes, fallen torn combs, smoke pots, gnawed horse skeleton.
- **The siege ruins** (brick): Shattered purple-brown brick city wall with a vast breach, a burnt siege tower leaning on it, zigzag trenches, stone shot embedded in masonry, wild roses.

## Town and road


### Town and road (58)

- **The flower market** (plants): Town square flooded with buckets of tulips, sunflowers and lilies, striped yellow stalls, loose petals over cobbles, a stone horse fountain.
- **The canal quay** (water): Canal lined by narrow pink, mint and cream houses, flat barges stacked with melons, a swing bridge, striped mooring poles, steps into the water.
- **The courtroom** (wood): Steep courtroom panelled in black oak, an iron-barred dock in the middle, a judge's bench high as a pulpit, huge gold scales, rising benches.
- **The opera house** (cloth): Horseshoe theatre with five tiers of red velvet boxes, gilt cherubs, a painted curtain of clouds, an orchestra pit, rows of empty seats.
- **The bank vault** (metal): Domed strongroom of polished steel, a round door wider than a wagon standing open, gold bars in pyramids, numbered boxes, a coin scale.
- **The border post** (sand): Black and yellow barrier pole across a road of white sand, a tiny domed sentry box, two rival flags, opened trunks on a customs table.
- **The cable ferry** (water): Flat ferry on a wide brown river, a thick guide rope running bank to bank, a painted cow-head prow, a bell post, tall reeds.
- **The lamp-makers' alley** (glass): Narrow stepped alley hung overhead with hundreds of coloured glass lamps, red, blue and amber, copper frames, small open workshops, mosaic signs.
- **The dye vats** (earth): Honeycomb of round clay vats filled with red, yellow, white and indigo dye, narrow mud rims between them, wet hides over the parapets.
- **The printing house** (paper): Attic crossed by strings of drying printed sheets, two tall screw presses, slanted trays of lead letters, ink rollers, paper reams to the ceiling.
- **The gabled square** (brick): Square of tall dark-red brick houses with white stepped gables, a clock with moving knights, a stone market cross, red cobbles.
- **The shanty hill** (metal): Steep hillside of shacks built from scrap tin and old doors, patches of turquoise paint, crooked ladders, water barrels, stovepipes.
- **The sleeping saint** (rock): Giant reclining saint carved from a brown roadside cliff, marigold garlands, coins heaped in the open palm, moss-green feet, a narrow road.
- **The house bridge** (plaster): River bridge crowded with tall crooked plaster houses in ochre and white, upper floors hanging over the water, hoists, shop signs, a tunnel street.
- **The pass halt** (snow): Coach halt between black peaks, a stone hut buried to its eaves in snow, red-tipped marker poles, a sled coach, dog kennels.
- **The mudbrick gate** (earth): Tapering ochre mudbrick gate towers bristling with palm poles, clay water spouts, a small cobalt door, heaped striped melons, donkey panniers.
- **The salt wharf** (crystal): Tall white salt pyramids on a long grey quay, glittering crusts on ropes and posts, wide scoops, weighing tripods, flat black barges.
- **The throne room** (marble): Long palace hall of white and gold marble, a steep stair to a winged throne, malachite urns, tall candle trees, a blue runner carpet.
- **The schoolroom** (plaster): Low cream-walled schoolroom, an animal alphabet painted round the top, tiny benches, black slates, a stuffed owl, an abacus, apples on a desk.
- **The covered bridge** (wood): Long roofed footbridge with diamond lattice sides painted red, worn planks, swallow nests in the rafters, river glinting through the gaps.
- **The spice bazaar** (cloth): Vaulted market lane under patterned carpets, cones of red, yellow and green spice in brass bowls, hanging dried peppers, hand scales, shafts of dusty light.
- **The harbour chain** (metal): Crescent harbour closed by a colossal rusty chain between two squat towers, links draped in weed, red-sailed galleys, a bronze sea-god, stacked amphorae.
- **The great lighthouse** (marble): Three-tiered white lighthouse on a wave-beaten rock, roaring fire in its crown, polished bronze reflector, spiral outer ramp, stone tritons blowing shells.
- **The stilt market** (water): Floating market of slim boats heaped with mangoes, limes and orchids between bamboo stilt houses, paper parasols, steaming noodle pots, green lagoon water.
- **The paper lantern inn** (paper): Quiet inn of sliding white paper walls glowing from within, straw mats, a low black lacquer table, a sunken hearth, a crane scroll, garden beyond.
- **The longhouse hall** (wood): Smoky hall shaped like an upturned ship, dragon-carved posts, a long central fire trench, round painted shields, drinking horns, white bearskins on broad benches.
- **The whalebone inn** (bone): Low turf-roofed coastal inn entered through a whale's jawbones, walls of packed vertebrae, a seal-oil lamp in the window, net floats, smoked eels.
- **The sunken court** (stone): Vast inverted stepped well of amber sandstone, thousands of crisscross stairs descending to a green square pool, carved elephants, marigolds afloat, tiny shaded balconies.
- **The glassblowers' isle** (glass): Furnace hall with three round glowing mouths, long pipes tipped with molten orange bulbs, shelves of cobalt swans and goblets, crunching shards, dripping buckets.
- **The felt tent court** (cloth): Huge round white felt tent, orange lattice frame, a smoke ring of sky overhead, layered red rugs, horsehair standards, a silver milk-tree fountain.
- **The bull ring** (sand): Bright yellow sand circle enclosed by blood-red barriers, white double arcades rising in tiers, a broken lance, dropped roses, a black bull in the gate.
- **The monkey temple** (rock): Temple carved downward from a single mass of dark rock, rows of stone monkeys, butter lamps on ledges, vermilion powder, real monkeys stealing bananas.
- **The apothecary shop** (glass): Snug shop lined with hundreds of labelled glass jars, leeches, roots and snakes inside, tiny drawers, a brass mortar, a stuffed pelican, green window light.
- **The bookbinders' row** (leather): Crooked covered lane where walls are stacked with red, green and blue leather books, gilding tools on small stoves, hanging calfskins, a giant open atlas.
- **The cathedral nave** (stone): Immense pale nave with branching pillars like trees, one great rose window, a forest of candles, a swinging silver censer, carved tomb knights, ringing emptiness.
- **The slave market** (marble): Cold grey marble square with a raised auction block, empty shackles bolted in rows, bronze tally boards, a veiled justice statue, rain in the gutters.
- **The porcelain pagoda** (tile): Nine-storey octagonal pagoda faced in white and green porcelain, upturned eaves hung with tiny bells, bronze cranes, incense cauldron, pink plum blossom.
- **The cliff monastery** (plaster): White and maroon monastery clinging to a bare cliff, tapering black-framed windows, golden roof finials, rows of brass prayer wheels, long horns on a terrace.
- **The cave town** (rock): Pale cone-shaped rock spires hollowed into homes, round doors at many heights, pigeon holes, knotted ropes, apricots drying on flat ledges, coloured rugs airing.
- **The fish hall** (tile): Echoing market hall of sea-green tiles, crushed ice under silver tuna and red lobsters, a swordfish on hooks, wet floors, brass weights, hungry cats.
- **The gambling barge** (cloth): Low river barge hung with plum silk curtains, round card tables, towers of ivory counters, a spinning fortune wheel, a tiger on a gold chain.
- **The toll tunnel** (brick): Mountain road swallowed by a horseshoe brick arch shaped as a screaming face, coin chute in its tongue, striped barrier, hanging lanterns, weathered warning plaques.
- **The executioner's square** (stone): Circular square of wet black cobbles around a high granite scaffold, a notched block, a huge axe under canvas, iron head-spikes, shuttered windows on all sides.
- **The university theatre** (marble): Steep oval anatomy theatre with narrow standing rings, a white marble table at the bottom, a wired skeleton, trays of saws, a skylight, wax models.
- **The turf inn** (earth): Roadside inn half buried in a green hill, grass roof with a grazing goat, round yellow windows, a boot-shaped sign, benches of cut sod, crooked chimney.
- **The sun temple** (metal): Round temple plated in beaten gold, a huge rayed sun face above the altar, a fire bowl, obsidian knives, maize offerings, a blinding beam through the roof.
- **The snake shrine** (plaster): Lemon-yellow shrine with coiled plaster serpents winding up every pillar, live green snakes among milk saucers, eggs in baskets, brass bells, curling incense smoke.
- **The salt road caravanserai** (brick): Square desert courtyard of patterned tan brick with two storeys of pointed arches, kneeling camels, grey salt slabs roped in pairs, a central raised water tank.
- **The shipyard cradle** (wood): Half-built warship towering on its slip, pale curved ribs against the sky, steaming plank boxes, caulking pots, a giant unpainted eagle figurehead, shavings underfoot.
- **The mask maker's shop** (paper): Dark little shop walled with staring paper-pulp masks, gilded suns, demons, plague beaks and foxes, peacock feathers, glue pots, a half-painted face on a stand.
- **The winter fair** (ice): Fair pitched on a frozen city river, candy-striped booths, an ice slide, a roasting ox on an iron plate, skates for hire, trapped ships, bonfires.
- **The amber merchant** (crystal): Narrow shop panelled in glowing amber, insects and a tiny frog trapped in polished lumps, magnifying lenses, black velvet trays, honey-coloured candlelight, a locked iron grille.
- **The hanging gardens** (plants): Stacked palace terraces overflowing with jasmine, pomegranate and trailing wisteria, blue-glazed retaining walls with golden lions, bucket-chain waterwheel, peacocks, thin falling streams.
- **The leper gate** (plaster): Small peeling grey side gate outside a town wall, a begging-bowl shelf, wooden clappers on strings, a lime-filled trough, faded angel mural, barred squint window.
- **The siege camp** (leather): Orderly war camp of black leather pavilions in a muddy grid, sharpened palisade, stacked pikes, a red command tent, a covered ram with an iron wolf head.
- **The moon bridge** (marble): Steep half-circle white bridge forming a full moon with its reflection, carved lotus posts, pink water lilies, weeping willows, a little lacquered pleasure boat.
- **The duelling cloister** (stone): Square green-stone cloister around a chalked duelling circle, twisted twin columns, racks of thin rapiers, a surgeon's basin, sword cuts in the pillars, orange trees.
- **The gem cutters' vault** (crystal): Low blue-domed cellar with foot-driven grinding wheels, heaps of rough rubies and emeralds, water-globe lamps scattering sparks, tiny tweezers, a three-lock iron chest.

## The world: faction homes


### Faction homes (9)

- **The Wolfkin' home**: A ring of fur-hung lodges around a great bonfire among snowy pines.
- **The Northerners' home**: A Nordic longhouse town of dark timber and snowy roofs beside a frozen fjord.
- **The Elves' home**: A city of pale towers grown into giant trees.
- **The Westerners' home**: A European walled city with a stone castle on a hill.
- **The Dragonkin' home**: A fortress carved into a volcano, with lava falls.
- **The Easterners' home**: A Japanese castle town with curved tiled roofs beside a wide river.
- **The Orcs' home**: A sprawling war camp of hide tents and spiked palisades.
- **The Southerners' home**: A tropical harbour town of white domes and stilt houses, boats in the bay.
- **The Catfolk' home**: A domed oasis city of sandstone and silk awnings.

## Battle locations (one per combat location)


### Caves / Undercity (36)

- **The warrens** (earth): Earthen tunnels dug under a hill, glowing mushroom beds, rope bridges over dark pits, hide tents, skull totems, torn red banners, a spiked log palisade around a torchlit war camp. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The blood cellars** (brick): Vaulted brick wine cellars, oak casks and coffins stacked together in the racks, blood-red candles dripping on stone, black banners, a castle throne hall opening beneath the vault. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The catacombs** (bone): Narrow catacomb tunnels lined with stacked bones, skulls in every niche, broken grave markers, rusted shields, green grave-light, a necromancer's earthen barrow at the far end. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The flooded mine** (rock): A collapsed mine gallery of wet black rock and timber props, dark water with lamps glowing beneath, toppled candles, frost on the stone, a drowned manor's doorway in the deep. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The deep mine** (brass): A deep rock mine with iron rails and ore carts, brass gears and copper steam pipes, scorch marks on the walls, broken brass automatons, a clockwork foundry glowing under lanterns. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The carved underhall** (stone): A grey stone underhall lined with cracked guardian statues, empty plinths, stone rubble on the floor, carved ward circles on pillars, a statue-crowned tower rising at the far end. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The holy grotto** (stone): A mossy limestone grotto around an underground spring, carved totem poles, offerings on rock ledges, antlers hung in root-tangled trees, glowing wisps of light, a small sacred grove shrine. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The sewers** (brick): Brick sewer tunnels and cisterns with shallow drain water, dripping green ooze, glistening pools, dissolved bones, acid-eaten wooden planks, a dripping sinkhole opening in the vault. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The red depths** (basalt): Low basalt galleries glowing red, hellfire braziers, heavy chains on the walls, charred ground, red sigils carved in the rock, a lava channel leading to a burning rift. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The temple under the town** (stone): A hidden temple beneath town cellars, plastered stone walls, rings of candles, chalk ritual circles on flagstones, robed straw effigies, a stone altar under a dark idol. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The breathing deep** (stone): A wet cavern of warped black stone, tentacles curling from cracks, staring eyes set in the rock, violet glow on still water, a drowned altar half-sunk in a pool. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The thrall mines** (rock): Mine tunnels of rough rock with timber props, deserted guard posts, empty armour stood upright, threads of dark light in the air, a stranger's sigil carved on the walls. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The siege tunnels** (earth): Timbered siege tunnels under city walls, earth and plank galleries, rows of tents, a stake palisade, company banners, weapon racks, a command tent in a fort courtyard. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The painted caves** (rock): Ochre-painted cave walls of hunts and handprints, hide huts, bone fetishes, war drums, painted poles, a firelit chieftain's longhall of timber and hide. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The dungeons** (stone): Stone dungeon cells and racks under the city, iron gibbets, holy banners, a heap of burned books, ash-black pyres in a walled chapter house yard. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The web caves** (silk): Earthen tunnels choked with white webs, egg sacs on the walls, dry husks, burrow holes, silk cocoons, a huge hive mound of mud and silk. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The fungal caverns** (plants): A cavern forest of glowing mushrooms as big as trees, hanging vines, giant blooms, drifting spore clouds, thorn walls, a heart-tree in an overgrown garden. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The underground sea** (water): A dark underground lake beneath rock, black shingle shore, hanging nets, shell totems, wrecked boats, tide pools, a tide grotto with a pink coral shrine. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The great den** (rock): A low limestone cave in grassy hills, packed earth floor strewn with gnawed bones and skulls, deep claw gouges on the rock walls, trampled bedding of straw and fur, tracks in mud. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The hoard cavern** (gold): A vast cavern of scorched black basalt, a heaped hoard of gold coins and goblets glinting, huge claw furrows in the rock, crude kobold huts of hide and bone beside a glowing lava crack. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The smugglers' caves** (rock): A sea cave tunnel of wet grey rock, stacked wooden crates and barrels, a plank landing stage over dark water, canvas lean-tos, heaped loot, a rope hoist, a smoky cookfire. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The empty mine** (timber): An abandoned mine gallery of brown rock braced with timber props, ore carts still loaded on rails, picks and lanterns dropped on the floor, deep claw marks on the props, low mist pooling. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The thrall mines** (iron): Deep mine tunnels of raw grey rock, iron rails with ore carts, barred cage wagons, iron collars hung on a peg rack, a chain of empty manacles, an auction block of rough planks under torches. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The thimble tunnels** (limestone): Tall vertical galleries cut in pink limestone, stacked ledges hung with plum silk bags and bolts of cloth, brass spindles set in the floor, silver thimble caps, an upside-down stone stair overhead. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: an inverted stair of pink limestone above a weighing nook.*
- **The blind noon cistern** (stone): A buried white stone shrine, one pale shaft of light falling from a high unreachable opening onto a huge clouded lens, white stone dishes, glittering mica fronds, scalloped rings carved into the walls. *Holders: Celestials. Spots: 12 rooms; lair: a court below an immense pale lens.*
- **The iron debt stacks** (bronze): A maze of cracked yellow sulphur pillars, walls of black bronze drawers with red key tabs, soot-white wax seals, massive iron lock wheels beneath a broken bronze fan, red-glowing braziers. *Holders: Devils. Spots: 12 rooms; lair: a row of massive lock wheels beneath a broken bronze fan.*
- **The green-copper lung** (copper): A low volcanic duct foundry, long green copper vent fins, hexagonal leather-and-bronze bellows, glowing green glass smelt lenses, split vent stones breathing heat, a louvered bronze forge chamber beyond. *Holders: Dragon Throne. Spots: 12 rooms; lair: a vast louvered bronze forge chamber with an empty floor below its lung.*
- **The porcelain rain galleries** (porcelain): An underground cistern workshop, glossy black lacquer drain doors, shelves of blue-and-white glazed porcelain catch cups, blue woven wading mats on wet tile, a huge dry porcelain cup hanging over a rotunda. *Holders: Eastern Empire. Spots: 12 rooms; lair: a glazed cistern rotunda under a huge dry hanging cup.*
- **The milkroot undergarden** (root): An underground grove around an enormous smooth white taproot, pale root terraces ringing a still pool, silver moss threading the earthen walls, living wicker gates, cream bark cups, hanging lanterns. *Holders: Elven Woods. Spots: 12 rooms; lair: a ring of white root terraces around a smooth water eye.*
- **The cast-bone ossuary** (clay): A buried mortuary works of pale grey stone, rows of niches holding identical pale clay figure casts, half-mask casts and buff ceramic vertebrae on slumped white kiln racks, a giant unfinished head mould. *Holders: Golems. Spots: 12 rooms; lair: an unfinished giant head mould faces a stepped clay drying court.*
- **The whalebone cold dock** (ice): A tide cave of blue-grey rock and ice, giant whalebone ribs arching overhead, a longboat resting in a timber cradle, low pine sledges, pots of fresh black pitch, icy water reflecting the roof. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a beached longboat cradle under reflected ice.*
- **The salting stone warren** (salt): A warren of small dugout sheds in white chalk, a broad salt terrace below blocky timber cutting scaffolds, oak salt spades, red ash wedges, yellow tusk hooks hung from the beams. *Holders: Orc Horde. Spots: 12 rooms; lair: a broad salt terrace below blocky wooden cutting scaffolds.*
- **The tortoise bilge caves** (tar): A brackish sea cave of black rock, an immense turtle-shaped half hull of dark shell-like planks, brass bilge fittings, salvage crates bound in tarred rope, shallow green water between stone teeth. *Holders: Southern Isles. Spots: 12 rooms; lair: an immense half hull cupped over black rock.*
- **The chalk sapper courts** (chalk): A buried training ground cut in white chalk, a ruled grid of square chalk marks on floor and walls, scarlet pegs, copper screw posts, a mock wooden sally port gate, wooden cutout targets. *Holders: Western Kingdom. Spots: 12 rooms; lair: an open mock sally port below a carved white grid.*
- **The basalt sleeping rings** (basalt): A dark basalt cave of interlocked round chambers ringed with black stone, warm bark shelves holding bowls, stands of antler plates, unfurled blue wool wraps, a low fire in a hearth pit. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a shadowy rounded den below interlocked black basalt circles.*
- **The wax urn galleries** (copper): A pale wet stone burial vault beside a drainage channel, stepped shelves of dented copper urns, giant tarnished urns flanking steps, drips of brown mortuary wax, notched split wooden plaques, candles. *Holders: Zombies. Spots: 12 rooms; lair: a stepped vault framed by enormous tarnished urns.*

### Mountains / Frozen North (36)

- **The pass stockade** (wood): A high rocky mountain pass crossed by a spiked log wall with horn-hung towers, hide tents crowded behind it, skull totems on tall poles and torn red banners on stakes. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The ice palace** (ice): A vast hall carved from blue glacier ice, frozen black banners along the walls, a row of dark coffins, blood-red candles burning, an ice throne raised on a stepped dais. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The frozen battlefield** (bone): A snowy tundra field of half-buried bones, rusted shields and broken grave markers, a low earthen barrow mound with a stone doorway, green grave-light glowing from its mouth. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The lost camp** (canvas): A camp of frost-stiff canvas tents on lake ice, toppled candles in the snow, cold mist and faint pale lights drifting, a dark timber lodge with frosted stone steps on the shore. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The sealed gate** (bronze): A mountain terrace before an enormous riveted bronze door set in grey rock, brass steam pipes along the cliff, scorch marks, slag heaps and broken metal guardian statues fallen in rows. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The carved cliffs** (stone): A deep stone gorge with huge faces carved into its cliffs, cracked statues and empty plinths on ledges, a sagging rope bridge, rubble scree, and a statue-crowned stone tower above. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The peak shrine** (cloth): A rocky summit strung with faded prayer flags, a stone cairn, carved totem poles, offerings and butter lamps on a ledge, a small pine grove shrine with antlers hung in branches. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The ice crevasse** (ice): A deep blue glacier crevasse with sheer ice walls, glistening green ooze pools on its floor, slime dripping from ledges, dissolved bones and the acid-eaten timbers of a ladder. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The volcano** (obsidian): A volcanic caldera of black rock and obsidian, rivers of glowing lava, iron chains strung across, hellfire braziers, charred ground marked with red sigils, a burning rift splitting the floor. *Holders: Demons. Spots: 13 rooms; lair: a burning rift to below.*
- **The summit cairn** (stone): A snowy peak with stone cairns heaped with offerings, rings of candles in the snow, ritual circles cut into the ice, a row of robed straw effigies, a rough stone altar. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The impossible peak** (rock): A warped mountain path looping past a domed stone observatory, cracked rock leaking violet glow, tentacles curling from fissures, carved staring eyes, a drowned altar in a still pool. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The pilgrim road** (iron): A long mountain road climbing in switchbacks past deserted wooden posts, empty iron armour propped upright, threads of dark light strung between rocks, a stranger's sigil carved on a stone gate. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The border wall** (stone): A grey stone wall across a mountain pass, rows of canvas tents behind a timber palisade, company banners on poles, racks of spears and halberds, a large command tent within a fort. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The frost camp** (bone): A tundra hunting camp of hide huts on sea ice, huge whale ribs as tent poles and a towering arch, painted poles, bone fetishes hung on cords, big hide war drums. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The penitents' road** (timber): A mountain road lined with small stone shrines, timber gibbets at the bends, pyres of stacked logs, heaps of burned books, holy white-and-gold banners, a fortified stone chapter house. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The nest cliffs** (paper): Grey rock cliffs hung with house-sized papery nests, thick webs across gullies, pale egg sacs clustered in hollows, empty husks underfoot, a great earthen hive mound riddled with burrows. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The frost-bloom slopes** (crystal): Snowy mountain slopes sprouting glittering crystal flowers, giant pale blooms, thick vines over a ruined stone garden wall, thorn hedges, drifting spore clouds, a massive gnarled heart-tree. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The frozen fjord** (shell): A frozen fjord with round holes cut in the sea ice, fishing nets on wooden racks, wrecked boats locked in ice, shell totems, tide pools, a sea grotto with a coral shrine. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The snow wastes** (snow): Open snow wastes crossed by huge tracks, claw-marked pines, gnawed bones scattered across the drifts, a dark cave den gaping in a snowdrift, mammoth tusks jutting nearby. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The scorched peak** (gold): A scorched black mountainside of burned rock, ramshackle kobold huts, gigantic claw gouges in the cliffs, gold coins glinting in the scree, a summit roost heaped high with gold. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The toll pass** (timber): A narrow mountain road barred by a timber toll barrier, ragged canvas lean-tos, heaped loot sacks and chests, a cookfire on a rock ledge, posters of sketched faces nailed to a post. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The empty pass** (snow): A bare tundra pass where footprints in the snow simply stop, an empty camp of collapsed tents, deep claw marks on boulders, low mist, a dark ice cave mouth. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The frozen quarry** (iron): A snowbound stone quarry of cut grey rock faces and spoil heaps, iron-barred cage wagons, collars on a peg rack, a chained line of empty manacles, a ledger table, a wooden auction block. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The glove pass** (soapstone): A cold mountain pass of rock switchback shelves stacked with reed-cuffed cargo bales, indigo quilt bands hung as windbreaks, soapstone discs in trays, a wind-funnel hall beneath a rock fin. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a wind funnel auction hall under a loose rock fin.*
- **The mirror ascent** (ice): A white stone ledge beside a sheer blue icefall, mica petals scattered on packed snow, hammered silver reflector horns on poles, white felt sun pennants, a petalled reflector bowl glinting under curled ice. *Holders: Celestials. Spots: 12 rooms; lair: a petalled reflector bowl beneath a curled icefall.*
- **The red frost lien** (bronze): A narrow scree path between cold bronze toll posts hung with dark bronze ribbons and scarlet wax tabs, iron pledge wheels on stakes, a red-wax lien pole leaning under grey rock. *Holders: Devils. Spots: 12 rooms; lair: a red-wax lien pole court wedged beneath scree.*
- **The hotstone crown** (stone): A high foundry keep of black stone above steaming cooling basins, ruby slag scree on the slopes, octagonal crucibles beside a copper-capped road, a round stone bakehouse glowing at its forge mouth. *Holders: Dragon Throne. Spots: 12 rooms; lair: a circular stone bakehouse with a glowing forge mouth below a cut peak.*
- **The frost-screen terraces** (timber): Cantilevered timber rice stores on a snowy spur, black timber screens and indigo roofing tags, hexagonal grain bins in a row, a hexagonal granary terrace hung between white quartz outcrops. *Holders: Eastern Empire. Spots: 12 rooms; lair: a striking hexagonal granary terrace hung between quartz outcrops.*
- **The juniper cliff-garden** (rock): Terraced juniper hedges bent across a sheer red rock ridge, rosehip bands stapled on grafted trunks, plaited twig tracers, a carved stone amphitheatre wrapped in huge evergreen roots. *Holders: Elven Woods. Spots: 12 rooms; lair: a grafted stone amphitheatre embracing huge evergreen roots.*
- **The iron snowmelt pit** (iron): A deep grey quarry pit with snowmelt hardening basins, flat iron masks on racks, half-shaped snow bricks and iron boot forms, a ring of upright cast-iron moulds around a casting platform. *Holders: Golems. Spots: 12 rooms; lair: a deep casting platform before a ring of upright iron moulds.*
- **The snowbound skerry road** (pine): A snowy porter fortress of grey stone and pine on an icebound island shoulder, carved whalebone markers, blue-grey furs on racks, pine sled runners pinned to walls, a white slat watchtower. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a snowy couloir before a white slat watch tower.*
- **The mule flintcut** (flint): A broken mountain road cut through pale flint cliffs, split flint stacked on rawhide pallets, tusk-tied rope guides along the edge, a flat raised path through a deep flint-cut wound. *Holders: Orc Horde. Spots: 12 rooms; lair: a flat raised path through an old flint-cut wound in the cliff.*
- **The wreckmast saddle** (timber): A high snowbound portage stacked with stranded ship spars and coiled rope, pale sailcloth flags, brass belaying pegs in the timbers, a beached mast gateway balanced across granite shoulder rocks. *Holders: Southern Isles. Spots: 12 rooms; lair: a beached mast gateway balanced across granite shoulder rocks.*
- **The bent stag hostel** (timber): A steep A-frame timber hunting hostel above staggered stone paving, red stag cloth hung from the beams, cast brass spurs on hooks, white slate pegs, a carved bent stag head over the door. *Holders: Western Kingdom. Spots: 12 rooms; lair: a sharp A-frame hostel head looking onto staggered paving.*
- **The howl breaks** (rock): A cold boulder labyrinth of grey granite with snowy hunting shelves, blue chalk track marks on the rock, split antler hoops, loden rawhide windbreaks, a fractured cirque ringed by hide-backed stands. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a fractured cirque ringed with steep hide-backed stands.*
- **The avalanche burial chairs** (snow): A rescue road across a white tundra runout, folded snow shovels and ice-packed canvas stretchers abandoned, red prayer ties on stakes, a row of huge carved stone wind chairs at the slide's edge. *Holders: Zombies. Spots: 12 rooms; lair: a row of huge carved wind chairs at a runout's edge.*

### Otherworld (36)

- **The mushroom wild** (fungus): A forest of giant glowing toadstools in blue and green, spongy moss ground, gill-lit hollows, a spiked log palisade, hide tents, skull totems on poles, torn red banners. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The red-moon ballroom** (marble): A vast ballroom of black marble and gilt, a red moon through tall windows, blood-red candles in chandeliers, black banners, discarded masks on the floor, an open coffin beside the grand staircase. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The grey shore** (bone): A grey ash beach by a black sea, bone piles along the tideline, broken grave markers in the dunes, rusted shields half-buried, green grave-lights, a beached black ship hull. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The Veil** (frost): A grey frosted causeway into cold mist, drifting pale lights, toppled candles on frost-covered flagstones, a hoarfrost-white stone manor beyond with dark windows. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The great clock** (brass): A vast brass interior of huge turning gears and swinging pendulums, copper steam pipes along iron walls, scorch marks, broken clockwork automatons slumped in heaps, a glowing foundry crucible. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The petrified realm** (stone): A grey world of petrified stone: stone trees, cracked statues, empty plinths along a rubble road, carved ward symbols on walls, a tall tower crowned with statues. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The spirit tree** (plants): A mossy forest floor of giant glowing roots beneath a vast luminous tree, carved totem poles, antlers hung in branches, offering bowls of berries and pale-green wisps over leaf litter. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The primordial sea** (slime): A grey shingle shore under a green sky, glistening green ooze pools dripping over dissolved white bones, acid-eaten wooden posts and a broken raft half-sunk in translucent jelly. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The Abyss** (rock): Narrow black basalt ledges over an endless fiery drop, iron hellfire braziers, heavy hanging chains, charred cracked ground and glowing red sigils carved into the rock. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The dreaming god** (stone): Pale mountain stone terraces floating in a sky full of staring eyes, rings of tall wax candles, chalk ritual circles, robed straw effigies and a draped stone altar. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **Beyond the stars** (stone): Frost-rimed floating stone islands in a black void, warped twisting rock lit violet, pale tentacles pushing from cracks, staring eyes in the stone and a drowned altar in dark water. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The puppet stage** (wood): A wooden theatre stage set with a painted forest backdrop, threads of dark light hanging from above, empty plate armour on stands, abandoned guard posts and red velvet curtains bearing a stranger's sigil. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The endless war** (earth): A trampled limbo plain of grey mud and grass, rows of canvas tents, a sharpened log palisade, tattered company banners, weapon racks of pikes and muskets, and a distant timber fort. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The ancestors' hunting grounds** (hide): Golden savanna grass under a vast spirit sky, round hide huts, painted wooden poles, bone fetishes hung on cords, hide war drums and a long timber chieftain's hall with antler gables. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The white heaven** (marble): Blinding white marble cloisters on cloud-wrapped mountain peaks, stacked pyres of black wood, iron gibbets, white-and-gold holy banners and charred book pages scattered on pale flagstones. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The hive world** (wax): Towering yellow wax hive towers in steaming jungle, hexagonal honeycomb walls, thick white webs strung between giant leaves, clustered glistening egg sacs, empty brown husks and burrow holes in red earth. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The fey garden** (plants): An overgrown fey garden of green lawns and marble fountains, coiling vines, giant fleshy blooms, drifting yellow spore clouds, thorn hedge walls and man-sized seed pods hanging from a gnarled heart-tree. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The deep** (coral): A dark abyssal seabed of black sand and coral, swaying kelp, glowing blue fish lights, tangled rope nets, shell totem poles, rotten wrecked boat hulls and still tide pools in rock. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The primal wilds** (earth): A sun-baked savanna under a huge blazing sun, tall dry grass, giant ferns, claw-scarred tree trunks, scattered gnawed bones, deep tracks in cracked earth and a rocky den mouth. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The sky isles** (rock): Floating rocky islands in open sky, scorched black stone, ramshackle kobold huts of scrap and hide, huge claw gouges in cliffs, iron chain bridges and glints of gold coins in scree. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The stolen market** (cloth): A lantern-hung forest road winding between fey market stalls, patched canvas lean-tos, heaped piles of stolen loot, pinned wanted posters showing only sketched faces, and a smoky cookfire on trampled earth. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The blank** (mist): A flat pale plain fading into white mist, half-drawn trees and outline houses without walls, an empty camp of cold ashes and bare tent poles, and deep claw marks on grey rocks. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The demon bazaar** (iron): A desert bazaar of red sand under a strange violet sky, iron cage wagons, a peg rack of iron collars, a chained line of empty manacles and a ledger table with a blank price board. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The house of second reflections** (glass): A sand-coloured exchange hall of freestanding striped folding mirrors with copper sunburst borders, blank paper tickets strung on rails, sandstone floors and a long cashier booth reflected twice in a fan of mirrors. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a long casino cashier booth where a fan of mirrors reflects a second booth.*
- **The horizon of wings** (stone): A high pale stone watch platform on mountain peaks, enormous radial folded stone wings like fan vanes, gold sunrise plates, sealed bronze horizon walls and still pools reflecting one unchanging sunrise. *Holders: Celestials. Spots: 12 rooms; lair: a high watch platform with an enormous radial set of folded stone wings.*
- **The court of unwritten years** (clay): A volcanic courthouse of black basalt and red stone, hanging clay month tiles, unnumbered iron calendars in iron frames, long red notary cords strung across a judicial gallery and a dark throne. *Holders: Devils. Spots: 12 rooms; lair: a judicial gallery surrounded by serried calendars moving backward through an iron frame.*
- **The bellows of noon** (brass): A volcanic forge-hall of brass and red rock, scarlet bellows fins, banded clay model planets on brass meridian rings, heaps of alloy tribute and an immense glowing brass armillary sun overhead. *Holders: Dragon Throne. Spots: 12 rooms; lair: an immense armillary sun over alloy tribute and the priest-captain's shade.*
- **The pavilion of suspended rain** (porcelain): A blue-glazed porcelain palace above a river, raindrops hanging motionless in the air, ceilings of hanging porcelain droplets, paper flood calendars, black seal rods and a blue silk examination dais. *Holders: Eastern Empire. Spots: 12 rooms; lair: a blue silk examination dais under a ceiling of hanging porcelain raindrops.*
- **The tree of inside seasons** (wood): The hollow interior of an immense living tree, pale spiral branches, amber leaf scales on bark walls, green seed nests, snow on one side and autumn leaves on the other, and an upside-down white-blossomed chair. *Holders: Elven Woods. Spots: 12 rooms; lair: an upside-down chair crowned by snow-white spring blossoms inside the tree.*
- **The quarry of missing shapes** (sandstone): A desert quarry city of pale sandstone with tower-tall cut-out holes shaped like giant bodies, white chalk outlines, empty terracotta frames, bright glowing seams of void and a suspended stone mold. *Holders: Golems. Spots: 12 rooms; lair: a suspended mold showing an empty golem shape as tall as the tower.*
- **The cairns of twice winter** (ice): A snowy tundra valley beneath an upside-down glacier hanging overhead, pale ice keels like ship hulls, stone cairns, knotted rope crowns, doubled drift ridges and a roofless timber jarl's seat. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a roofless jarl's seat beneath two colossal ice keels.*
- **The drumskin horizon** (hide): A stretched yellow savanna ringed by round walls of reddish hide the size of giant drumheads, copper hoop ribs, white chalk-striped drums, split-hide lean-tos and a trophy yard of skulls. *Holders: Orc Horde. Spots: 12 rooms; lair: two facing drum heads enclosing a central trophy yard.*
- **The low moon flotilla** (water): A turquoise lagoon under a huge low pale moon, still water held in arcs and coils overhead, green rope halyards, curved salt planchets, hooked outrigger canoes and a timber capstan court. *Holders: Southern Isles. Spots: 12 rooms; lair: a capstan court sheltering the last hooked canoe under a translucent crescent.*
- **The heraldry inside the shield** (enamel): A painted kingdom of flat geometric enamel hills inside a vast shield, heavy riveted iron rims, huge flat heraldic animal crests, a riveted sun and a mock silver court under a hinged wing. *Holders: Western Kingdom. Spots: 12 rooms; lair: a mock silver court shadowed by a hinged wing of the shield's own heraldic beast.*
- **The wind's empty roosts** (birch): A taiga sky crowded with floating birch roosts drifting close together, pale wing markers on poles, spiral trail ropes strung between perches, stacked trunkless nest rings of woven branches and a low watchperch. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: three stacked nest rings with no trunk and a low chief's watchperch.*
- **The salt funeral loop** (salt): A grey marsh crossed by looping white salt roads and arched torus bridges, shrouds of mirrored cloth, stamped salt medallions, black water, wooden bier wheels and a white dais between overlapping loops. *Holders: Zombies. Spots: 12 rooms; lair: a corpse-callers' dais between two giant overlapping white processional loops.*

### Ruins (36)

- **The junk town** (scrap): Savanna ruin of a fallen city walled with rusted scrap and toppled marble statues; hide tents, skull totems on poles, a spiked log palisade, torn red cloth banners over dry yellow grass. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The old noble quarter** (marble): Ruined stone mansions of a dead city on open plains, ivy on cracked marble facades; black cloth banners, open coffins on broken flagstones, blood-red candles, a dark castle gate beyond. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The necropolis** (stone): A city of grey stone tombs on flat plains, doors standing open; bone piles, broken grave markers, rusted shields in the grass, green grave-light glowing from a low earthen barrow. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The plague city** (plaster): Dead riverside city of plastered houses with empty windows; cold mist on the cobbles, frost on stone sills, toppled candles, drifting pale lights, a black-gated manor by the canal. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The city of gears** (brass): Fallen hillside city of brick and brass, rows of dead iron lamps; scattered brass gears, burst steam pipes, scorch-blackened walls, broken automatons slumped beside a foundry's furnace glow. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The statue plaza** (marble): Wide paved plaza of cracked white marble on plains; empty plinths, toppled broken statues, heaps of stone rubble, carved wards on pillars, a tall tower crowned with stone statues. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The old gods' shrine** (stone): Moss-grown stone shrine stairway climbing through dark cedar forest; carved wooden totem poles, offerings of fruit and bone on flat rocks, antlers hung in branches, small glowing wisps among trees. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The flooded ruins** (stone): Sunken marsh city of green-slicked stone, streets flooded knee-deep; dripping translucent ooze, dissolved bones in glistening pools, acid-eaten timber beams, a dripping sinkhole collapsing at its centre. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The cursed city** (brick): Ruined brick city on black volcanic ground, charred and cracked; hellfire braziers, heavy iron chains strung between walls, glowing red sigils burned into stone, a fiery rift splitting the square. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The reclaimed temple** (stone): Old stone temple nave with weathered columns, half under scaffolding; rings of fresh tallow candles, chalk ritual circles on the flagstones, robed straw effigies, a stone altar draped in dark cloth. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The elder ruins** (basalt): Vast wrong-angled ruins of black basalt high in mountains; leaning pillars, warped carved stone, pale tentacles curling from cracks, carved staring eyes, violet glow seeping from a flooded altar. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The dig site** (sandstone): Desert excavation of a sand-buried ruin, trenches and spoil heaps beside sandstone columns; deserted guard posts, empty armour standing upright, threads of dark light, a stranger's sigil carved on stone. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The dug-in ruins** (earth): Fallen city on open plains cut with earthen trenches and timber revetments; rows of canvas tents, a sharpened log palisade, company banners, racks of pikes and muskets among rubble. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The giants' halls** (stone): Colossal fallen stone halls in the hills, pillars wide as towers, a giant's table overhead; hide huts on the floor, bone fetishes, war drums, painted poles, smoky firelight. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The burned city** (ash): Burned-out stone and timber city on plains, black ash in the streets; tall pyres of stacked faggots, gibbets with iron cages, white-and-gold holy banners, heaps of scorched books. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The mound ruins** (earth): Savanna city swallowed by towering red-earth mounds bursting through stone walls; thick webs between towers, pale egg sacs, empty chitin husks, burrow holes in the paving among dry grass. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The overgrown city** (plants): Fallen stone city drowned in forest growth; walls of thorny vines, giant crimson and violet blooms, drifting yellow spore clouds, cracked glasshouse panes, a huge gnarled heart-tree in an overgrown garden. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The sunken city** (water): Seaside city half under green water, barnacled stone streets and roofs breaking the surface; fishing nets hung between walls, shell totems, wrecked wooden boats, tide pools, a coral-lined grotto. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The den ruins** (stone): Fallen stone city in deep forest, gnawed bones strewn over cracked paving; dens dug under walls, deep claw marks on trees and doors, muddy paw tracks, a cave-like great den. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The razed city** (rock): Razed volcanic city, stone towers melted and slumped like wax, rock scorched black; crude kobold huts of rubble, glints of scattered gold coins, huge claw gouges, a roost on heaped gold. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The outlaw ruins** (stone): Waterside ruin of a stone city turned hideout; patched canvas lean-tos, piles of stolen loot, wanted posters of sketched faces nailed to a post, a smoky cookfire, a quay with rowboats. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The silent ruins** (stone): Silent stone city ruin on flat plains, streets utterly still; an abandoned camp with cold ashes, fresh claw marks on walls, low mist pooling, a dark shape half-seen down an avenue. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The dig of the bound** (sand): Desert dig of a buried sandstone city, trenches and spoil heaps; iron cage wagons, collars on a peg rack, a chained line of empty manacles, a ledger table with a blank price board. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The sunken receipt hall** (stone): Collapsed courthouse of tan stone, walls ribbed with stacked leather ledgers; flat copper cat-shaped weights on brass scales, saffron tally pennants, a great sundial gnomon hung with weighed bundles. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a sundial courtroom where the pawnbroker hangs weighed debts from the gnomon.*
- **The fallen firmament** (marble): Collapsed mountaintop star observatory of white marble and brass; curved meridian bands, split marble wing sculptures, silver lens shutters, a tipped dome hung with a crown of dented golden halos. *Holders: Celestials. Spots: 12 rooms; lair: a horizontal observatory dome with a suspended crown of dented halos.*
- **The ash chancery** (stone): Roofless stone deed office on volcanic ground; scorched wooden filing partitions, oxblood wax bowls, forked iron deed chains, a tilted marble bargaining table inside a surviving iron cage. *Holders: Devils. Spots: 12 rooms; lair: a collapsed archive with a tilted marble bargaining table inside its surviving cage.*
- **The shattered kiln city** (brick): Ruined brickworks on a split volcanic hillside; soot-black clay ribs, rows of old leather bellows, oversized maker stamps pressed into brick, opened kilns ringing a brass furnace throne. *Holders: Dragon Throne. Spots: 12 rooms; lair: a semicircle of opened kilns around the brass furnace throne.*
- **The cracked rain archive** (porcelain): Abandoned riverside school of grey stone and lacquered timber; warped paper aqueduct charts, strings of blue inspection beads, porcelain overflow spouts, a giant bronze rain gauge overturned above. *Holders: Eastern Empire. Spots: 12 rooms; lair: a sheltered survey theater below a giant overturned rain gauge.*
- **The seed aqueduct** (stone): Collapsed stone aqueduct in forest, moss on its arches; carved stone sluice faces, hazel trellises, leaf-framed seedbeds of young saplings, a vaulted headworks lined with seven carved seed stones. *Holders: Elven Woods. Spots: 12 rooms; lair: the channel's vaulted headworks lined with seven carved seed stones.*
- **The pieced colossus** (ceramic): Desert city of giant broken ceramic statues on cracked sand; ceramic finger sections, glazed tally plates, mounds of black joint sand, upright statue halves framing an open earthen casting bed. *Holders: Golems. Spots: 12 rooms; lair: an open earthen casting bed framed by the upright halves of a giant statue.*
- **The burnt moot ship** (wood): A beached ancient ship's hull of carbonized black ribs on frozen tundra, whale-rib benches along its gutted deck, blue pennons, and a rebuilt grey stone voting ring behind the raked prow. *Holders: Northern Jarldom. Spots: 12 rooms; lair: the raked prow with a rebuilt stone voting ring at its back.*
- **The toppled racecourse** (earth): A long oval chariot track of red packed earth in savanna grass, toppled stone stands, painted lap stones, bundled axles, flaked zebra-hide shields, and a broken stone finish arch over yoke benches. *Holders: Orc Horde. Spots: 12 rooms; lair: the broken finish arch over a high bench of tribute yokes.*
- **The stranded bell port** (bronze): A stranded harbor district of salt-crusted stone quays above dry cracked seabed, bronze bell frames, scallop-marked walls, shorn sail fringes, and a huge split sea bell amid recovered cargo crates. *Holders: Southern Isles. Spots: 12 rooms; lair: the old tidal signal court with a huge split sea bell and recovered cargo.*
- **The stone siege nursery** (stone): A ruined hillside military school of pale cut stone, chipped miniature castle walls on long tables, iron footbridge models, arrow-scored plaques, and tiered stone auditorium seats behind a crumpled model gatehouse. *Holders: Western Kingdom. Spots: 12 rooms; lair: an old training auditorium behind a crumpled miniature gatehouse.*
- **The mute echo towers** (basalt): Abandoned round basalt signal towers among taiga pines, empty basalt sound horns jutting from walls, birch hawk perches, charcoal wing marks, and a painted migration map on the last whole ring wall. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: the last whole signal ring guarding a painted migration map.*
- **The bleached infirmary** (plaster): A derelict whitewashed plaster hospital ward on the plains, rows of iron cots with bleached linen, broken partition screens, white tin tags, blue-stained bowls, and a giant bronze quarantine clapper. *Holders: Zombies. Spots: 12 rooms; lair: an intact bell ward where folded cases surround a giant quarantine clapper.*

### Sanctum (36)

- **The looted temple** (stone): A hill temple of weathered ochre stone with a gold-stripped altar, crude war paint smeared across the walls, hide tents in the nave, skull totems, a spiked log palisade, torn red banners. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The desecrated cathedral** (stone): A gothic cathedral nave of dark grey stone, saints' carved faces scratched away, a broken marble altar, black banners hung from the columns, open coffins on the floor, blood-red candles dripping wax. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The crypt** (bone): A low vaulted crypt of damp stone, walls of burial niches, heaped bone piles, broken grave markers and rusted shields, candles round a circle scratched in the floor, green grave-light glowing. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The empty abbey** (frost): An empty taiga abbey chapel of pale frost-covered stone, rows of vacant oak choir stalls, toppled candles on the flagstones, cold mist along the floor, small pale lights drifting overhead. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The artificer's tower** (brass): A spiral stone workshop tower, a ramp winding past benches of half-built brass automatons, scattered gears, copper steam pipes along the walls, scorch marks, broken mechanical limbs, a glowing clockwork foundry. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The cathedral spires** (lead): High cathedral rooftops of grey limestone above a distant city, flying buttresses and spires, cracked grotesque statues and empty plinths, fallen rubble, carved warding symbols, lead roof valleys, a statue-crowned tower. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The bell temple** (bronze): A forest bell temple of red-lacquered posts and grey roof tiles, great bronze bells, incense smoke curling from bronze burners, carved totem poles, offerings of fruit and rice, antlers hung in the trees. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The broken laboratory** (glass): A wizard's laboratory of moss-stained stone, shattered glass jars and specimen tanks, glistening green ooze dripping from shelves, dissolved bones in sticky pools, acid-eaten workbenches. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The summoning temple** (obsidian): A volcanic temple of black obsidian with a burning rift torn through its floor, hellfire braziers, heavy chains bolted to pillars, charred ground, glowing red sigils carved round summoning circles. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The hijacked cathedral** (cloth): A great cathedral nave of white stone draped in crimson cloth, robed effigies lining the pews, rings of tallow candles on the floor, chalk ritual circles, altars heaped with black candles. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The forbidden library** (parchment): Endless oak shelves of chained books in a sinking marsh library, warped stone floors flooded with dark water, tentacles curling from cracks, staring eyes in the walls, violet glow. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The mesmerist's temple** (iron): A hill temple hall of pale plaster and stone, deserted guard posts, empty suits of armour standing in rows, threads of dark light strung from the rafters, a stranger's sigil above the pulpit. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The garrisoned abbey** (stone): A riverside stone abbey ringed by a log palisade, rows of canvas tents on trampled mud, striped company banners on the church tower, racks of pikes and halberds, a timber fort keep beyond. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The ancestor mound** (earth): A grassy earthen temple mound in red dust, ringed by tall ochre-and-white painted poles, domed hide huts at its foot, bone fetishes on cords, big hide war drums, a thatched longhall on the summit. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The white cathedral** (plaster): A lime-washed white stone cathedral nave, iron-bound doors, white-and-gold holy banners, heaps of charred books on the flagstones, a stacked pyre of faggots and a timber gibbet before the pulpit. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The swarmed temple** (stone): A carved jungle temple nave of grey stone crusted black, thick white webs between the pillars, clusters of pale egg sacs, empty chitin husks, burrow holes in the floor, a lumpy mud hive mound. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The glasshouse** (glass): A tall iron-ribbed glass tower with cracked green panes, vines bursting through, giant crimson blooms, yellow spore haze, thorn hedges over tiled paths, toppled terracotta pots, a gnarled heart-tree under the dome. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The drowned temple** (stone): A sunken sea-temple of barnacled green stone, columns half under the waves, wet steps into tide pools, draped fishing nets, shell totems on poles, a wrecked boat hull, pink coral over the altar. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The beast idol** (stone): A moss-grown forest temple carved with wolf and boar heads, roots splitting its stair, dark dens dug under fallen columns, gnawed bones in the leaf litter, claw-gouged tree trunks, muddy paw tracks. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The dragon idol** (rock): A black basalt temple crowned by a golden dragon idol, scorched rock and ash, huge claw gouges in the steps, small mud kobold huts below, glinting heaps of gold coins and cups. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The robbed crypt** (sandstone): A sandstone royal crypt hall lined with carved king statues, a wall broken into a rough dug tunnel, canvas lean-tos, piles of looted gold and urns, rope ladders, a smoky cookfire. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The empty chapel** (stone): A small grey stone forest chapel, rows of lit candles on bare pews, long claw marks raked down plaster walls, low mist over the flagstones, an abandoned bedroll and cold firepit, an empty altar. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The taken temple** (limestone): An old hillside temple of weathered limestone, its forecourt holding barred cage wagons, a peg rack of iron collars, a long chain of empty manacles, a plain ledger table, a wooden auction block. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The oath of the last weight** (sandstone): A sandstone desert worship court shaded by an enormous suspended bronze balance, lapis-blue scale trays, rows of copper oath weights, striped saffron and indigo votive rugs across the flagstones. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a suspended balance altar large enough to shade a whole worship court.*
- **The silver vowel chapel** (marble): A white marble temple cut into a hill ridge, five tiers of tall silver organ pipes, white feather engravings on the walls, cream hymn cloths hanging, an apse framed by an iridescent pipe throat. *Holders: Celestials. Spots: 12 rooms; lair: a winged choir apse framed by the organ's iridescent throat.*
- **The ember notary** (basalt): A cold black volcanic-stone monastery hall, hollow red seal tabernacles in niches, rows of black styluses, stiff oxblood wax veils, a black altar beneath a giant horned seal and chains of parchment packets. *Holders: Devils. Spots: 12 rooms; lair: a black altar surmounted by a giant horned seal and chains of deed packets.*
- **The kiln-host oracle** (brick): Arched brick kiln chambers glowing orange, shelves of fired ceramic pots, slip-painted omen masks on the walls, brass lidded scales, cinnabar-red cloth runners, a domed oven hung with upside-down brass pans. *Holders: Dragon Throne. Spots: 12 rooms; lair: a domed offering oven hung inside with upside-down brass divining pans.*
- **The ink river temple** (tile): An open lacquered rain pavilion with a tiled roof beside a river, black ink sluices in stone channels, blue paper fans, porcelain reed palettes, a dark carved map table shaped like a watershed. *Holders: Eastern Empire. Spots: 12 rooms; lair: a broad rain pavilion containing an ink-dark map table shaped like a river's watershed.*
- **The cradle of fallen seeds** (husk): A round shrine walled by giant curved seed husks and bowed living roots, nutshell niches, pale green clasped seed carvings, yellow sprouting seedlings, a vaulted chamber under an upside-down husk roof. *Holders: Elven Woods. Spots: 12 rooms; lair: a vaulted germination room under an upside-down husk as wide as the shrine.*
- **The quiet mold temple** (ceramic): A pale smooth clay temple, paired ceramic casting halves on shelves, chalk seam lines across the walls, rows of hollow kneeling stools, an enormous negative mold of giant fingers hanging from the vault. *Holders: Golems. Spots: 12 rooms; lair: a pale chamber with a suspended negative mold of enormous fingers.*
- **The winter heel of thunder** (stone): A roofless ring of grey stones in snow, huge stone castings of frost-beast footprints, iron bands of carved knotwork wrapping them, pale fur loops tied to posts, one giant footprint stone at the centre. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a roofless frost shrine wrapped around the last complete footprint stone.*
- **The shrine of borrowed beats** (clay): An open ochre clay temple shell under a round taut hide roof like a drum, a huge suspended drum head, copper skin braces, red hide rings, crossed clubs in wall niches, red dust floor. *Holders: Orc Horde. Spots: 12 rooms; lair: a huge suspended drum head in one open ochre shrine shell.*
- **The reef compass shrine** (coral): A white coral-stone harbor shrine on a reef, green copper tide roses set in its walls, white reef plates, knotted sounding lines, candles in niches, a crescent apse under a great compass rose of ship timbers. *Holders: Southern Isles. Spots: 12 rooms; lair: a crescent chart apse crowned by the great compass rose of wrecked ships.*
- **The candle of field honors** (wax): A candlelit stone chapel nave hung with clipped heraldic wax shields and encaustic war honors, plain linen fenders, tally buckles on pegs, field banners above a lectern, wax drippings heaped below. *Holders: Western Kingdom. Spots: 12 rooms; lair: a processional nave with rows of encaustic war honors behind its lectern.*
- **The chapel of falling wings** (timber): A high pine rafter hall whose beams spread like interlocking eagle wings, molted raptor feathers tied on cords, layered wing boards, empty twig nest circles on the floor, white hare-shaped stones. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a high airy rafter hall whose supports resemble interlocking outspread wings.*
- **The chapel of shut mouths** (plaster): A bone-white plastered chapel raised above marsh water, closed-mouthed terracotta mourning faces in niches, tin shroud tabs on cords, weighted fringes, a low dome ringed by silent clay mourner statues. *Holders: Zombies. Spots: 12 rooms; lair: a low domed shrine ringed by silent clay mourners.*

### Settlement (36)

- **The raided village** (thatch): A burning riverside farm village of thatch and timber, its square ringed with spiked logs, crude hide tents, skull totems on poles, and torn red banners beside smoking barns. *Holders: Greenskins. Spots: 13 rooms; lair: a war camp behind a spiked palisade.*
- **The shuttered town** (stone): A cobbled taiga town of dark half-timbered houses with barred shutters, garlic and iron charms on every door, black banners, blood-red candles, stacked coffins, and a grim stone castle above. *Holders: Vampires. Spots: 14 rooms; lair: a castle: its gate, hall or throne room.*
- **The open churchyard** (bone): A flint-walled village churchyard of churned earth and broken grave markers, open graves spilling bone piles, rusted shields among the stones, green grave-light, and a turf barrow mound beyond. *Holders: Skeletons. Spots: 13 rooms; lair: a necromancer's barrow.*
- **The quiet village** (stone): A hill village of grey fieldstone cottages with doors hanging open, frost on the stone, cold mist, drifting pale lights, toppled candles on sills, and a cold gabled manor on the hilltop. *Holders: Ghosts. Spots: 13 rooms; lair: a haunted manor.*
- **The mill town** (brick): A red-brick riverside mill town of tall chimneys and leather drive belts, brass gears, copper steam pipes, scorch-blackened walls, broken brass automatons, and a foundry glowing with molten bronze. *Holders: Constructs. Spots: 13 rooms; lair: a clockwork foundry.*
- **The rooftops** (slate): Steep lead-and-slate cathedral roofs, pale stone parapets and flying buttresses, cracked statues, empty plinths, stone rubble, carved ward symbols, and a tall tower crowned with crouching stone statues. *Holders: Gargoyles. Spots: 13 rooms; lair: a statue-crowned tower.*
- **The festival village** (wicker): A riverside village green strung with paper lanterns and harvest garlands, a ribboned maypole, carved totem poles, offering heaps of apples and sheaves, antlers hung in trees, and a towering wicker giant. *Holders: Spirits. Spots: 13 rooms; lair: a sacred grove and its shrine.*
- **The spill town** (glass): A brick riverside works town with cobbles flooded by glistening green ooze, acid-eaten timbers, dissolved bones in pools, shattered glass retorts, burst copper stills, and a dripping sinkhole in the street. *Holders: Slimes. Spots: 13 rooms; lair: a dripping sinkhole.*
- **The possessed town** (plaster): A plains town of plastered timber houses burning from within, red sigils painted on doors, iron chains across the streets, hellfire braziers, charred black ground, and a glowing rift torn in the cobbles. *Holders: Demons. Spots: 13 rooms; lair: a burning rift to below.*
- **The masked town** (plaster): A tidy whitewashed plains town hiding candle rings and chalk ritual circles, robed straw effigies, carved masks on walls, a cloth-draped altar, and a hidden vaulted stone temple below. *Holders: Cultists. Spots: 13 rooms; lair: a hidden ritual temple.*
- **The fishing village** (stone): A grey stone fishing village of nets, beached boats and staring windows, warped stone walls, tentacles pushing from cracks, carved eyes, violet glow, and a drowned altar in shallow seawater. *Holders: Eldritch. Spots: 13 rooms; lair: a drowned altar where the world is thin.*
- **The smiling town** (brick): A neat riverside town of painted brick shopfronts and a bandstand, deserted guard posts, empty armour standing upright, threads of dark light strung between roofs, a stranger's sigil, and a puppet theatre. *Holders: Ensorcelled thralls. Spots: 13 rooms; lair: the puppet-master's hall.*
- **The occupied town** (canvas): A plains town under occupation, rows of canvas tents in the square, a sharpened log palisade, company banners on poles, musket and pike racks, a hanging curfew bell, and a fort gate. *Holders: Soldiers. Spots: 14 rooms; lair: a fort and its command tent.*
- **The frontier post** (hide): A dusty plains trading town of plank storefronts and a log stockade, hide huts, bone fetishes on cords, painted poles, stretched drum skins, fur bales, and a long smoke-holed chieftain's hall. *Holders: Tribesmen. Spots: 13 rooms; lair: the chieftain's longhall.*
- **The town on trial** (stone): A riverside market square of grey stone and timber, iron gibbets on posts, piled pyre stakes, white holy banners, heaps of burned books, and a fortified stone chapter house behind. *Holders: Inquisitors. Spots: 13 rooms; lair: a fortified chapter house with pyres.*
- **The hive village** (web): A thatched riverside village of wattle cottages laced with thick grey webs between houses, clustered pale egg sacs, empty husks around a stone well, earthen burrows, and a tall hive mound. *Holders: Insects. Spots: 13 rooms; lair: a hive mound.*
- **The wild orchard** (plants): An overgrown riverside orchard village, apple trees strangled by vines, thorn walls across lanes, giant pink and orange blooms, drifting spore clouds, a cracked glass greenhouse, and a huge gnarled heart-tree. *Holders: Plants. Spots: 13 rooms; lair: a heart-tree in an overgrown garden.*
- **The harbour town** (coral): A stone harbour town of tarred wharves and fish market stalls, drying nets, shell totems on pilings, wrecked boats on the mud, tide pools, and a coral shrine in a sea grotto. *Holders: Mermen. Spots: 13 rooms; lair: a tide grotto with a coral shrine.*
- **The farmstead** (straw): A riverside farmstead of timber barns and stone walls, broken barn doors hanging off hinges, gnawed bones in trampled straw, claw-marked trees, muddy tracks, and a dark earthen den mouth. *Holders: Beasts. Spots: 13 rooms; lair: the pack leader's great den.*
- **The burned town** (gold): A scorched plains town of blackened stone houses, molten gold glinting in gutters, crude kobold huts of scrap, huge claw gouges in walls, and a bell tower roost heaped with gold. *Holders: Dragons. Spots: 13 rooms; lair: a roost on a heap of gold.*
- **The thieves' quarter** (brick): Narrow brick alleys of a riverside slum, ramshackle canvas lean-tos, piles of looted silver and cloth, torn paper posters with sketched faces, a smoky cookfire, and a lamplit smugglers' cellar. *Holders: Bandits. Spots: 14 rooms; lair: a hideout or smugglers' den.*
- **The empty village** (plaster): A tidy riverside village of whitewashed cottages, tables set with bread and cups but no one home, an abandoned camp, fresh claw marks on doors, mist, and shapes half-seen at the field's edge. *Holders: Unknown. Spots: 13 rooms; lair: an empty place where something waited.*
- **The emptied village** (iron): A riverside village of broken cottage doors, iron-barred cage wagons in the square, iron collars hung on a peg rack, a chained line of empty manacles, and a wooden auction block. *Holders: Slavers. Spots: 13 rooms; lair: a holding yard round an auction block.*
- **Purrwick by night** (copper): A cramped riverside toll village of crooked plaster houses with hinged striped shutters, copper cat figures on tiled roofs, triple red wax seals on doors, and candlelit rolling auction benches. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: the old tithe house's rolling midnight auction benches.*
- **The brass hospice** (plaster): A terraced hillside almshouse quarter of cream plaster and copper roofs, glazed sound tiles set in the walls, brass order signs, cream pennants on ladders, a seven-sided porch beneath a hand-shaped sundial. *Holders: Celestials. Spots: 12 rooms; lair: a seven-sided assembly porch beneath a sundial shaped like a hand.*
- **Writwick houses** (brick): A soot-stained brick workshop village on flat ground, oven facades blackened around their mouths, blank red-stamped rent boards, horn-shaped iron gears on doors, a chain of brass house tags strung overhead. *Holders: Devils. Spots: 12 rooms; lair: the covered rent tribunal with an overhead chain of brass house tags.*
- **The red potters' row** (clay): A pottery row of red clay kilns on black volcanic rock, kiln-triangle marks on walls, brass tap handles, crimson aprons on pegs, glazed wares hung in a huge ring under a roofed square. *Holders: Dragon Throne. Spots: 12 rooms; lair: the roofed guild square where fire priests hang accepted wares in a huge ring.*
- **The silk census ward** (silk): A riverside market village of wooden galleries and blue-tiled foot baths, striped silk drying on open dye frames, blank paper tabs on doorposts, colored ribbons hanging from inn balconies. *Holders: Eastern Empire. Spots: 12 rooms; lair: the tally inn theater with colored taxpayer ribbons hanging from the balconies.*
- **Samara houses** (paper): A forest hillside weaving hamlet of pale branch-frame doorways, paired maple-seed plates, tiers of wing-shaped paper seed screens, narrow paper wind vanes, a split tree trunk holding woven gathering baskets. *Holders: Elven Woods. Spots: 12 rooms; lair: a split-trunk dance house with seven tiers of seed screens and gathering baskets.*
- **The spindle village** (brick): A tidy brick mill village on open plains, holed spindle bricks in every wall, blue-painted wheel guards, copper weights hanging on chains, four still waterwheels around a dry stone square. *Holders: Golems. Spots: 12 rooms; lair: a clockwork mill square enclosed by four unturning waterwheels.*
- **The gray netstead** (tar): A taiga logging village of gray tarred timber among pines, wool nets stretched as shades, a tall old fish-drying scaffold, fur strips knotted on posts, a pentagonal hall roofed with willow net-shuttles. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a pentagonal feast hall roofed with enormous willow net-shuttles.*
- **The smoke drovers' end** (leather): A dusty savanna roadside town of hide hovels, red hide canopies, rails looped with cattle horns, bell-branded doors, smoked leather on racks, a fence of horn hooks beside a bell-shaped market roof. *Holders: Orc Horde. Spots: 12 rooms; lair: an enormous bellroof market beside its tally fence of horn hooks.*
- **The sail block houses** (canvas): A waterside rope-making quarter of salt-warped boarding, house fronts covered in rows of wooden pulley blocks, seam-stamped canvas awnings, coiled rope, a quadrangle roofed by a four-pocket sail. *Holders: Southern Isles. Spots: 12 rooms; lair: a big sailmaking quadrangle roofed by a four-pocket canvas float.*
- **The foxed ribbon borough** (plaster): A plains guild town of whitewashed plaster and timber, doors painted as mock shields, narrow colored ribbon strips on iron parcel hooks, a round livery hall hung with banners and armor cases. *Holders: Western Kingdom. Spots: 12 rooms; lair: the round livery hall decked with banners and armor cases.*
- **The blackwing rooftops** (shingle): A forest carpenter's town of steep shingled roofs with black-painted tips, broad wooden falconry lofts, hooked roof pegs, high feeding boards, three arches opening onto shelves of leather flying hoods. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a three-arched rooftop loft facing the keeper's stock of flying hoods.*
- **The folded shutters** (wattle): A sinking marsh village of gray wattle and reed thatch, white shutters tied closed, empty pale troughs, open alarm bells on roofs, chalk-white ribbons on a black loft, abandoned swaddled bundles. *Holders: Zombies. Spots: 12 rooms; lair: a black warning loft with chalk-white evacuation ribbons and untaken swaddled goods.*

### Stronghold (36)

- **The captured fort** (stone): A captured hill fort of battered gray stone walls, the old crest smashed above the gate, torn red banners, hide tents in the bailey, skull totems and spiked logs along a palisade. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The dark castle** (stone): A black stone castle hall high in the mountains, pointed windows, black banners, blood-red candles in iron stands, open coffins along the walls, a tall carved throne at the far end. *Holders: Vampires. Spots: 14 rooms; lair: a castle: its gate, hall or throne room.*
- **The fallen keep** (stone): A crumbling hilltop keep of moss-streaked stone, broken grave markers in the yard, heaped bones, rusted shields on the walls, green grave-light glowing from an earthen barrow mouth. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The feast hall** (stone): A frost-rimed gray stone castle feast hall, long tables still laid with tarnished plates and goblets, toppled candles, frozen wine, cold mist along the floor, drifting pale lights. *Holders: Ghosts. Spots: 13 rooms; lair: a haunted manor.*
- **The turret fort** (iron): A squat hill fort of riveted iron and soot-black stone, brass gears and pipes along the walls, iron turrets, scorch marks, broken automaton parts heaped by a glowing foundry. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The watchtower** (granite): A tall gray granite watchtower on a mountain crag, battlements crowned with cracked carved statues, empty plinths, rubble on the walls, ward-carved stones, a narrow bridge to a peak. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The ancestral hillfort** (earth): A grassy hilltop clan fort of earthen ramparts and timber roundhouses, carved totem poles, offerings of bowls and beads, antlers hung in oak trees, a sacred grove around a stone shrine. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The moat and drains** (water): A castle moat of green stagnant water below mossy stone walls, dripping outflow arches, glistening ooze pools, acid-eaten wooden sluices, dissolved bones on a slimy ledge, a dark sinkhole. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The black iron keep** (iron): A black iron fortress on cracked scorched ground, hellfire braziers, hanging chains, red glowing sigils on the walls, sulfur pits, and a burning rift splitting the earth beyond. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The patron's manor** (stone): A fortified riverside manor of pale stone and dark paneling, candle rings on polished floors, red-painted ritual circles, hooded robed effigies, a black stone altar beneath carved ceilings. *Holders: Cultists. Spots: 13 rooms; lair: a hidden ritual temple.*
- **The asylum keep** (stone): A gray stone asylum fortress on a hill, warped walls with tentacles reaching from cracks, carved staring eyes, iron-barred windows, violet glow rising from a flooded altar below. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The puppet castle** (stone): A silent hill castle of pale stone, deserted guard posts, suits of empty armour standing in ranks, threads of dark light strung between them, a stranger's sigil on black hangings. *Holders: Ensorcelled thralls. Spots: 13 rooms; lair: the puppet-master's hall.*
- **The fort** (timber): A plains army fort of timber palisade and packed earth, tents in straight rows, company banners on poles, weapon racks of pikes and muskets, a large command tent at its center. *Holders: Soldiers. Spots: 14 rooms; lair: a fort and its command tent.*
- **The hillfort** (hide): A hill fort of sharpened log palisade around hide huts, painted poles, bone fetishes on cords, war drums on trampled earth, a carved totem gate before a thatched longhall. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The chapter house** (stone): A fortified gray stone chapter house on flat land, a yard of stacked pyres and stakes, iron gibbets, white holy banners, heaps of charred books smoking beside the walls. *Holders: Inquisitors. Spots: 13 rooms; lair: a fortified chapter house with pyres.*
- **The hollowed fort** (mud): A savanna fort of mud brick walls eaten through with burrows, thick webs across the gaps, clustered egg sacs, empty insect husks, a towering earthen hive mound in the bailey. *Holders: Insects. Spots: 13 rooms; lair: a hive mound.*
- **The thorn castle** (plants): A gray stone castle split by giant roots, thorn walls, vines choking the towers, huge red blooms, drifting yellow spore clouds, a vast heart-tree rising from an overgrown garden. *Holders: Plants. Spots: 13 rooms; lair: a heart-tree in an overgrown garden.*
- **The sea fort** (rock): A sea fort on wet black rock, barnacled stone walls, gate open to the tide, drying nets, shell totems, wrecked boats on the shingle, tide pools, a coral-crusted grotto shrine. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The broken menagerie** (stone): Castle beast pits in overgrown forest, mossy grey stone walls and bent iron cage bars torn open, gnawed bones in trampled mud, claw-scored oak trunks, straw-lined dens under fallen masonry. *Holders: Beasts. Spots: 13 rooms; lair: the pack leader's great den.*
- **The roosted castle** (granite): A roofless mountain keep of soot-blackened granite, its walls gouged by huge claw marks, scorched rock underfoot, ramshackle kobold huts of scrap timber, and a glittering heap of gold coins and goblets. *Holders: Dragons. Spots: 13 rooms; lair: a roost on a heap of gold.*
- **The outlaw fort** (sandstone): A weathered hill fort of crumbling sandstone, patched with canvas lean-tos, a smoking cookfire ringed with stones, heaps of looted chests and sacks, faded posters with sketched faces nailed to the gate. *Holders: Bandits. Spots: 13 rooms; lair: a hideout or smugglers' den.*
- **The abandoned fort** (fieldstone): An abandoned hill fort of grey fieldstone, its gate hanging open, a deserted camp of slack tents and cold fire pits, deep claw marks on the walls, thin mist pooling in the courtyard. *Holders: Unknown. Spots: 13 rooms; lair: an empty place where something waited.*
- **The thrall prison** (iron): A grim black-stone prison keep in the marsh, barred cell blocks round a muddy walled yard, iron cage wagons, collars hanging on a peg rack, empty manacles on a long chain, an auction block. *Holders: Slavers. Spots: 13 rooms; lair: a holding yard round an auction block.*
- **The fort of nine locks** (sandstone): A sandstone cliff fort in the desert, cut into narrow compartments by nested brass gates and portcullises, blue painted stripe bands on the walls, copper cat-shaped sill plates, a round lockwheel tower. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a circular lockwheel tower controlling nine inner portcullises.*
- **The white pinion bastion** (marble): An ice-rimed mountain fort of white marble, its walls braced by long feather-shaped buttresses like spread wings, bronze wind gates, hanging rings of helmet visors, a round open court with a bronze spear chandelier. *Holders: Celestials. Spots: 12 rooms; lair: a ring-shaped takeoff court with a bronze spear chandelier.*
- **The clauseworks** (brick): A red fire-brick fort on cracked volcanic rock, squat seal pylons, notched iron rods in racks, black brass hinges on heavy doors, a tiered court around a great blank hinged bronze plaque. *Holders: Devils. Spots: 12 rooms; lair: a tiered proof court with a hinged enactment plaque and imp galleries.*
- **The brass tooth redoubt** (brass): A squat volcanic foundry-fort of brass and black basalt, walls crowned with tooth-shaped brass blocks, riveted plates with red seams, copper quench hoods over water troughs, sand casting molds, stacked ingots. *Holders: Dragon Throne. Spots: 12 rooms; lair: a brass-toothed throne gantry backed by old ingot plaques.*
- **The moving tally fortress** (lacquer): A river bridge-citadel of blue-lacquered timber on stone piers, folding spans hinged over the water, white porcelain plates on the gate throats, reed-backed pass flags, a huge bridge leaf standing upright like a fan. *Holders: Eastern Empire. Spots: 12 rooms; lair: an open command wing with a stored bridge leaf upright like an enormous fan.*
- **The weirleaf stockade** (willow): A living weir of woven willow across a forest river, slotted willow wedges holding back the water, overlapping leaf screens, branching drawbars, a tower of interlaced willow ribs stacked with green-fletched arrows. *Holders: Elven Woods. Spots: 12 rooms; lair: a tower grown from interlaced willow ribs around banks of green war fletching.*
- **The quarried bolt** (granite): A mountain quarry fortress of huge cut granite blocks on stone sliding tracks, iron hinge pins as thick as pillars, circles scored in the quarry floor, white plaster block templates, a gigantic half-seated gate pin. *Holders: Golems. Spots: 12 rooms; lair: an assembly balcony behind a gigantic half-seated gate pin.*
- **The shieldloom palisade** (hide): A tundra palisade of tarred log beams hung with lashed screens of painted round shields, vertical hide lacing, grey cloth shield sails, frozen earth underfoot, a timber ring hall roofed with old painted shields. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a timber ring where painted old shields fill a great roof with snow-white spokes.*
- **The bent-horn corral** (horn): A savanna war corral walled with lashed wagon beams and cattle yokes, doubled oxhorns jutting from the posts, copper hook plates, red dust ground, a great bull-shaped ram of bent wood and horn. *Holders: Orc Horde. Spots: 12 rooms; lair: a central animal-shaped ram of bent wood and fitted oxhorn.*
- **The lane of chained masts** (rope): A floating bay fort of tarred hulls lashed between derelict masts, angled mast stays, green-corroded copper chain shoes, cream rope strand screens, a round chain capstan tower lined with carved figureheads above green water. *Holders: Southern Isles. Spots: 12 rooms; lair: a circular chain capstan tower backed by confiscated figureheads.*
- **The faceted shield keep** (limestone): A polygonal keep of pale limestone on open plains, angled arrow cheeks like shield facets, painted heraldic shutters in bold colours, polished steel escutcheon brackets, an eight-sided hall with a great revolving shield. *Holders: Western Kingdom. Spots: 12 rooms; lair: an eight-sided hall with a freestanding revolving heraldic shield.*
- **The winggate palisade** (spruce): A chain of spruce-log platforms in the taiga, hinged wing-shaped flaps, dark iron talon rails, slatted spruce lookout shutters, claw-scratched posts hung with marked hides, a wedge bastion backed by a huge polished pine wing. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: an open wedge-shaped bastion backed by a hinged polished wing.*
- **The sealed field citadel** (plaster): A quarantine fort on the plains built of huge segmented doors of whitewashed lime plaster, pale sealed windows, black iron drop handles, long folded quarantine cloth frames, a five-ringed rotunda. *Holders: Zombies. Spots: 12 rooms; lair: a five-ring disinfecting rotunda occupied by the corpse-callers.*

### Wastes (36)

- **The horde camp** (hide): A red-brown badlands sprawl of hide tents and crude spiked war wagons, a palisade of sharpened logs, skull totems on poles, torn red banners, timber beast pens over trampled dust. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The desert caravanserai** (brick): A walled mud-brick caravanserai in pale sand, arched rooms with sealed iron-banded doors, black banners on the walls, open coffins in the courtyard, blood-red candles burning in niches. *Holders: Vampires. Spots: 13 rooms; lair: a castle: its gate, hall or throne room.*
- **The bone flats** (bone): A flat white desert strewn with bleached bones and rib arches, broken grave markers, rusted round shields half-buried in sand, green grave-light glowing from a low earthen barrow. *Holders: Skeletons. Spots: 13 rooms; lair: a necromancer's barrow.*
- **The mirage road** (sand): A caravan trail across rolling sand dunes, leaning waymark stones furred with frost, toppled candles in an abandoned camp, faint drifting lights, a crumbling plastered manor at the trail's end. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The buried colossus** (brass): A giant brass machine half sunk in golden dunes, a riveted shoulder plate and huge hand rising from the sand, exposed gears and steam pipes, scorch marks, broken brass automatons scattered around. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The valley of statues** (sandstone): A narrow desert valley lined with cracked sandstone statues and empty plinths, rubble slopes, ward symbols carved into pillars, a tall stone tower crowned with statues at the valley's end. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The cairn wastes** (stone): Grey desert of wind-scoured sand and pale stacked-stone cairns, tall carved wooden totem poles, antlers hung in a few dead trees, offerings of bone and beads on flat rocks, faint glowing wisps. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The tar pits** (tar): Cracked ochre badlands around glistening black tar pools, sun-bleached bones half-sunk at the edges, acid-eaten plank walkways, green ooze dripping over a sinkhole lip, a leaning timber derrick. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The ash waste** (ash): Black ash plain split by a glowing red rift, heavy iron chains staked across jagged volcanic rocks, iron braziers of hellfire, charred ground, red sigils burned into the stone. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The sun pyramid** (sandstone): Stepped sandstone pyramid rising from pale sand, terraces ringed with candles, robed straw effigies lining an avenue, carved stone altars inside chalk ritual circles, a dark doorway cut into the steps. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The fallen star** (glass): Sunken crater of sand fused into violet glass, warped twisted rocks, black cracks with pale tentacles reaching out, staring eyes set in stone, a still dark pool around a cracked altar, violet glow. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The quarry** (stone): Terraced hillside quarry of cut grey stone, a giant face carved into the cliff, timber scaffolds and rope cranes, abandoned guard posts with empty armour on stands, threads of dark light, a strange carved sigil. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The desert fort** (brick): Mud-brick desert fort with crenellated walls behind a sharpened timber palisade, neat rows of canvas tents, bright company banners on poles, racks of spears and halberds, a large command tent. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The nomad tents** (cloth): Dune camp of red and ochre striped cloth tents and hide huts, painted wooden poles hung with bone fetishes, large hide war drums, a long hide-roofed chieftain's hall on the sand. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The crusade camp** (cloth): Desert camp of white canvas tents under gold-and-white holy banners, stacked timber pyres, a line of iron gibbets, a pit of charred books, a fortified sandstone chapter house behind. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The pit desert** (sand): Rippled dunes pocked with funnel pits and burrow holes, thick white webs strung between rocks, clusters of pale egg sacs, empty brown chitin husks, a towering hive mound of hardened mud. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The hungry oasis** (plants): Green oasis pool ringed by palms in desert sand, one enormous gnarled tree overhead, thick vines and thorn walls choking ruined sandstone, giant crimson blooms, drifting yellow spore clouds. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The dead oasis** (mud): Shrunken muddy pool in cracked white clay, wrecked wooden boats stranded on the flats, fishing nets drying on frames, shell totems on stakes, dead palms, a dark rock grotto with pink coral. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The canyon lands** (rock): Narrow red sandstone canyon with sheer walls and hoodoos, gnawed bones scattered on the sandy floor, claw-scored juniper trunks, paw tracks, a dark den mouth under a rock overhang. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The glass desert** (glass): Volcanic plain of glassed sand and slumped molten dunes, scorched black rock, huge claw gouges down a cliff face, crude stone kobold huts, glints of gold coins in the crevices. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The raiders' oasis** (cloth): Desert waterhole fringed by palms, ragged hide and cloth lean-tos, piles of looted chests and sacks, a smoking cookfire in a ring of stones, wanted posters of sketched faces nailed to a post. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **Footprints in the sand** (sand): Empty desert camp of torn, trampled canvas tents, an overturned caravan wagon, enormous clawed footprints pressed deep in the sand, claw-scored rocks, low mist pooling in a hollow. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The slavers' camp** (iron): Stone-rimmed desert well among tan tents, wooden cage wagons, iron collars hanging on a peg rack, a chain of empty manacles across the sand, a ledger table with stacked coins, a timber auction block. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The mirage weighbacks** (glass): Salt-white desert fair between tall pink panes of wind-carved glass, silk awnings shading brass coin cups, tasseled sand ropes, loose glass scale pans, a tented hollow under serrated clear glass fins. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a tented auction hollow under a sweep of serrated transparent fins.*
- **The house of light measures** (brass): Flat white salt pan with a vast ring of narrow brass monoliths casting long clean shadows, bleached twin stone sundials, polished brass sightplates on posts, bent blue glass sight rods. *Holders: Celestials. Spots: 12 rooms; lair: a vast ring of narrow brass monoliths casting clean lines over salt.*
- **The cinnabar bill kilns** (clay): Dry volcanic basin of squat clay kilns with faceted blood-red vents, sulphur-yellow tally hooks, faded blank cloth sails, a gigantic red ceramic mouth beneath three patterned tile ledges. *Holders: Devils. Spots: 12 rooms; lair: a gigantic red ceramic mouth under three patterned tile hearing ledges.*
- **The brazed scute road** (clay): Cracked yellow badlands road lined with squat sun-fired clay kilns and post shelters, stacked sun-red ceramic kiln bells, thin blue tin scales scattered underfoot, a dragon-shaped rock ridge above. *Holders: Dragon Throne. Spots: 12 rooms; lair: a stack of ceramic kiln bells under a wind-scoured dragon-shaped ridge.*
- **The silk rain compasses** (silk): Sandy caravan outstation of bone frames strung with pink silk dials, tall crossed timber well markers, brass water spoons, a stone drying well under a great suspended ring of tattered silk ribbons. *Holders: Eastern Empire. Spots: 12 rooms; lair: a drying well inside a great suspended ring of tattered silk ribbons.*
- **The stone seed asylum** (stone): Wind-cut sandstone benches in dry savanna under sloping green gauze awnings, fossil nuts set upright in rows, chalk rings around shallow stone bowls, drilled pale stone shelves of petrified roots. *Holders: Elven Woods. Spots: 12 rooms; lair: an excavated library of petrified root tips held in drilled pale stone shelves.*
- **The chalk mold terraces** (chalk): Hillside of white chalk-cut terraces and balconies, broken chalk hoops, sawtooth cooling ribs, cream bricks pressed with thumbprints, sun-baked clay moulds, a huge unfinished cylindrical clay body below. *Holders: Golems. Spots: 12 rooms; lair: a succession of chalk terraces rising above an unfinished cylindrical body cast.*
- **The ash antler wells** (bone): Grey hills under mounds of white ash, low timber meltwater boxes roofed with pale antlers, hanging bleached antlers, white waxed hide covers, sea-ivory plugs, a stark ash cliff behind. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a crescent of antler-roofed meltwater boxes below an ash cliff.*
- **The redslag race ditch** (slag): Upheaved field of copper-red volcanic slag around a dirt chariot track, green slag pillars, heavy wheels with red-leather-wrapped axle caps, forked iron wheel chocks, rounded scarlet chariot aprons. *Holders: Orc Horde. Spots: 12 rooms; lair: a bend of rounded scarlet chariot aprons beneath a shattered slag ribbon.*
- **The stranded scrimshaw pans** (salt): Flat white salt pans with raised rims, a tall wooden shipwreck up-ended in the desert, ivory whale-rib towers, turquoise-painted bilge planks, rope and driftwood sheds along the pans. *Holders: Southern Isles. Spots: 12 rooms; lair: a salt basin whose far side rises in the tall hull of an up-ended ship.*
- **The burnt standard roads** (sandstone): Old paved road through dry plains past a toppled sandstone obelisk propped on painted timber frames, sun-bleached red pennons, folded shield poles, cream stone posts notched for stirrups, blue tiles. *Holders: Western Kingdom. Spots: 12 rooms; lair: a toppled Crown obelisk held up over a ruined road by painted frames.*
- **The noon nose stones** (sandstone): Deep orange sandstone canyon bowl ringed by tall cinnamon-coloured scent stones, ringed sandstone guideposts, dark braided scent plaits hung on poles, square ochre hide panels stretched on frames. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a deep orange canyon bowl ringed by tall cinnamon scent stones.*
- **The sunstamp necropolis** (pottery): Sun-cracked desert cemetery of long stone shelves stacked with pottery caskets, sun-blackened clay face masks, cracked red wax seals, rusted iron burner slits, a sunken copper pyre lid. *Holders: Zombies. Spots: 12 rooms; lair: a long field of shelved pottery caskets topped by a sunken copper pyre lid.*

### Waterside (36)

- **The raider beach** (shingle): A beach of grey shingle, longboats dragged up the shore, a driftwood bonfire, hide tents, skull totems on poles, spiked log barricades, torn red banners on a spiked palisade. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The misty lake isle** (stone): A lake island, a black boat moored at a stone jetty, a gaunt grey stone manor hung with black banners, coffins stacked by the boathouse, blood-red candles, dark willows over the water. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The wreck shore** (bone): A grey sand coast lined with beached, broken warship hulls, rotting timber ribs, piles of bones, rusted shields, broken grave markers, green grave-light glowing from an earthen barrow mouth. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The ghost ship** (stone): An empty stone harbour dock, a tattered phantom ship moored alongside, cold drifting mist, frost on the quay stones, toppled candles, pale drifting lights, a dark manor above the harbour. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The waterworks** (brass): A great stone dam with turning timber mill wheels, brass gears and copper steam pipes, scorch marks on the masonry, heaped broken brass automaton parts, water rushing down a spillway. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The lighthouse cliffs** (stone): Sea cliffs of dark rock, a tall white stone lighthouse with a burning lamp, cracked stone statues and empty plinths along the path, rubble, carved ward knots, a statue-crowned tower. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The holy lake** (water): A still forest lake with paper lanterns floating, a reed boardwalk, carved totem poles on the shore, antlers hung in the trees, offerings of flowers and bowls, a small wooden shrine in a grove. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The tide pools** (rock): Low-tide rock pools of dark wet stone, glistening green ooze dripping over their edges, dissolved white bones, acid-pitted planks of a wrecked jetty, a dark dripping sinkhole in the rocks. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The boiling lake** (sulphur): A boiling yellow sulphur lake steaming, cracked black volcanic shore, charred ground, heavy iron chains, hellfire braziers, red sigils glowing on basalt columns, a burning rift splitting the rock. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The drowning cove** (sand): A rocky cove with stone altars at the tideline, rings of candles, ritual circles drawn in the sand, robed straw effigies on the dunes, stone steps leading down into the water. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The black cove** (rock): A cove of black sand and warped, twisting stone, a drowned altar half under the water, staring eye shapes in the rock, tentacles curling from cracks, a faint violet glow. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The river barges** (timber): A river canal with long flat wooden barges, a towpath, a stone lock and arched bridge, a deserted guard post, empty armour standing upright, threads of dark light, a strange carved sigil. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The river crossing** (canvas): A shallow gravel ford beside a pontoon bridge of planks on tarred boats, rows of canvas tents behind a log palisade, striped company banners and spear racks on trampled grass. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The stilt village** (hide): A lake village of hide huts on wooden stilts joined by rope walkways over brown water, dugout canoes tied below, bone fetishes on painted poles, a stretched-hide war drum on a platform. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The ducking river** (iron): A grey riverbank under a timber crane hanging an iron cage over the water, stacked pyres and a gibbet on the bank, white holy banners, a heap of charred books in ash. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The burrow beach** (sand): A pale sand shore riddled with round burrow holes, grey webs strung across dune grass, clusters of glistening egg sacs and empty brown husks along the wrack line, an earthen hive mound behind. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The lily lake** (plants): A still green lake covered in giant lily pads and huge pink blooms, thick vines climbing a white stone garden wall, a hedge of long thorns, yellow spore clouds over the reeds. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The tide grotto** (rock): A wet sea cave of dark rock with tide pools in stepped terraces, torn fishing nets hung on the walls, totems of stacked shells, a wrecked boat, a pink coral shrine. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The river banks** (earth): Steep brown mud banks over a slow river, willow trunks scored with deep claw marks, a dark den dug under tangled roots, gnawed bones and paw tracks pressed into the wet mud. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The serpent cove** (rock): A black rock cove of scorched stone with shattered ship hulls wedged on the rocks, crude driftwood kobold huts, huge claw gouges in the cliff, gold coins glinting in crevices. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The pirate cove** (sand): A hidden harbour between palm-topped cliffs, a rickety plank jetty, canvas lean-tos on white sand, piles of looted chests and barrels, a driftwood cookfire in a ring of stones. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The fog shore** (stone): A grey pebble shore with an empty rowing boat in the shallows, a deserted camp of slack canvas, a cold fire pit, deep claw marks raked across weathered net posts. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The galley docks** (stone): A stone quay with long oared galleys moored alongside, wheeled iron cage wagons, a peg rack of iron collars, a row of empty manacles on a chain, a wooden auction block. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The tide-scale fair** (silk): Lashed floating plank stages on green water, striped silk wind socks on poles, brass scale pans hanging from crossbeams, stacked square eel baskets, orange silk bolts under canvas awnings. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a wide octagonal pontoon with swinging scale baskets overhead.*
- **The pearl horizon stations** (marble): White marble tide-mark chapels on a pale shore, polished pearl discs set in the walls, clean silver basins of seawater, pale blue flags, seashell parapets ringing a white glass lens. *Holders: Celestials. Spots: 12 rooms; lair: a crown of seashell parapets around a white horizon lens.*
- **The counting hulk** (wood): A huge black-tarred court ship half-grounded on wet mudflats, rows of red toll pennants along its rails, scales sealed with black wax, dented iron plate latches on a tall three-floor stern. *Holders: Devils. Spots: 12 rooms; lair: a three-floor stern with deep slots for heralds' pennants.*
- **The glass slipway** (bronze): A quay of flooded stone channels with turquoise water around stamped green bronze hulls, hexagonal bronze vent grilles, black charred hull frames, a great copper keel raised over brick kiln arches. *Holders: Dragon Throne. Spots: 12 rooms; lair: a great copper keel raised over a turquoise channel.*
- **The mirror-paddy locks** (water): Mirror-still flooded rice paddies, a raised causeway of mud and stone, wooden lock gates with indigo-painted sluice ladders, reed tally collars on posts, a tiered ferry house on white piers. *Holders: Eastern Empire. Spots: 12 rooms; lair: a tiered ferry house on white piers reflected in three flooded dykes.*
- **The alderlace boardwalks** (wood): Curved slatted boardwalks on stilts of living alder roots over tidal water, white catkins hanging in clusters, translucent reed ribbons in spiral lashings, rooted archways at a flooded forest edge. *Holders: Elven Woods. Spots: 12 rooms; lair: a fan of rooted archways at the edge of a flooded forest.*
- **The tideweight lock** (stone): A square river lock of grey dressed stone, stacked cubical stone plumb weights, dried cracked casting mud in shallow docks, square iron chain guides, tall stepped counterweight towers over the gate. *Holders: Golems. Spots: 12 rooms; lair: a square of stepped stone enclosing a river gate and counterweight towers.*
- **The salt-shed delta** (cedar): A river fanning into reedy shallows, low cedar smokehouses with racks of thin smoke slats and netted fish, red drag buoys, carved sea-ivory cleats, a long eaved timber hall at a channel fork. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a long eaved timber hall at the fork of two reed channels.*
- **The ox ferry buttress** (hide): A broad river crossing with massive timber ramps covered in stitched red hides, angled log buttresses, triple ox yokes stacked on the bank, wide horn stops, a giant ferry prow. *Holders: Orc Horde. Spots: 12 rooms; lair: a bridgehead of angled timber buttresses around a giant ferry prow.*
- **The painted reef yard** (coral): A bright shallow reef of turquoise water and coral, wooden sailmakers' ramps hung with banana-yellow sail squares, red resin floats, white shell braces, a ribbed lighthouse scaffold rising from a coral ring. *Holders: Southern Isles. Spots: 12 rooms; lair: a lighthouse rib with scaffolding pointing up out of a coral ring.*
- **The silver weir mills** (stone): A low stone mill court on a river weir facing a huge white paddle wheel, red iron bolts in the weir boards, woven fish pockets in the water, cast silver salmon badges on posts. *Holders: Western Kingdom. Spots: 12 rooms; lair: a low stone mill court facing a huge white paddle wheel.*
- **The reed spoor causeway** (reed): A low causeway of roots and flat stones through grey reed marsh, hide screens on poles, long braided reed ropes, grey clay scent cups, blue-wrapped corner posts of dark watch hides. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a low crossing of root and stone under a line of dark watch screens.*
- **The tidewake pontoons** (tar): Black tar-soaked floating platforms drifting loose from a drowned cobbled quay, tarcloth shrouds over biers, half-sunk iron lamp cages, rust-ringed bronze bells hanging under sunken stone arches. *Holders: Zombies. Spots: 12 rooms; lair: a deranged file of tar-black floats under drowned cobbled arches.*

### Wilderness (36)

- **The war camp in the woods** (hide): Forest clearing ringed by a spiked log palisade, trampled brown mud, hide tents stretched on crooked poles, skull totems on stakes, torn red cloth banners, a blackened spit over a fire pit. *Holders: Greenskins. Spots: 12 rooms; lair: a war camp behind a spiked palisade.*
- **The black woods** (stone): Dark pine forest around a black timber hunting lodge, a grey stone castle gate rising behind, black cloth banners, blood-red candles along the porch rail, a closed coffin on pine-needle earth. *Holders: Vampires. Spots: 12 rooms; lair: a castle: its gate, hall or throne room.*
- **The barrow woods** (bone): Grassy burial mounds among twisted oak roots, a stone-lined barrow mouth, broken grave markers, rusted round shields, heaps of yellowed bone, green grave-light glowing from the barrow's dark entrance. *Holders: Skeletons. Spots: 12 rooms; lair: a necromancer's barrow.*
- **The fog woods** (stone): Mist-filled forest around a ruined grey stone manor with broken glass windows, frost on a mossy flagstone path, toppled brass candlesticks, small pale lights drifting in the air, held by nothing. *Holders: Ghosts. Spots: 12 rooms; lair: a haunted manor.*
- **The sunken engines** (brass): Reed-choked bog of black water, a half-sunken brick and iron foundry, steam hissing from riveted brass pipes, heaps of rusted gears, scorch-blackened planks, broken brass automaton limbs in the mud. *Holders: Constructs. Spots: 12 rooms; lair: a clockwork foundry.*
- **The statue garden** (marble): Overgrown hillside estate, cracked marble statues lining a weed-split flagstone avenue, empty plinths, scattered stone rubble, carved ward knots on pillars, a grey stone tower crowned with crouching statues. *Holders: Gargoyles. Spots: 12 rooms; lair: a statue-crowned tower.*
- **The sacred grove** (plants): Ancient grove of huge mossy trunks, carved and painted totem poles, antlers hung high in the branches, offerings of bread and flowers at the roots, a small stone shrine, glowing wisps. *Holders: Spirits. Spots: 12 rooms; lair: a sacred grove and its shrine.*
- **The ooze swamp** (water): Marsh of glistening green pools and bubbling ooze, acid-pitted grey planks, half-dissolved bones among the reeds, slime dripping over mud banks, a dark sinkhole edged with slick black rock. *Holders: Slimes. Spots: 12 rooms; lair: a dripping sinkhole.*
- **The burning forest** (ash): Burning forest of charred black trunks, cracked ash-grey ground, a glowing red rift split open in the earth, iron hellfire braziers, heavy chains wrapped round trees, red sigils burned into rock. *Holders: Demons. Spots: 12 rooms; lair: a burning rift to below.*
- **The standing stones** (stone): Heather hilltop ring of tall grey standing stones, a flat stone altar stained dark, rings of melted candles on rock, straw effigies in hooded robes, a ritual circle cut into the turf. *Holders: Cultists. Spots: 12 rooms; lair: a hidden ritual temple.*
- **The warped forest** (stone): Forest of trees bent into sharp angles, warped grey stone, glistening tentacles reaching from cracks in rock, carved stones with staring eyes, violet glow over a flooded stone altar. *Holders: Eldritch. Spots: 12 rooms; lair: a drowned altar where the world is thin.*
- **The logging camp** (wood): Logging clearing of fresh stumps and stacked pine logs, a plank sawmill shed, axes left biting into trunks, empty armour propped against a post, thin threads of dark light, a strange painted sigil. *Holders: Ensorcelled thralls. Spots: 12 rooms; lair: the puppet-master's hall.*
- **The forest camp** (canvas): Grassland camp of canvas tents in straight rows, a sharpened timber palisade fort, coloured company banners on poles, wooden racks of pikes and muskets, a large striped command tent. *Holders: Soldiers. Spots: 12 rooms; lair: a fort and its command tent.*
- **The jungle village** (hide): Jungle clearing of hide huts on red earth, painted wooden poles, bone fetishes hanging on cords, big hide war drums, a long thatched chieftain's hall among broad-leaved palms. *Holders: Tribesmen. Spots: 12 rooms; lair: the chieftain's longhall.*
- **The witch hunt** (stone): Forest edge with stacked wood pyres around stakes, iron gibbets hanging from posts, white and gold holy banners, scorched book pages in ash, a walled grey stone chapter house. *Holders: Inquisitors. Spots: 12 rooms; lair: a fortified chapter house with pyres.*
- **The webbed forest** (silk): Forest of trees wrapped in thick white silk, webs strung between trunks, clusters of pale egg sacs, empty brown chitin husks, burrow holes in the earth, a tall mud hive mound. *Holders: Insects. Spots: 12 rooms; lair: a hive mound.*
- **The strangling jungle** (plants): Jungle choked with vines thick as arms, giant red and purple blooms, drifting yellow spore clouds, walls of black thorns, a vast gnarled heart-tree over a swallowed stone garden. *Holders: Plants. Spots: 12 rooms; lair: a heart-tree in an overgrown garden.*
- **The flooded mangroves** (water): Flooded mangroves of arching roots over brackish water, fishing nets hung on the roots, totems of shell and coral, a wrecked rowing boat, tide pools on mud, a grotto of wet rock. *Holders: Mermen. Spots: 12 rooms; lair: a tide grotto with a coral shrine.*
- **The hunting woods** (earth): Dense pine forest, deep claw marks raking the bark, a dark earthen den beneath boulders, gnawed bones on the moss, paw tracks pressed in mud, a jutting grey howling rock. *Holders: Beasts. Spots: 12 rooms; lair: the pack leader's great den.*
- **The scorched forest** (rock): Volcanic ground of black scorched rock and burned stumps, a giant lightning-split oak, huge claw gouges in stone, crude kobold mud huts, gold coins glinting in grey ash. *Holders: Dragons. Spots: 12 rooms; lair: a roost on a heap of gold.*
- **The robbers' woods** (wood): Forest camp of branch lean-tos, a lookout platform up an oak, piles of stolen chests and sacks, bounty posters bearing only sketched faces nailed to a trunk, a smoky cookfire on trodden earth. *Holders: Bandits. Spots: 12 rooms; lair: a hideout or smugglers' den.*
- **The silent woods** (canvas): Silent forest around an abandoned camp, a sagging canvas tent, a cookfire still smoking, an overturned pot and scattered bedrolls, deep claw marks on a trunk, mist hiding the trees beyond. *Holders: Unknown. Spots: 12 rooms; lair: an empty place where something waited.*
- **The netting woods** (iron): Forest road lined with iron-barred cage wagons, rope snares in the bracken, a peg rack of iron collars, a chained line of empty manacles, a ledger table beside a chalk-tally price board. *Holders: Slavers. Spots: 12 rooms; lair: a holding yard round an auction block.*
- **The lantern orchard** (felt): Forest lane through pear trees hung with lanterns, striped felt awnings over stalls, copper ring scales, painted wicker panniers, a ring of clipped living hedge beneath giant pear trees. *Holders: Catfolk Bazaar. Spots: 12 rooms; lair: a living-hedge auction ring under giant pears.*
- **The larkward grove** (cloth): Grassy glades beneath huge oaks, white cloth lanterns hung in branches, silver sound rings on cords, carved wooden feathers, a stepped earthen choir bowl inside three leaning oaks. *Holders: Celestials. Spots: 12 rooms; lair: a stepped choir bowl inside three leaning oaks.*
- **The hornbeam surety** (copper): Long hornbeam coppice with brass scales on trestle desks, wire pledge loops hung from branches, red ribbons tied everywhere, a burnished copper booth behind a twisted hornbeam screen. *Holders: Devils. Spots: 12 rooms; lair: a booth of burnished copper behind a twisted hornbeam screen.*
- **The cedar charcoal road** (brick): Charcoal road winding round huge red-barked cedar trunks, stacked black charcoal baskets, vermilion tags on brick kilns, copper scale-stamps, a cliff kiln yard with a black stone bridge. *Holders: Dragon Throne. Spots: 12 rooms; lair: a cliff kiln yard with a bridge of black stone.*
- **The mulberry relay** (silk): Road station among mulberry trees and silk plantations, black lacquer screens, indigo inspection tassels, reeded courier baskets, long racks of pale drying silk in a court by a split mulberry. *Holders: Eastern Empire. Spots: 12 rooms; lair: a wide silk-drying court at a split mulberry.*
- **The holly weave** (plants): Braided forest of shaped holly trees and green ivy terraces, raised ivy walkways, waxed bark ribbons, bird-shaped amber pins on branches, an ivy stair descending to a living root vault. *Holders: Elven Woods. Spots: 12 rooms; lair: a living root vault below an ivy stair.*
- **The marl kiln wood** (clay): Woodland of chalky pines around shallow pale marl pits, scarred brick moulds, glaze test tiles, striped drying frames, a clay trough kiln set into a fan of white roots. *Holders: Golems. Spots: 12 rooms; lair: a trough kiln built into a fan of chalk pine roots.*
- **The resin watch** (wood): A snowy taiga ridge of tall pines above a frozen lake arm, a log watch lodge with red wool wraps on bone pegs, split reindeer yokes stacked, amber resin scars on trunks. *Holders: Northern Jarldom. Spots: 12 rooms; lair: a long watch lodge below three amber-scarred pines.*
- **The split tusk run** (wood): A forest bend of trampled boar paths, a tall stockade of scarfed sapwood trunks around a muddy fighting pit, tusk wreaths and red rawhide strips tied on peeled ash crosspieces. *Holders: Orc Horde. Spots: 12 rooms; lair: a tall stockade of scarfed tree trunks encircling a fighting pit.*
- **The breadfruit cordage** (rope): A jungle clearing among breadfruit trees, a huge tree-trunk windlass on packed red earth, drying rope hung in long loops, tarred rope wheels, knotted red cords and carved turtle cleats. *Holders: Southern Isles. Spots: 12 rooms; lair: a giant tree-trunk windlass yard surrounded by drying rope.*
- **The royal hawthorn hunt** (oak): A tidy forest hunting road between clean oak rails, leading to a long open stag pavilion beneath a forked hawthorn, brass antler badges and quilted red pads hung on the posts. *Holders: Western Kingdom. Spots: 12 rooms; lair: a long stag pavilion beneath a forked hawthorn.*
- **The shoulder-pine runs** (pine): Sandy pine barrens with windbreaks of sanded pine rails, a gouged clearing under a wind-split pine, rawhide scent ribbons tied to branches, pale shinbone chimes hanging from the boughs. *Holders: Wolfkin Tribes. Spots: 12 rooms; lair: a gouged pack clearing under a wind-split pine.*
- **The windfallen funeral road** (cedar): A flood-wrecked cedar forest path with toppled trees and raw washout mud, a sunken earthen funeral court of stained bier stands, unlit bark vigil boards and scattered split shroud pins. *Holders: Zombies. Spots: 12 rooms; lair: a sunken funeral court with a washout behind its standing floor.*

## Battle land, by location type


### Caves / Undercity (6)

- **The chapel of bones** (bone): Low chapel built entirely of skulls and thighbones, a chandelier of finger bones, an altar of ribs, candles in eye sockets.
- **The mushroom cavern** (plants): Cavern of house-high mushrooms with glowing teal gills, springy moss floor, floating yellow spores, giant snails, stems like pillars.
- **The handprint passage** (rock): Narrow ochre cave covered in red and black handprints, a herd of painted elk, bowls of pigment on ledges, a hide drum.
- **The dragon's hoard** (metal): Black cavern with its floor drowned in gold coins, dunes of cups and crowns, half-melted columns, a huge shed claw, jewelled shields.
- **The hull cave** (wood): Upturned ship hull jammed between cave walls as a roof, barnacled ribs, hanging nets, a brass ship's wheel, black water beneath.
- **The porcelain galleries** (tile): Tiered galleries lined with smooth white porcelain, thin water threads falling into rows of small blue cups, cracked glaze, a slate channel.

### Mountains / Frozen North (3)

- **The ice throne room** (crystal): Soaring hall of clear blue ice, purple banners frozen inside the walls, a throne of icicles, a frosted stair, ice pillars like glass trees.
- **The gargoyle cliff** (rock): Sheer dark cliff carved into giant snarling faces, a rope bridge leading from one open mouth, eagle nests in the eye sockets.
- **The flag ridge** (cloth): Knife-edge ridge strung with hundreds of faded prayer flags in five colours, a cairn topped with curled horns, small brass prayer wheels.

### Otherworld (5)

- **The stone village** (stone): Village square where everything is grey stone, stone bread on stone stalls, stone apple trees, a stone cat, stone washing on lines.
- **The hanging drops** (water): Spiral porcelain path beneath floating blue roofs, long strings of water drops hanging motionless in rows, a round mirror pool, upturned parasols.
- **The half-drawn village** (paper): Blank white land with houses drawn only in black ink outline, one roof coloured red, a road ending in a brush stroke.
- **The drum plain** (cloth): Flat orange plain with huge upright round red hides laced on hoops, white finger marks, a row of padded clubs, long stretched cords.
- **The upside-down glacier** (snow): White valley with a blue glacier hanging upside down above it, snow piled in columns that nearly meet, a line of small cairns.

### Ruins (5)

- **The termite cathedral** (earth): Ruined nave swallowed by lumpy orange termite mounds, pillars bored full of holes, beds of cream fungus, a tilted rose window.
- **The giants' hall** (stone): Colossal grey hall, a fallen spoon long as a ship, a table high as a cliff with hide huts clustered between its legs.
- **The octopus mosaic** (tile): Square desert trench exposing a bright floor mosaic of a purple octopus, a string grid, snapped columns, baskets of sand, sieves.
- **The briar cathedral** (plants): Roofless cathedral filled wall to wall with briars and crimson roses, blooms pushing through window tracery, green light on a toppled organ.
- **The automaton theatre** (metal): Small domed theatre with rows of slumped brass automatons in the seats, a stage floor of cogs, a cracked silver moon disc.

### Sanctum (6)

- **The great balance** (sand): Cloister floored with rippled gold sand, an immense copper balance between thin blue pillars, one pan full of stones, rolled rugs.
- **The sunken library** (paper): Flooded library of leaning shelves, swollen pages floating on brown water, chained lecterns, purple tentacles wrapped round the gallery rails.
- **The coral chapel** (rock): Chapel grown from pink coral, sea-fan windows, an anemone altar, ankle-deep clear water, silver fish, pews crusted with limpets.
- **The pipe temple** (metal): White hall crowded with five rows of giant silver organ pipes, a crawling path between them, great leather bellows, a shell-shaped stair.
- **The broken palm dome** (glass): Vast cracked glass dome on white iron ribs, jungle palms bursting through the panes, orchid baskets, a green spiral stair.
- **The honey choir** (marble): White marble choir overrun by golden honeycomb, amber honey pooling around kneeling statues, sealed wax cells over the stalls, huge bees.

### Settlement (6)

- **The maypole green** (cloth): Village green beneath a web of long ribbons from one tall maypole, pink, yellow and white bunting, cider barrels, a low flower stage.
- **The weaving mill** (brick): Endless mill floor between sooty yellow brick walls, ranks of iron looms, leather belts up to ceiling shafts, drifts of white lint.
- **The mask shop** (paper): Small shop with walls of staring painted paper masks, gold suns, white beaks, red devils, loose ribbons, paste bowls, one oval mirror.
- **The slime street** (water): Town street filled to the window sills with lime-green slime, tilted lamp posts, a floating cart, dripping shop signs, fat bubbles.
- **The chimney row** (tile): Black slope packed with bulging terracotta chimneys, pot-shaped doorways, a street paved in broken red glaze, handles for stair rails.
- **The grey netstead** (wood): Silver-grey timber longhouses round a five-sided yard, shaggy turf roofs, hooped fish nets on poles, a gate made from whale jaws.

### Stronghold (4)

- **The shield wall** (metal): Round wall made of hundreds of overlapping painted shields, red, yellow and blue, a narrow ice ditch, a park of grey sleds.
- **The wing bastion** (plaster): Twin smooth white walls on a mountain ledge, held apart by huge wing-shaped braces, a narrow court between, blue doors, rows of nesting perches.
- **The tub hall** (tile): Pale green tiled asylum hall, rows of lidded bathtubs, brass shower cages, coiled hoses, a black tentacle pushed through the cracked ceiling.
- **The keep of nine locks** (stone): Many-sided block of orange sandstone with small blue doors scattered at odd heights, outside ladders, nine round keyholes tall as windows.

### Wastes (2)

- **The rib arches** (bone): Corridor of gigantic bleached ribs curving over a cracked salt pan, a skull big as a house, tattered awnings tied between ribs.
- **The red narrows** (rock): Slot canyon of flowing orange and crimson stripes, walls almost touching, a thin strip of blue sky, smooth sandy floor, a wedged boulder.

### Waterside (4)

- **The pearl pools** (water): Terraced turquoise tide pools spilling into each other, violet starfish, giant open clams with pearls, pink weed, stepping rocks.
- **The wreck strand** (sand): Wide grey beach with three broken ships heaped together, torn sails half buried in sand, a leaning anchor, rolling barrels, bottle drifts.
- **The great dam** (stone): Curving stone dam with a row of red iron sluice wheels, a foaming white spillway, a gear tower, deep blue water held behind.
- **The shell market** (bone): Sea cave with stalls built from giant scallop shells, glowing blue pools, coral counters, ropes of green glass floats, whale-jaw doorways.

### Wilderness (5)

- **The spinning grove** (cloth): Grove wrapped in thick white spider silk, trunks joined by hanging sheets, barrel-sized cocoons, egg clusters like pearls, black needles below.
- **The sunken colossus** (metal): Rusted clockwork giant sunk to its chest in a black swamp, moss on its shoulders, one raised hand, broken gears, lily pads, herons.
- **The heart-tree** (plants): Colossal jungle trunk strangled by red thorn vines, meat-pink flowers wide as carts, curtains of hanging roots, blue butterflies.
- **The crystal hollow** (crystal): Dell of corkscrew violet trees with pink crystal clusters growing from the bark, floating pebbles, standing stones carved with eyes, lilac grass.
- **The wax stones** (rock): Ring of tall leaning grey stones on a bald green hill, red and white wax dripped thick down their sides, straw effigies on poles, a flat altar slab.
