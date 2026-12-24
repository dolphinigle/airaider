# Place art: the fort's buildings and the quest locations

How a room or a quest location is conceived: its principles, its table and its steps (D-1103 point 2213). Start with [art §2](art.md#before-changing-or-testing-a-style). The layers, tiers, facade and staging of a room are in [scene-art.md](scene-art.md#for-the-rooms-when-they-are-redone); the accepted pictures in [concept-art.md](concept-art.md); the backdrop list for splashes and events, its fort rooms a pool of ideas for this table, is [places.md](places.md).

**Status:** the building lines below are *Claude's first draft*, not yet read by the designer. Page: E-0648 README.

## Principles

*Claude's proposal, with the designer's corrections of point 2213 taken in.*

1. **The space first, then the furniture:** a tunnel, a barn, a ward, a tower top; not one box refurnished (pts 1876, 1909, FT-067).
2. **One thing seen first,** which names the building from across the fort and stays through all four tiers.
3. **Natural before different** (pts 1861, 1877, 2213). Each room is what a real one would be. No colour, light or palette is assigned to a room; walls keep their natural materials, and colour comes from the things in it. The table has no colour column on purpose.
4. **The floor is left empty** (pts 1835, 1900, 2213). A work place is an empty standing position, up to five. The worker's sprite brings the props (the anvil), so the room picture never draws them; the table lists them apart, for the units' `work`.
5. **A tier grows the same room:** better made and fuller. The room itself shows its building's tier, because the facade shows the Gate's (pt 1838).
6. **Facades show the kind** (pt 2213): one facade style per kind of building, in the materials of the Gate's tier. The rooms have no family look.
7. **A location is a walk:** one landmark ties its rooms together, each room is a different space, the lair is the peak. (For step 6 below.)

## Steps

1. The principles and columns, agreed.
2. One line for every building, side by side; the designer reads them.
3. Full rows (the four tiers, the front pieces, windows and floor, the version below ground), then a read across the table for lookalikes.
4. Pictures one at a time: four very different rooms, then one building through its four tiers, then the facade styles.
5. The rest in bulk; the units' `work` rewritten to match (pt 1847).
6. The locations the same way: one line for each of the 360, one whole location of twelve rooms as a pilot, then the bulk.

## Facade styles (*Claude's draft*)

Shape and fittings by kind; materials by the Gate's tier.

| Kind | Style |
|---|---|
| Prestige | a grand front: columns, a carved arch, statues in niches |
| Gatherers | a barn front: a wide opening, rough posts, climbing plants, tools hung outside |
| Workshops | a working front: heavy square piers, a hoist beam, a smoking chimney, a trade sign with a picture |
| Morale | a homely front: shutters, flower boxes, a small porch roof, lanterns |
| Captives | a prison front: iron grilles, studded beams, spikes, chains on rings |
| Quest and other | a company front: plain squared piers, shields, a noticeboard; the company's banner on one or two bays of the whole fort (pt 1842) |

## The buildings (53)

Built from `buildings.tsv` by E-0648 `build.py`: edit the source, never this table.

<!-- table:start -->

#### Prestige

| Building | The space | Seen first | Its other things | In the worker's sprite, never in the room |
|---|---|---|---|---|
| **Gate** (accepted picture, kept) | a gate passage, open at the back onto the road | the big arch with its raised portcullis | spear racks, travellers' packs, cart ruts in the paving | none: no workers |
| **Library** | an aisle between tall bookshelves, running back to a window | the rolling ladder on the tallest shelf | a gallery of more books above, globes, a long green runner | writing desk, open books, candle |
| **Colosseum** | the sand floor of an arena, the stands curving round behind | the great barred gate the fighters come out of | stepped benches, fire bowls, awnings, a dented shield wall | sword and net, a practice post |
| **Salon** | a parlour with a small raised stage at the back | the stage with its drawn curtain and harp | card tables along the wall, sofas, tall mirrors, a chandelier | wine glass, cards, a guest as a silhouette |
| **Tournament Grounds** | an open stand looking out over a mown field | a row of big round straw targets down the field | pennants, a striped awning, tiers of benches, arrow barrels | bow and quiver |
| **Museum** (accepted picture, kept) | a hall of glass cases on a checkered floor | the giant beast skeleton on the wall | masks, a jewelled dagger, a stone lion, velvet ropes | a carved slab on a pedestal, brush |
| **Garden** | a glasshouse, its whole back wall panes and iron ribs | a two-tiered stone fountain | climbing roses, orange trees in pots, flower beds, a mossy path | watering can, shears, a potted shrub |
| **Zoo** | a half circle of enclosures round an open floor | a domed birdcage as tall as the room | a tiger behind bars, a fish tank, monkeys on ropes, straw | feed bucket, a small animal to feed |
| **Guild Hall** | a council chamber with stepped seats on both sides | the carved high seat under the company's banner | a painted ceiling, trade shields, a carpet up the middle | a lectern, ledger and gavel |
| **Armory** | a round white-plastered hall of arms | a sunburst of swords round one great shield | suits of armour in niches, halberds, helmets on shelves | an armour stand and polishing cloth |
| **Port** | a boathouse, open at the back onto the water | a ship's hull on the slipway, ribs still bare | a figurehead, coiled rope, sails hung to dry, a hand crane | a plank on trestles, mallet, tar pot |

#### Gatherers

| Building | The space | Seen first | Its other things | In the worker's sprite, never in the room |
|---|---|---|---|---|
| **Farm** (accepted picture, kept) | crop rows under a roof, open at the back onto the fields | the rows of green crops running out into the land | hanging onions, tools on the wall, a scarecrow, fruit trees | hoe, watering can, a patch of soil |
| **Pasture** | a barn, its big doors open onto a hillside | the hayloft, heaped to the roof | sheep and goats in pens, hens, milk churns, a feed trough | a sheep to shear, a goat to milk |
| **Hunter's Lodge** | a log lodge with a hearth, a porch behind it on a lake | the antler chandelier | hides stretched on frames, drying fish, herbs, a stuffed bear | a hide on a frame, scraping knife |
| **Work Yard** | an open yard at the edge of the forest | a mountain of stacked logs with a timber crane | a stream, a clay pit, a brick kiln, a sawpit | chopping block and axe, a shovel |
| **Mine** | a rock tunnel propped with timber, side shafts going off | the big lift wheel over the shaft | ore veins and crystals, cart rails, lanterns, dripping water | a rock face and pickaxe |

#### Workshops

| Building | The space | Seen first | Its other things | In the worker's sprite, never in the room |
|---|---|---|---|---|
| **Workshop** | a long timber shed, planks stored up in the rafters | a tall frame saw standing over a whole log | stacked boards, half-made chairs, rope coils, sawdust | workbench, plane, vice |
| **Tailor** | a cloth hall, long lengths of fabric hanging from the beams | a loom as wide as a bed | bolts of cloth on shelves, dress forms, dye vats, a mirror | a dress form and needle, a small table |
| **Smithy** (accepted picture, kept) | a stone forge room | the forge under its iron hood | tool wall, coal box, water trough, a window | anvil, bellows, grindstone |
| **Alchemy Lab** | a vaulted cellar full of pipework | a fat copper still, its coils crossing the ceiling | shelves of bottles, a crocodile skeleton, a fume hood | a small table of flasks over a burner |
| **Apothecary** | an old shop with a counter along the back | a wall of a hundred little drawers with a ladder | herbs hung from every beam, jars, brass scales, a leech tank | mortar and pestle on a stand |
| **Kitchen** | a castle kitchen built round one huge hearth | the wall-wide hearth with its turning spits | copper pans by size, bread ovens, hams, a stone sink | a chopping table, a stew pot on a tripod |
| **Brewery** | a brewhouse on two levels, a catwalk above | three giant vats, lidded in copper | hop sacks, pipes and taps, stacked casks, a fruit press | a small tub and paddle |
| **Shrine** | a small chapel cut into living rock | an old carved tree trunk set round with candles | a spring in a basin, wax-covered ledges, beehives, ribbons | a prayer stand with charms and incense |
| **Mage Tower** | a round tower room, its stair curling up the wall | a big brass sphere of turning rings | shelves of scrolls, star charts, a crystal cluster, jars of light | a spell circle, a floating book |
| **Scriptorium** (accepted picture, kept) | a writing hall under a skylight | pages hung out to dry on lines across the room | bookshelves, scroll racks, stretched parchment, ink jars | a slanted desk, quill |
| **Atelier** | a high studio with one tall slanted window | a half-carved marble giant in its scaffold | stacked canvases, a potter's kiln, hung rugs, paint on the floor | an easel, a small bust to carve |

#### Morale

| Building | The space | Seen first | Its other things | In the worker's sprite, never in the room |
|---|---|---|---|---|
| **Mess Hall** | a vaulted dining hall seen down its length | the long feast table along the back, laid for everyone | benches, a serving hatch, company shields, bread baskets | a serving cart, a soup tureen |
| **Tavern** (accepted picture, new space) | a low taproom | a wall of huge casks | drinking nooks built into old barrels, a hearth, tankards on pegs | the end of a bar, a jug |
| **Bathhouse** | a tiled bath hall under a low dome | the round steaming pool | a hot-stone stove, benches, towels, spouts shaped like lions | a small tub to fill, a bucket |
| **Laundry** | a paved wash court with a stone channel | sheets hung in rows, one behind the other | a big water wheel, washing basins, baskets, pressed shirts | a washtub and board |
| **Infirmary** | a long ward, beds in a row down to a tall window | the row of white-curtained beds | folding screens, a medicine cabinet, a wash stand | a stool and tray of bandages |
| **Common Room** | a lounge with cushioned steps curving round the back | the round fire pit under a copper hood | floor cushions, bookshelves, game boards, water pipes | a lute and stool, a juggler's balls |
| **Dormitory** (accepted picture, new space) | an attic room under sloping beams | bunks built into the walls like ship's berths | patched quilts, a wardrobe, coats on pegs, a braided rug | a blanket to shake out |

#### Captives

| Building | The space | Seen first | Its other things | In the worker's sprite, never in the room |
|---|---|---|---|---|
| **Prison** (accepted picture, new space) | a cell block with a second row of cells above | the barred fronts, straw behind them | an iron stair, a wall of keys, torches, a drain | none: no workers |
| **Torture Chamber** (accepted picture, new space) | a round stone vault | a ring of chains hung over a glowing coal pit | a rack, an iron cage, hung tools, a heavy bolted door | a small brazier with irons |
| **Pillory Hall** | a stepped platform in a bare stone hall | a line of pillories along the top step | barred windows, a judge's bench, club racks, iron rings | a pillory with a silhouette in it |
| **Watchtower** | the top of a tower, open between the battlements | the signal fire in its iron basket | the yard far below, a horn, arrow racks, a trapdoor | a bow drawn over the wall |
| **Thrall Mess** (accepted picture, kept) | a plain cook-room with a straw floor | the big soup pot in its brick hearth | one long rough table, stacked bowls, sacks, a water barrel | none: thralls bring their own bowl and stool |
| **Discipline Yard** | a walled gravel yard | a treadwheel taller than two men | heaps of broken rock, hanging cages, a bell, whipping posts | none: no workers |
| **Captive Yard** | a small court with little doors all round | a fig tree growing through the paving | a well, washing on a line, clay pots, straw mats | none: no workers |
| **Captive Market** | an auction room, stepped benches on both sides | the round sale block under a cloth canopy | a bell on a post, cages, curtained boxes for rich buyers | a stand with a gavel, a silhouette on show |
| **Broker's Hall** (accepted picture, kept) | a hall with an arch onto a corridor of cells | the corridor running back into the dark | notices with sketched faces, restraints on pegs, a broker's desk | a silhouette being trained |

#### Quest and other

| Building | The space | Seen first | Its other things | In the worker's sprite, never in the room |
|---|---|---|---|---|
| **War Room** | a panelled chamber hung with war banners | the great map covering the back wall | trophies, a map table against the wall, scroll chests, a war horn | none: no workers |
| **Arsenal** | a thick-walled powder vault | racks of bottles and bombs up to the ceiling | powder kegs, rope, packed satchels, sand on the floor | none: no workers |
| **Inn** | an entrance hall with a gallery of guest doors above | the wide wooden stair up to the gallery | a front desk, a key board, trunks, muddy boots by the fire | a small table with a mug and contract |
| **Reliquary** | a dark round vault, one lit niche beside another | a crowned casket on a stepped plinth | relics in the niches, an iron grille, candles | none: no workers |
| **Training Ground** (accepted picture, new space) | a fencing hall with a high ceiling | a climbing wall of ropes and pegs | weapon racks, targets, straw mats, high windows | a straw dummy |
| **Training Pit** (accepted picture, new space) | a dug-out ring seen from its floor, earth walls and a rope fence | the ring's scarred oak post, thick as a tree | log benches round the rim, weights, buckets, wooden swords | a straw post and practice sword |
| **Market** | a covered street of stalls, running back | overlapping cloth awnings in every colour | baskets of fruit and spice, hung pots, rugs, big brass scales | none: no workers |
| **Contracts Office** | a clerks' office behind a long counter | a wall of pigeonholes stuffed with tied papers | brass grilles, a waiting bench, a strongbox, a wall clock | none: no workers |
| **Warehouse** (accepted picture, new space) | a deep storehouse, racks on two levels | the loading crane with its hook | crates, casks, sacks, cloth bales, a cat | none: no workers |
| **Embassy** (accepted picture, new space) | a reception hall lined with foreign flags | the two rows of hanging flags | a wall map, letter racks, gift chests, a carpet | a small desk, seal and letters |
<!-- table:end -->
