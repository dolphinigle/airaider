# Place art: the fort's buildings and the quest locations

How a room or a quest location is conceived: its principles, its table and its steps (D-1103 point 2213). Start with [art §2](art.md#before-changing-or-testing-a-style). The layers, tiers, facade and staging of a room are in [scene-art.md](scene-art.md#for-the-rooms-when-they-are-redone); the accepted pictures in [concept-art.md](concept-art.md); the backdrop list for splashes and events, its fort rooms a pool of ideas for this table, is [places.md](places.md).

**Status:** the building lines below are *Claude's first draft*, not yet read by the designer. Page: E-0648 README.

## Principles

*Claude's proposal, with the designer's corrections of points 2213 to 2222 taken in.*

1. **The space first, then the furniture:** a tunnel, a barn, a ward, a tower top; not one box refurnished (pts 1876, 1909, FT-067).
2. **Natural before different** (pts 1861, 1877, 2213). Each room is what a real one would be. No colour, light or palette is assigned to a room; walls keep their natural materials, and colour comes from the things in it. The table has no colour column on purpose.
   - **Vibrant and colourful, never overspecified** (pts 2238, 2242): every room shares one closing wording (rich, vibrant colour; colourful things; shadows with colour in them; E-0651 `tiers.py`), and no line picks a colour for a thing. A room's own words stay few: the space, its main piece, a handful of things.
3. **Things may stand anywhere, the middle of the floor included** (pt 2215). No empty strip is kept for the workers: once a room is drawn, a cheap vision read (Haiku) finds its five standing places, spread however the room allows (three left of a table, two right). Compose for two or three people, nearly every case.
   - **Workers may stand behind a piece** (pt 2219). A big piece in the middle, such as a planning table, goes on the room foreground layer, so a worker stands behind it. *Claude's:* such a piece is about waist high, and a worker whose sprite holds its own low prop gets a place clear to the side of it. Three layers: room, people, front pieces (pt 2238). Nobody stands in front of a front piece, so every place is behind one or beside it.
   - **Background or front** (*Claude's*, pt 2242, E-0651 round 5): the table lists them in two columns. **Front:** one to three loose pieces, waist high or lower, standing whole on the floor, that a person can stand behind; together no more than about half the room's width, so people show between them. **Background:** everything else: on the walls, built in, taller than a waist, or far back. Nothing is in both.
   - **The whole room first, then its layers** (pt 2248, the fort's rooms; the locations' way is open): call 1 draws the whole room, front pieces included, with the tier's fort attached. Two calls then work from that picture, side by side: the front pieces alone on magenta, and the room without them. Code compares both with the whole picture (`fit.py`: edges match 0.85 or more, no shift over 3 px; *Claude's line*); a layer that fails is redrawn. Wording: E-0651 `whole.py`.
   - **A room holds everyone the game puts there, not only its workers:** the next section (pts 2221, 2222).
4. **A standing place needs no prop of its own** (pts 1835, 2213, 2223): the worker's sprite brings what they work at (the anvil), and the table lists it apart, for the units' `work`. The room may still have such things as its own decoration: a spare anvil on the foreground of a Smithy, a desk in a Library.
5. **Fights do not shape a room** (pt 2215). If raids turn out cramped among the furniture, they move to the corridors.
6. **A tier grows the same room:** better made and fuller. The room itself shows its building's tier, because the facade shows the Gate's (pt 1838).
7. **One seamless facade; the kind shows in its details** (pts 2213, 2216): the bays share one facade, in the materials of the Gate's tier, and a kind of building swaps small details on it, such as decorative pillars for Prestige. The rooms have no family look.
8. **A location is a walk:** one landmark ties its rooms together, each room is a different space, the lair is the peak. (For step 6 below.)

## Who stands in a room

The most people each room is drawn for, who they are, and their sprite pose ([the frames](unit-art.md)). Taken from v5's base screen (`v5/src/web/hold/life.ts`) and the designer's points 2221 to 2234; at most five a room (pt 2198). Built from E-0648 `slots.tsv`: edit the source, never this table.

- **Two poses with a comma** play one after the other, or switch.
- **Control rooms** (Torture Chamber, Pillory Hall, Watchtower) draw five workers (pt 2229; v5 drew three); any more stand right behind a thrall in that thrall's room (pts 1448, 1786), so a room with a thrall in it may hold a pair.
- **Breaks:** a worker now and then walks out to a Morale or Prestige room (a thrall to the Prison or a thrall room) and stands there idle; its own place is empty meanwhile.
- **The Gate** has two guards (pt 2229). Newcomers walking in (pt 1826) and the squad coming home (pt 1818) take no places: they move past the guards, so the road and the middle stay open. The guards are two workers of the Pillory Hall or the Watchtower, picked at random, once either is built; else two mercs off duty (pt 2234). *Claude's:* picked for the week, idle, not drawn in their own room meanwhile; too few workers, and mercs off duty fill in; no Job, no change to their work.
- **The training rooms** are drawn for two Trainers and two trainees (pt 2229); the rule stays one trainee a building, the second place kept ready in case that changes (pt 2234).
- **The Embassy** has three places for Envoys and two flex places, for more Envoys or for guests an event brings (pt 2230). *Claude's:* a guest takes the place first, and the fourth and fifth Envoy are not drawn meanwhile; their work goes on.
- **The Contracts Office** takes over the loaned mercs, who waited at the Gate in v5 (pt 1177).
- *Claude's, open to change:* two places in the thrall rooms, two captives at the Broker's Hall (up to five with its Handlers), the traders' poses, and the Marksman's attack pose, after the Gladiator's and the Watchtower's (pt 2121).
- An attack pose is the sprite's widest, so those rooms need width beside each place (*Claude's*).

<!-- slots:start -->
| Building | Slots | Who | Pose |
|---|---|---|---|
| **Gate** | 2 | guards: Punishers or Overseers picked at random, else mercs off duty | idle |
| **Library** | 1 | Librarian | work |
|  | 1 | merc visiting on a break | idle |
| **Colosseum** | 1 | Gladiator | wind-up, attack |
|  | 1 | merc visiting on a break | idle |
| **Salon** | 1 | Courtier | work |
|  | 1 | merc visiting on a break | idle |
| **Tournament Grounds** | 1 | Marksman | wind-up, attack |
|  | 1 | merc visiting on a break | idle |
| **Museum** | 1 | Archaeologist | work |
|  | 1 | merc visiting on a break | idle |
| **Garden** | 1 | Gardener | work |
|  | 1 | merc visiting on a break | idle |
| **Zoo** | 1 | Keeper | work |
|  | 1 | merc visiting on a break | idle |
| **Guild Hall** | 1 | Steward | work |
|  | 1 | merc visiting on a break | idle |
| **Armory** | 1 | Quartermaster | work |
|  | 1 | merc visiting on a break | idle |
| **Port** | 1 | Shipwright | work |
|  | 1 | merc visiting on a break | idle |
| **Farm** | 5 | Farmers | work |
| **Pasture** | 5 | Herders | work |
| **Hunter's Lodge** | 5 | Hunters | work |
| **Work Yard** | 5 | Laborers | work |
| **Mine** | 5 | Miners | work |
| **Workshop** | 5 | Carpenters | work |
| **Tailor** | 5 | Tailors | work |
| **Smithy** | 5 | Smiths | work |
| **Alchemy Lab** | 5 | Alchemists | work |
| **Apothecary** | 5 | Apothecaries | work |
| **Kitchen** | 5 | Cooks | work |
| **Brewery** | 5 | Brewers | work |
| **Shrine** | 5 | Priests | work |
| **Mage Tower** | 5 | Mages | work |
| **Scriptorium** | 5 | Scribes | work |
| **Atelier** | 5 | Artists | work |
| **Mess Hall** | 1 | Server | work |
|  | 2 | mercs off duty | leisure |
| **Tavern** | 1 | Barkeep | work |
|  | 2 | mercs off duty | leisure |
| **Bathhouse** | 1 | Attendant | work |
|  | 2 | mercs off duty | leisure |
| **Laundry** | 1 | Launderer | work |
|  | 2 | mercs off duty | leisure |
| **Infirmary** | 1 | Doctor | work |
|  | 2 | Patients | rest |
| **Common Room** | 1 | Entertainer | work |
|  | 2 | mercs off duty | leisure |
| **Dormitory** | 1 | Maid | work |
|  | 4 | mercs off duty | rest |
| **Prison** | 4 | thralls off duty | rest |
| **Torture Chamber** | 5 | Torturers | work |
| **Pillory Hall** | 5 | Punishers | wind-up, attack |
| **Watchtower** | 5 | Overseers | wind-up, attack |
| **Thrall Mess** | 2 | thralls off duty | leisure |
| **Discipline Yard** | 2 | thralls off duty | idle |
| **Captive Yard** | 2 | thralls off duty | idle |
| **Captive Market** | 5 | Traffickers | work |
| **Broker's Hall** | 3 | Handlers | work |
|  | 2 | captives being sold | idle |
| **War Room** | 3 | the quest's squad before it leaves | idle |
| **Arsenal** | 1 | spare, nobody yet | none |
| **Inn** | 5 | Recruiters | work |
| **Reliquary** | 1 | spare, nobody yet | none |
| **Training Ground** | 2 | Trainers | wind-up, attack |
|  | 2 | mercs in training (the second place spare for now) | wind-up, attack |
| **Training Pit** | 2 | Trainers | work |
|  | 2 | thralls or captives in training (the second place spare for now) | changes: surprised, rest, work, angry, idle |
| **Market** | 2 | travelling traders, in later events | idle, talk |
| **Contracts Office** | 2 | mercs being loaned | idle |
| **Warehouse** | 1 | spare, nobody yet | none |
| **Embassy** | 3 | Envoys | work |
|  | 2 | flex: more Envoys, or guests from events | work; guests idle, talk |
<!-- slots:end -->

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

| Building | The space | Background | Front pieces | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|
| **Gate** (accepted picture, kept) | a gate passage, open at the back onto the road | the big arch with its raised portcullis, spear racks, cart ruts in the paving | travellers' packs in a heap at one side | 2 guards: Punishers or Overseers picked at random, else mercs off duty (idle) | none: they stand in their own gear |
| **Library** | an aisle between tall bookshelves, running back to a window | a rolling ladder, a gallery of more books above, a long green runner | a low round reading table with a globe on it | 1 Librarian (work); 1 merc visiting on a break (idle) | writing desk, open books, candle |
| **Colosseum** | the sand floor of an arena, the stands curving round behind | a scarred stone pillar out in the sand, the great barred gate the fighters come out of, stepped benches, fire bowls, awnings | a rack of blunt swords, a water bucket | 1 Gladiator (wind-up, attack); 1 merc visiting on a break (idle) | sword and net, a practice post |
| **Salon** | a parlour with a small raised stage at the back | the stage with its drawn curtain and harp, tall mirrors, a chandelier | a card table with its chairs, a low sofa | 1 Courtier (work); 1 merc visiting on a break (idle) | wine glass, cards, a guest as a silhouette |
| **Tournament Grounds** | an open stand looking out over a mown field | a row of big round straw targets down the field, pennants, a striped awning, tiers of benches | two arrow barrels, a bench | 1 Marksman (wind-up, attack); 1 merc visiting on a break (idle) | bow and quiver |
| **Museum** (accepted picture, kept) | a hall of glass cases on a checkered floor | glass cases standing about the floor, the giant beast skeleton on the wall, masks, a jewelled dagger, a stone lion | a low glass case, a pair of rope posts | 1 Archaeologist (work); 1 merc visiting on a break (idle) | a carved slab on a pedestal, brush |
| **Garden** | a glasshouse, its whole back wall panes and iron ribs | a two-tiered stone fountain in the middle, climbing roses, a mossy path | a flower bed in a stone border, an orange tree in a pot | 1 Gardener (work); 1 merc visiting on a break (idle) | watering can, shears, a potted shrub |
| **Zoo** | a half circle of enclosures round an open floor | a domed birdcage as tall as the room in the middle, a tiger behind bars, a fish tank, monkeys on ropes, straw | a low pen of small animals, a hay bale | 1 Keeper (work); 1 merc visiting on a break (idle) | feed bucket, a small animal to feed |
| **Guild Hall** | a council chamber with stepped seats on both sides | the carved high seat under the company's banner, a painted ceiling, trade shields | the round council table | 1 Steward (work); 1 merc visiting on a break (idle) | a lectern, ledger and gavel |
| **Armory** | a round white-plastered hall of arms | a sunburst of swords round one great shield, suits of armour in niches, halberds, helmets on shelves | a long glass case of fine blades | 1 Quartermaster (work); 1 merc visiting on a break (idle) | an armour stand and polishing cloth |
| **Port** | a boathouse, open at the back onto the water | a ship's hull on the slipway coming into the room, its ribs still bare, a figurehead, sails hung to dry, a hand crane | a shipwright's workbench, a stack of planks with coiled rope | 1 Shipwright (work); 1 merc visiting on a break (idle) | a plank on trestles, mallet, tar pot |

#### Gatherers

| Building | The space | Background | Front pieces | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|
| **Farm** (accepted picture, kept) | crop rows under a roof, open at the back onto the fields | the rows of green crops running out into the land, hanging onions, tools on the wall, a scarecrow, fruit trees | crates of picked vegetables, a wheelbarrow | 5 Farmers (work) | hoe, watering can, a patch of soil |
| **Pasture** | a barn, its big doors open onto a hillside | the hayloft, heaped to the roof, sheep and goats in pens, hens | a feed trough, milk churns | 5 Herders (work) | a sheep to shear, a goat to milk |
| **Hunter's Lodge** | a log lodge with a hearth, a porch behind it on a lake | the antler chandelier, hides stretched on frames, herbs, a stuffed bear | a low rack of drying fish, a pile of furs | 5 Hunters (work) | a hide on a frame, scraping knife |
| **Work Yard** | an open yard at the edge of the forest | a mountain of stacked logs with a timber crane, a stream, a clay pit, a brick kiln, a sawpit | a log on sawhorses, a heap of clay | 5 Laborers (work) | chopping block and axe, a shovel |
| **Mine** | a rock tunnel propped with timber, side shafts going off | the big lift wheel over the shaft, ore veins and crystals, cart rails, lanterns, dripping water | a small ore cart, a heap of ore | 5 Miners (work) | a rock face and pickaxe |

#### Workshops

| Building | The space | Background | Front pieces | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|
| **Workshop** | a long timber shed, planks stored up in the rafters | a tall frame saw standing over a whole log, rope coils, sawdust | a half-made chair, a stack of boards | 5 Carpenters (work) | workbench, plane, vice |
| **Tailor** | a cloth hall, long lengths of fabric hanging from the beams | a loom as wide as a bed, bolts of cloth on shelves, dress forms, dye vats, a mirror | a cutting table with cloth on it, a basket of yarn | 5 Tailors (work) | a dress form and needle, a small table |
| **Smithy** (accepted picture, kept) | a stone forge room | the forge under its iron hood, tool wall, coal box, a window | a spare anvil on a stump, a water trough | 5 Smiths (work) | anvil, bellows, grindstone |
| **Alchemy Lab** | a vaulted cellar full of pipework | a fat copper still, its coils crossing the ceiling, shelves of bottles, a crocodile skeleton, a fume hood | a low bench of bottles, a crate packed with straw | 5 Alchemists (work) | a small table of flasks over a burner |
| **Apothecary** | an old shop with a counter along the back | a wall of a hundred little drawers with a ladder, herbs hung from every beam, jars, brass scales, a leech tank | open sacks of dried herbs, a big stone mortar | 5 Apothecaries (work) | mortar and pestle on a stand |
| **Kitchen** | a castle kitchen built round one huge hearth | the wall-wide hearth with its turning spits, copper pans by size, bread ovens, hams, a stone sink | a long chopping table with food on it | 5 Cooks (work) | a chopping table, a stew pot on a tripod |
| **Brewery** | a brewhouse on two levels, a catwalk above | three giant vats, lidded in copper, hop sacks, pipes and taps, a fruit press | stacked casks, a sack of hops | 5 Brewers (work) | a small tub and paddle |
| **Shrine** | a small chapel cut into living rock | an old carved tree trunk set round with candles, a spring in a basin, wax-covered ledges, beehives, ribbons | a low ledge of candles and offerings | 5 Priests (work) | a prayer stand with charms and incense |
| **Mage Tower** | a round tower room, its stair curling up the wall | a big brass sphere of turning rings, shelves of scrolls, star charts, a crystal cluster, jars of light | a low table with a crystal ball and scrolls, a stack of books | 5 Mages (work) | a spell circle, a floating book |
| **Scriptorium** (accepted picture, kept) | a writing hall under a skylight | pages hung out to dry on lines across the room, bookshelves, scroll racks, stretched parchment, ink jars | a low chest of scrolls, a basket of rolled paper | 5 Scribes (work) | a slanted desk, quill |
| **Atelier** | a high studio with one tall slanted window | a half-carved marble giant in its scaffold, out on the floor, a potter's kiln, hung rugs, spilled paint | a potter's wheel, paint pots, canvases leaning on a stool | 5 Artists (work) | an easel, a small bust to carve |

#### Morale

| Building | The space | Background | Front pieces | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|
| **Mess Hall** | a vaulted dining hall seen down its length | one long feast table down the middle, laid for everyone, benches, a serving hatch, company shields | a serving bench with bread baskets and jugs | 1 Server (work); 2 mercs off duty (leisure) | a serving cart, a soup tureen; the resting mercs' own things |
| **Tavern** (accepted picture, new space) | a low taproom | a wall of huge casks, drinking nooks built into old barrels, a hearth, tankards on pegs | a barrel table with tankards, two stools | 1 Barkeep (work); 2 mercs off duty (leisure) | the end of a bar, a jug; the resting mercs' own things |
| **Bathhouse** | a tiled bath hall under a low dome | the round steaming pool in the middle, a hot-stone stove, spouts shaped like lions | a low bench with folded towels, a basket of sponges | 1 Attendant (work); 2 mercs off duty (leisure) | a small tub to fill, a bucket; the resting mercs' own things |
| **Laundry** | a paved wash court with a stone channel | sheets hung in rows, one behind the other, a big water wheel, pressed shirts | baskets of washing, a low basin | 1 Launderer (work); 2 mercs off duty (leisure) | a washtub and board; the resting mercs' own things |
| **Infirmary** | a long ward, beds in a row down to a tall window | the row of white-curtained beds, folding screens, a medicine cabinet | a low cot, a wash stand | 1 Doctor (work); 2 Patients (rest) | a stool and tray of bandages |
| **Common Room** | a lounge with cushioned steps curving round the back | a round fire pit under a copper hood in the middle, bookshelves, water pipes | floor cushions round a game board | 1 Entertainer (work); 2 mercs off duty (leisure) | a lute and stool, a juggler's balls; the resting mercs' own things |
| **Dormitory** (accepted picture, new space) | an attic room under sloping beams | bunks built into the walls like ship's berths, patched quilts, a wardrobe, coats on pegs, a braided rug | a travelling chest, a pair of boots | 1 Maid (work); 4 mercs off duty (rest) | a blanket to shake out; the resting mercs' own things |

#### Captives

| Building | The space | Background | Front pieces | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|
| **Prison** (accepted picture, new space) | a cell block with a second row of cells above | the barred fronts, straw behind them, an iron stair, a wall of keys, torches, a drain | a low plank bench, a bucket | 4 thralls off duty (rest) | their own blanket or pack |
| **Torture Chamber** (accepted picture, new space) | a round stone vault | a glowing coal pit in the middle under a ring of hanging chains, a rack, an iron cage, hung tools, a heavy bolted door | a low table of irons, a coil of chain | 5 Torturers (work) | a small brazier with irons |
| **Pillory Hall** | a stepped platform in a bare stone hall | a line of pillories along the top step, barred windows, club racks, iron rings | a judge's desk, a basket of old vegetables | 5 Punishers (wind-up, attack) | a pillory with a silhouette in it |
| **Watchtower** | the top of a tower, open between the battlements | the signal fire in its iron basket, the yard far below, a horn, arrow racks, a trapdoor | a crate of arrows, a coil of rope | 5 Overseers (wind-up, attack) | a bow drawn over the wall |
| **Thrall Mess** (accepted picture, kept) | a plain cook-room with a straw floor | one long rough table along the back, the big soup pot in its brick hearth, a water barrel | a stack of bowls on a low stool, a sack | 2 thralls off duty (leisure) | their own bowl and stool |
| **Discipline Yard** | a walled gravel yard | a treadwheel taller than two men, hanging cages, a bell, whipping posts | a heap of broken rock with a hammer | 2 thralls off duty (idle) | none |
| **Captive Yard** | a small court with little doors all round | a well in the middle, a fig tree growing through the paving, washing on a line | clay pots, a rolled straw mat | 2 thralls off duty (idle) | none |
| **Captive Market** | an auction room, stepped benches on both sides | the round sale block in the middle under a cloth canopy, a bell on a post, cages, curtained boxes for rich buyers | a low rope fence, a strongbox | 5 Traffickers (work) | a stand with a gavel, a silhouette on show |
| **Broker's Hall** (accepted picture, kept) | a hall with an arch onto a corridor of cells | the corridor running back into the dark, notices with sketched faces, restraints on pegs, a broker's desk | a low table of restraints and papers | 3 Handlers (work); 2 captives being sold (idle) | a silhouette being trained (the Handlers'); the captive being sold is a sprite of its own |

#### Quest and other

| Building | The space | Background | Front pieces | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|
| **War Room** | a panelled chamber hung with war banners | trophies, scroll chests, a war horn, a rack of spears | the planning table, a map and little armies on it | 3 the quest's squad before it leaves (idle) | none: they stand at rest in their own gear |
| **Arsenal** | a thick-walled powder vault | racks of bottles and bombs up to the ceiling, rope, packed satchels, sand on the floor | powder kegs, a crate of bombs | 1 spare, nobody yet | none |
| **Inn** | an entrance hall with a gallery of guest doors above | the wide wooden stair up to the gallery, a front desk, a key board, muddy boots by the fire | trunks and bags, a low table | 5 Recruiters (work) | a small table with a mug and contract |
| **Reliquary** | a dark round vault, one lit niche beside another | a crowned casket on a stepped plinth in the middle, relics in the niches, an iron grille | a low rail of candles | 1 spare, nobody yet | none |
| **Training Ground** (accepted picture, new space) | a fencing hall with a high ceiling | a climbing wall of ropes and pegs, weapon racks, targets, straw mats, high windows | a rack of practice swords, a rolled mat | 2 Trainers (wind-up, attack); 2 mercs in training (the second place spare for now) (wind-up, attack) | a straw dummy |
| **Training Pit** (accepted picture, new space) | a dug-out ring seen from its floor, earth walls and a rope fence | the ring's scarred oak post in the middle, log benches round the rim, wooden swords | a log bench, weights, a bucket | 2 Trainers (work); 2 thralls or captives in training (the second place spare for now) (changes: surprised, rest, work, angry, idle) | the Trainer's straw post and practice sword |
| **Market** | a covered street of stalls, running back | overlapping cloth awnings in every colour, hung pots, rugs, big brass scales | baskets of fruit and spice, a rolled rug | 2 travelling traders, in later events (idle, talk) | the trader's own pack or small cart |
| **Contracts Office** | a clerks' office with a long counter toward the back | a wall of pigeonholes stuffed with tied papers, brass grilles, a wall clock | a waiting bench, a strongbox | 2 mercs being loaned (idle) | none: they stand at rest in their own gear |
| **Warehouse** (accepted picture, new space) | a deep storehouse, racks on two levels | the loading crane with its hook, casks, cloth bales | crates and sacks, a cat asleep on one | 1 spare, nobody yet | none |
| **Embassy** (accepted picture, new space) | a reception hall lined with foreign flags | the two rows of hanging flags, a wall map, letter racks, a carpet | a gift chest, a low table with a tea set | 3 Envoys (work); 2 flex: more Envoys, or guests from events (work; guests idle, talk) | a small desk, seal and letters |
<!-- table:end -->
