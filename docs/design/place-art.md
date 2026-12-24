# Place art: the fort's buildings and the quest locations

How a room or a quest location is conceived: its principles, its table and its steps (D-1103 point 2213). Start with [art §2](art.md#before-changing-or-testing-a-style). The layers, tiers, facade and staging of a room are in [scene-art.md](scene-art.md#for-the-rooms-when-they-are-redone); the accepted pictures in [concept-art.md](concept-art.md); the backdrop list for splashes and events, its fort rooms a pool of ideas for this table, is [places.md](places.md).

**Status:** the building lines below are *Claude's first draft*, not yet read by the designer. Page: E-0648 README.

## Principles

*Claude's proposal, with the designer's corrections of points 2213 to 2222 taken in.*

1. **The space first, then the furniture:** a tunnel, a barn, a ward, a tower top; not one box refurnished (pts 1876, 1909, FT-067).
2. **Natural before different** (pts 1861, 1877, 2213). Each room is what a real one would be. No colour, light or palette is assigned to a room; walls keep their natural materials, and colour comes from the things in it. The table has no colour column on purpose.
3. **Things may stand anywhere, the middle of the floor included** (pt 2215). No empty strip is kept for the workers: once a room is drawn, a cheap vision read (Haiku) finds its five standing places, spread however the room allows (three left of a table, two right). Compose for two or three people, nearly every case.
   - **Workers may stand behind a piece** (pt 2219). A big piece in the middle, such as a planning table, goes on the room foreground layer, so a worker stands behind it. *Claude's:* such a piece is about waist high, and each standing place is marked in front or behind, since a worker whose sprite holds its own low prop needs a place in front.
   - **A room holds everyone the game puts there, not only its workers:** the next section (pts 2221, 2222).
4. **A standing place needs no prop of its own** (pts 1835, 2213, 2223): the worker's sprite brings what they work at (the anvil), and the table lists it apart, for the units' `work`. The room may still have such things as its own decoration: a spare anvil on the foreground of a Smithy, a desk in a Library.
5. **Fights do not shape a room** (pt 2215). If raids turn out cramped among the furniture, they move to the corridors.
6. **A tier grows the same room:** better made and fuller. The room itself shows its building's tier, because the facade shows the Gate's (pt 1838).
7. **One seamless facade; the kind shows in its details** (pts 2213, 2216): the bays share one facade, in the materials of the Gate's tier, and a kind of building swaps small details on it, such as decorative pillars for Prestige. The rooms have no family look.
8. **A location is a walk:** one landmark ties its rooms together, each room is a different space, the lair is the peak. (For step 6 below.)

## Who stands in a room

Taken from the base screen's own rules in v5 (`v5/src/web/hold/life.ts`) and the designer's points; the table's column gives each building's.

| Room | Who | Pose |
|---|---|---|
| Gatherers, Workshops, Inn, Embassy, Captive Market | the workers, up to 5 (pt 2198) | work |
| Morale | 1 worker, and 1 or 2 morale places for mercs off duty or on a break (pt 2222) | work; leisure |
| Dormitory | 1 Maid, and up to 4 mercs, as many as it houses (pt 2224) | work; rest |
| Infirmary | 1 Doctor, up to 2 Patients (pt 1160) | work; rest |
| Prestige | 1 worker, and 1 merc visiting on a break | work; idle |
| Torture Chamber, Pillory Hall, Watchtower | up to 3 workers; any more stand right behind a thrall in that thrall's room (pts 1448, 1786), so a room with a thrall in it may hold a pair | work; the Hall and the Watchtower also wind-up and attack (pt 2121) |
| Prison | up to 4 thralls off duty, as many as it houses (pt 2224) | rest |
| Thrall Mess, Discipline Yard, Captive Yard | thralls off duty or on a break, 1 or 2 (*the number Claude's*; pts 1085, 1875) | leisure in the Mess, idle in the yards |
| Broker's Hall | up to 3 Handlers, and the captive being sold (pt 2221) | work; idle |
| War Room | the quest's squad, up to 3, thralls among them (pt 2221) | idle |
| Contracts Office | the mercs being loaned, up to 2 (pt 2221; they waited at the Gate, pt 1177) | idle |
| Training Ground | 1 or 2 Trainers facing 1 merc in training (pt 1104) | wind-up and attack |
| Training Pit | 1 or 2 Trainers, and 1 thrall, or a captive being converted (pt 1449) | work; the trainee changes pose |
| Gate | nobody stays: newcomers walk in up the road (pt 1826), and the squad's homecoming plays here (pt 1818), so the road and the middle stay open | walk |
| Market | 1 or 2, for the travelling market of later events (pt 2225, FT-115); *Claude's reading: the visiting traders* | idle, talk |
| Arsenal, Reliquary, Warehouse | 1 spare place, nobody yet: kept in case it is needed later (pt 2227) | |

An attack pose is the sprite's widest, so those rooms need width beside each place (*Claude's*). A working unit on a break walks out along the corridor and its place is empty for a moment.

## Steps

1. The principles and columns, agreed.
2. One line for every building, side by side; the designer reads them.
3. Full rows (the four tiers, the front pieces, windows and floor, a composition for the people of its row, the version below ground), then a read across the table for lookalikes.
4. Pictures one at a time: four very different rooms, then one building through its four tiers, then the facade details.
5. The rest in bulk; the units' `work` rewritten to match (pt 1847).
6. The locations the same way: one line for each of the 360, one whole location of twelve rooms as a pilot, then the bulk.

## Facade details by kind (*Claude's draft*)

One facade a tier for the whole fort, by the Gate's tier, seamless from bay to bay (pt 2216). A building's kind shows by an alternate of the bay's details; the arch, the pillars' places and the edges where two bays meet stay the same.

| Kind | Its alternate |
|---|---|
| Prestige | decorative carved pillars, a small ornament over the arch |
| Gatherers | plain posts wound with climbing plants, a tool or two hung on them |
| Workshops | iron-strapped pillars, a hoist hook, a hanging picture sign |
| Morale | flower boxes and lanterns on the pillars |
| Captives | iron-studded pillars with rings and a hanging chain |
| Quest and other | plain pillars with a shield or weapons hung on them |

## The buildings (53)

Built from `buildings.tsv` by E-0648 `build.py`: edit the source, never this table.

<!-- table:start -->

#### Prestige

| Building | The space | Its things | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|
| **Gate** (accepted picture, kept) | a gate passage, open at the back onto the road | the big arch with its raised portcullis, spear racks, travellers' packs, cart ruts in the paving | nobody stays: newcomers walk in up the road, and the quest squad (up to 3) comes home here, so the middle stays open | none |
| **Library** | an aisle between tall bookshelves, running back to a window | a round reading table in the middle, a rolling ladder, a gallery of more books above, globes, a long green runner | 1 Librarian; 1 merc visiting on a break | writing desk, open books, candle |
| **Colosseum** | the sand floor of an arena, the stands curving round behind | a scarred stone pillar out in the sand, the great barred gate the fighters come out of, stepped benches, fire bowls, awnings | 1 Gladiator, in the attack poses; 1 merc visiting on a break | sword and net, a practice post |
| **Salon** | a parlour with a small raised stage at the back | the stage with its drawn curtain and harp, card tables along the wall, sofas, tall mirrors, a chandelier | 1 Courtier; 1 merc visiting on a break | wine glass, cards, a guest as a silhouette |
| **Tournament Grounds** | an open stand looking out over a mown field | a row of big round straw targets down the field, pennants, a striped awning, tiers of benches, arrow barrels | 1 Marksman; 1 merc visiting on a break | bow and quiver |
| **Museum** (accepted picture, kept) | a hall of glass cases on a checkered floor | glass cases standing about the floor, the giant beast skeleton on the wall, masks, a jewelled dagger, a stone lion, velvet ropes | 1 Archaeologist; 1 merc visiting on a break | a carved slab on a pedestal, brush |
| **Garden** | a glasshouse, its whole back wall panes and iron ribs | a two-tiered stone fountain in the middle, climbing roses, orange trees in pots, flower beds, a mossy path | 1 Gardener; 1 merc visiting on a break | watering can, shears, a potted shrub |
| **Zoo** | a half circle of enclosures round an open floor | a domed birdcage as tall as the room in the middle, a tiger behind bars, a fish tank, monkeys on ropes, straw | 1 Keeper; 1 merc visiting on a break | feed bucket, a small animal to feed |
| **Guild Hall** | a council chamber with stepped seats on both sides | a round council table in the middle, the carved high seat under the company's banner, a painted ceiling, trade shields | 1 Steward; 1 merc visiting on a break | a lectern, ledger and gavel |
| **Armory** | a round white-plastered hall of arms | a sunburst of swords round one great shield, suits of armour in niches, halberds, helmets on shelves | 1 Quartermaster; 1 merc visiting on a break | an armour stand and polishing cloth |
| **Port** | a boathouse, open at the back onto the water | a ship's hull on the slipway coming into the room, its ribs still bare, a figurehead, coiled rope, sails hung to dry, a hand crane | 1 Shipwright; 1 merc visiting on a break | a plank on trestles, mallet, tar pot |

#### Gatherers

| Building | The space | Its things | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|
| **Farm** (accepted picture, kept) | crop rows under a roof, open at the back onto the fields | the rows of green crops running out into the land, hanging onions, tools on the wall, a scarecrow, fruit trees | up to 5 Farmers | hoe, watering can, a patch of soil |
| **Pasture** | a barn, its big doors open onto a hillside | the hayloft, heaped to the roof, sheep and goats in pens, hens, milk churns, a feed trough | up to 5 Herders | a sheep to shear, a goat to milk |
| **Hunter's Lodge** | a log lodge with a hearth, a porch behind it on a lake | the antler chandelier, hides stretched on frames, drying fish, herbs, a stuffed bear | up to 5 Hunters | a hide on a frame, scraping knife |
| **Work Yard** | an open yard at the edge of the forest | a mountain of stacked logs with a timber crane, a stream, a clay pit, a brick kiln, a sawpit | up to 5 Laborers | chopping block and axe, a shovel |
| **Mine** | a rock tunnel propped with timber, side shafts going off | the big lift wheel over the shaft, ore veins and crystals, cart rails, lanterns, dripping water | up to 5 Miners | a rock face and pickaxe |

#### Workshops

| Building | The space | Its things | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|
| **Workshop** | a long timber shed, planks stored up in the rafters | a tall frame saw standing over a whole log, stacked boards, half-made chairs, rope coils, sawdust | up to 5 Carpenters | workbench, plane, vice |
| **Tailor** | a cloth hall, long lengths of fabric hanging from the beams | a loom as wide as a bed, bolts of cloth on shelves, dress forms, dye vats, a mirror | up to 5 Tailors | a dress form and needle, a small table |
| **Smithy** (accepted picture, kept) | a stone forge room | the forge under its iron hood, tool wall, coal box, water trough, a window, a spare anvil on a stump at the front | up to 5 Smiths | anvil, bellows, grindstone |
| **Alchemy Lab** | a vaulted cellar full of pipework | a fat copper still, its coils crossing the ceiling, shelves of bottles, a crocodile skeleton, a fume hood | up to 5 Alchemists | a small table of flasks over a burner |
| **Apothecary** | an old shop with a counter along the back | a wall of a hundred little drawers with a ladder, herbs hung from every beam, jars, brass scales, a leech tank | up to 5 Apothecaries | mortar and pestle on a stand |
| **Kitchen** | a castle kitchen built round one huge hearth | the wall-wide hearth with its turning spits, copper pans by size, bread ovens, hams, a stone sink | up to 5 Cooks | a chopping table, a stew pot on a tripod |
| **Brewery** | a brewhouse on two levels, a catwalk above | three giant vats, lidded in copper, hop sacks, pipes and taps, stacked casks, a fruit press | up to 5 Brewers | a small tub and paddle |
| **Shrine** | a small chapel cut into living rock | an old carved tree trunk set round with candles, a spring in a basin, wax-covered ledges, beehives, ribbons | up to 5 Priests | a prayer stand with charms and incense |
| **Mage Tower** | a round tower room, its stair curling up the wall | a big brass sphere of turning rings, shelves of scrolls, star charts, a crystal cluster, jars of light | up to 5 Mages | a spell circle, a floating book |
| **Scriptorium** (accepted picture, kept) | a writing hall under a skylight | pages hung out to dry on lines across the room, bookshelves, scroll racks, stretched parchment, ink jars | up to 5 Scribes | a slanted desk, quill |
| **Atelier** | a high studio with one tall slanted window | a half-carved marble giant in its scaffold, out on the floor, stacked canvases, a potter's kiln, hung rugs, spilled paint | up to 5 Artists | an easel, a small bust to carve |

#### Morale

| Building | The space | Its things | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|
| **Mess Hall** | a vaulted dining hall seen down its length | one long feast table down the middle, laid for everyone, benches, a serving hatch, company shields, bread baskets | 1 Server, 1 or 2 mercs at leisure | a serving cart, a soup tureen; the resting mercs' own things |
| **Tavern** (accepted picture, new space) | a low taproom | a wall of huge casks, drinking nooks built into old barrels, a hearth, tankards on pegs | 1 Barkeep, 1 or 2 mercs at leisure | the end of a bar, a jug; the resting mercs' own things |
| **Bathhouse** | a tiled bath hall under a low dome | the round steaming pool in the middle, a hot-stone stove, benches, towels, spouts shaped like lions | 1 Attendant, 1 or 2 mercs at leisure | a small tub to fill, a bucket; the resting mercs' own things |
| **Laundry** | a paved wash court with a stone channel | sheets hung in rows, one behind the other, a big water wheel, washing basins, baskets, pressed shirts | 1 Launderer, 1 or 2 mercs at leisure | a washtub and board; the resting mercs' own things |
| **Infirmary** | a long ward, beds in a row down to a tall window | the row of white-curtained beds, folding screens, a medicine cabinet, a wash stand | 1 Doctor, up to 2 Patients resting | a stool and tray of bandages |
| **Common Room** | a lounge with cushioned steps curving round the back | a round fire pit under a copper hood in the middle, floor cushions, bookshelves, game boards, water pipes | 1 Entertainer, 1 or 2 mercs at leisure | a lute and stool, a juggler's balls; the resting mercs' own things |
| **Dormitory** (accepted picture, new space) | an attic room under sloping beams | bunks built into the walls like ship's berths, patched quilts, a wardrobe, coats on pegs, a braided rug | 1 Maid, up to 4 mercs resting | a blanket to shake out; the resting mercs' own things |

#### Captives

| Building | The space | Its things | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|
| **Prison** (accepted picture, new space) | a cell block with a second row of cells above | the barred fronts, straw behind them, an iron stair, a wall of keys, torches, a drain | up to 4 thralls resting, off duty | their own blanket or pack |
| **Torture Chamber** (accepted picture, new space) | a round stone vault | a glowing coal pit in the middle under a ring of hanging chains, a rack, an iron cage, hung tools, a heavy bolted door | up to 3 Torturers; any more stand behind a thrall in its own room | a small brazier with irons |
| **Pillory Hall** | a stepped platform in a bare stone hall | a line of pillories along the top step, barred windows, a judge's bench, club racks, iron rings | up to 3 Punishers, in the attack poses; any more stand behind a thrall in its own room | a pillory with a silhouette in it |
| **Watchtower** | the top of a tower, open between the battlements | the signal fire in its iron basket, the yard far below, a horn, arrow racks, a trapdoor | up to 3 Overseers, in the attack poses; any more stand behind a thrall in its own room | a bow drawn over the wall |
| **Thrall Mess** (accepted picture, kept) | a plain cook-room with a straw floor | one long rough table, the big soup pot in its brick hearth, stacked bowls, sacks, a water barrel | 1 or 2 thralls at leisure, off duty | their own bowl and stool |
| **Discipline Yard** | a walled gravel yard | a treadwheel taller than two men, heaps of broken rock, hanging cages, a bell, whipping posts | 1 or 2 thralls idle, off duty | none |
| **Captive Yard** | a small court with little doors all round | a well in the middle, a fig tree growing through the paving, washing on a line, clay pots, straw mats | 1 or 2 thralls idle, off duty | none |
| **Captive Market** | an auction room, stepped benches on both sides | the round sale block in the middle under a cloth canopy, a bell on a post, cages, curtained boxes for rich buyers | up to 5 Traffickers | a stand with a gavel, a silhouette on show |
| **Broker's Hall** (accepted picture, kept) | a hall with an arch onto a corridor of cells | the corridor running back into the dark, notices with sketched faces, restraints on pegs, a broker's desk | up to 3 Handlers, and the captive being sold, idle | a silhouette being trained (the Handlers'); the captive being sold is a sprite of its own |

#### Quest and other

| Building | The space | Its things | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|
| **War Room** | a panelled chamber hung with war banners | a huge map table in the middle with little armies on it, trophies, scroll chests, a war horn, a rack of spears | the quest's squad, up to 3, idle, behind and beside the table | none: they stand at rest in their own gear |
| **Arsenal** | a thick-walled powder vault | racks of bottles and bombs up to the ceiling, powder kegs, rope, packed satchels, sand on the floor | 1 spare place, nobody yet | none |
| **Inn** | an entrance hall with a gallery of guest doors above | the wide wooden stair up to the gallery, a front desk, a key board, trunks, muddy boots by the fire | up to 5 Recruiters | a small table with a mug and contract |
| **Reliquary** | a dark round vault, one lit niche beside another | a crowned casket on a stepped plinth in the middle, relics in the niches, an iron grille, candles | 1 spare place, nobody yet | none |
| **Training Ground** (accepted picture, new space) | a fencing hall with a high ceiling | a climbing wall of ropes and pegs, weapon racks, targets, straw mats, high windows | 1 or 2 Trainers and 1 merc in training, all sparring | a straw dummy |
| **Training Pit** (accepted picture, new space) | a dug-out ring seen from its floor, earth walls and a rope fence | the ring's scarred oak post in the middle, log benches round the rim, weights, buckets, wooden swords | 1 or 2 Trainers at work, and 1 thrall or captive in training, its pose changing | the Trainer's straw post and practice sword |
| **Market** | a covered street of stalls, running back | overlapping cloth awnings in every colour, baskets of fruit and spice, hung pots, rugs, big brass scales | 1 or 2 travelling traders, when an event brings them | the trader's own pack or small cart |
| **Contracts Office** | a clerks' office with a long counter toward the back | a wall of pigeonholes stuffed with tied papers, brass grilles, a waiting bench, a strongbox, a wall clock | the mercs being loaned, up to 2, idle, before the counter | none: they stand at rest in their own gear |
| **Warehouse** (accepted picture, new space) | a deep storehouse, racks on two levels | the loading crane with its hook, crates, casks, sacks, cloth bales, a cat | 1 spare place, nobody yet | none |
| **Embassy** (accepted picture, new space) | a reception hall lined with foreign flags | the two rows of hanging flags, a wall map, letter racks, gift chests, a carpet | up to 5 Envoys | a small desk, seal and letters |
<!-- table:end -->
