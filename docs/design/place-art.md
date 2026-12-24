# Place art: the fort's buildings and the quest locations

How a room or a quest location is conceived: its principles, its table and its steps (D-1103 point 2213). Start with [art §2](art.md#before-changing-or-testing-a-style). The layers, tiers, facade and staging of a room are in [scene-art.md](scene-art.md#for-the-rooms-when-they-are-redone); the accepted pictures in [concept-art.md](concept-art.md); the backdrop list for splashes and events, its fort rooms a pool of ideas for this table, is [places.md](places.md).

**Status: every building name here is a placeholder** (pt 2253). The next step is a concept pass on the buildings themselves, step 1 below, which settles what each one is and its final name; no more room art before it. The way of drawing and the pilots of rounds 1 to 6 are approved (pt 2251). The rows are *Claude's* drafts. Page: E-0648 README.

## Principles

*Claude's proposal, with the designer's corrections of points 2213 to 2222 taken in.*

1. **The space first, then the furniture:** a tunnel, a barn, a ward, a tower top; not one box refurnished (pts 1876, 1909, FT-067).
2. **Natural before different** (pts 1861, 1877, 2213). Each room is what a real one would be. No colour, light or palette is assigned to a room; walls keep their natural materials, and colour comes from the things in it. The table has no colour column on purpose.
   - **Vibrant and colourful, never overspecified** (pts 2238, 2242, 2251): one short prompt for every room, built by E-0651 `room.py` from the row: the space, its main thing and two or three others, one or two front pieces. No line picks a colour, a light or a place in the picture. About 185 words, the shared frame and style included.
3. **Things may stand anywhere, the middle of the floor included** (pt 2215). No empty strip is kept for the workers: once a room is drawn, a cheap vision read (Haiku) finds its five standing places, spread however the room allows (three left of a table, two right). Compose for two or three people, nearly every case.
   - **Workers may stand behind a piece** (pt 2219). A big piece in the middle, such as a planning table, goes on the room foreground layer, so a worker stands behind it. *Claude's:* such a piece is about waist high, and a worker whose sprite holds its own low prop gets a place clear to the side of it. Three layers: room, people, front pieces (pt 2238). Nobody stands in front of a front piece, so every place is behind one or beside it.
   - **Background or front** (*Claude's*, pt 2242, E-0651 round 5): the table lists them in two columns. **Front** (pt 2263): one to three loose pieces, waist high or lower, standing whole on the floor, that a person can stand behind, and something hanging from the top edge, short, above the heads (the Garden's flower baskets, the Kitchen's pans); the Prison's are its bars, set wide enough for a face between them, with restraints before and above them (pt 2267); together no more than about half the room's width, so people show between them. **Background:** everything else: on the walls, built in, taller than a waist, or far back. Nothing is in both. The Gate has no front pieces (pt 2252).
   - **The whole room first, then its layers** (pt 2248, the fort's rooms; the locations' way is open): call 1 draws the whole room, front pieces included, with the tier's fort attached. Two calls then work from that picture, side by side: the front pieces alone, and the room without them; a room with nothing in front skips the front call (pt 2271) (`three.sh`). Code compares both with the whole picture (`fit.py`: edges match 0.85 or more, no shift over 3 px; *Claude's line*); a layer that fails is redrawn. Thin pieces such as the Prison's bars never come back exact, so code cuts them out of the whole picture (`thin.py`).
   - **Below ground** (pt 2251): the same row and tier with one opening line changed: a room dug under the fort, its back wall and ceiling bare rock and earth, no windows, lamps. The row's *Below ground* column gives another space only where the usual one needs sky or a window. Never below: the Gate, the Farm, the Pasture; always below: the Mine and the Port (pt 2258).
   - **Open rooms** (pts 2253, 2258): still one room of the fort, with its floor and side walls. Above the ground floor it is a balcony: a railing along the open back and nothing beyond it. Only a room that always stands on the ground has its own land behind it (the Farm's field, the Pasture's meadow, the Gate's road). The sky and all the outdoors, windows included, is transparent, and the game's panorama shows there.
   - **One scale for every building** (pts 2278 to 2283, 2288): people stand at 50% of the picture's height near the front (feet at 85%) and 47% behind the front pieces (feet at 76%); in a deep room such as the Library, 38% behind. Two steps: the first drawing is sent the fort and three of our sprites, for a first scale; the redraw is sent that room with the sprites standing in it at the target size, and builds the same room around them (a table reaches the thigh or waist). The front and background calls leave the people out, and `norm.py` crops the room until the drawn people match the target. *Replaced (pt 2294, Claude's way):* no crop and no redraw. `one.sh`: one painting from a short prompt that asks for a close view ("a person in it is half as tall as the picture") with the three sprites as size reference, two or three tries, `size.py` picks the one nearest the target (90% or more), then its front and its background.
   - **The top beam** (pt 2294): a slim beam of the tier's make runs along the whole top edge of every room. The foreground is only what hangs from it and what stands on the floor near the viewer.
   - **The corridor** (pt 2294; *how is Claude's*): the walkway passes the whole front of the room and covers the lowest 7% of its picture. The floor runs level and dry to the bottom edge; water, pits and steps are at the back; front pieces stand to the sides and leave a way in. The Prison's bars are its front, their door the way in. `corridor.py` shows a room behind the accepted facade, walkway and rail.
   - **How it is cut out** (pts 2258, 2263; E-0651 rounds 9 and 10): the front pieces are asked for with a real transparent background. The background comes back with the outdoors in flat magenta; `open.py` cuts it and, where the room has windows or glass, lays the same half see-through pane there. In the game all of them are plain transparent pictures.
   - **Seasons** (pts 2253, 2258): four pictures where plants show (Farm, Pasture, Garden, Thrall Yard), two (the usual one and winter) for any other room with a large open back, one for the rest. Each is painted from the one whole picture, so the room stays in place; snow and leaves lie only under the open sky. The front pieces stay the same.
   - **A room holds everyone the game puts there, not only its workers:** the next section (pts 2221, 2222).
4. **A standing place needs no prop of its own** (pts 1835, 2213, 2223): the worker's sprite brings what they work at (the anvil), and the table lists it apart, for the units' `work`. The room may still have such things as its own decoration: a spare anvil on the foreground of a Smithy, a desk in a Library.
5. **Fights do not shape a room** (pt 2215). If raids turn out cramped among the furniture, they move to the corridors.
6. **A tier grows the same room:** better made and fuller. The room itself shows its building's tier, because the facade shows the Gate's (pt 1838).
7. **One seamless facade; the kind shows in its details** (pts 2213, 2216): the bays share one facade, in the materials of the Gate's tier, and a kind of building swaps small details on it, such as decorative pillars for Prestige. The rooms have no family look.
8. **A location is a walk:** one landmark ties its rooms together, each room is a different space, the lair is the peak. (For step 7 below.)

## Who stands in a room

The most people each room is drawn for, who they are, and their sprite pose ([the frames](unit-art.md)). Taken from v5's base screen (`v5/src/web/hold/life.ts`) and the designer's points 2221 to 2234; at most five a room (pt 2198). Built from E-0648 `slots.tsv`: edit the source, never this table.

- **Two poses with a comma** play one after the other, or switch.
- **Control rooms** (Torture Chamber, Pillory Square, Guard Post) draw five workers (pt 2229; v5 drew three); any more stand right behind a thrall in that thrall's room (pts 1448, 1786), so a room with a thrall in it may hold a pair.
- **Breaks:** a worker now and then walks out to a Morale or Prestige room (a thrall to the Prison or a thrall room) and stands there idle; its own place is empty meanwhile.
- **The Gate** has two guards (pt 2229). Newcomers walking in (pt 1826) and the squad coming home (pt 1818) take no places: they move past the guards, so the road and the middle stay open. The guards are two workers of the Pillory Square or the Guard Post, picked at random, once either is built; else two mercs off duty (pt 2234). *Claude's:* picked for the week, idle, not drawn in their own room meanwhile; too few workers, and mercs off duty fill in; no Job, no change to their work.
- **The training rooms** are drawn for two Trainers and two trainees (pt 2229); the rule stays one trainee a building, the second place kept ready in case that changes (pt 2234).
- **The Embassy** has three places for Envoys and two flex places, for more Envoys or for guests an event brings (pt 2230). *Claude's:* a guest takes the place first, and the fourth and fifth Envoy are not drawn meanwhile; their work goes on.
- **The Contracts Office** takes over the loaned mercs, who waited at the Gate in v5 (pt 1177).
- *Claude's, open to change:* two places in the thrall rooms, two captives at the Handlers' Hall (up to five with its Handlers), the traders' poses, and the Marksman's attack pose, after the Gladiator's and the Guard Post's (pt 2121).
- An attack pose is the sprite's widest, so those rooms need width beside each place (*Claude's*).

<!-- slots:start -->
| Building | Slots | Who | Pose |
|---|---|---|---|
| **Gate** | 2 | guards: Punishers or Overseers picked at random, else mercs off duty | idle |
| **Library** | 1 | Librarian | work |
|  | 1 | merc visiting on a break | idle |
| **Arena** | 1 | Gladiator | wind-up, attack |
|  | 1 | merc visiting on a break | idle |
| **Salon** | 1 | Courtier | work |
|  | 1 | merc visiting on a break | idle |
| **Archery Range** | 1 | Marksman | wind-up, attack |
|  | 1 | merc visiting on a break | idle |
| **Museum** | 1 | Archaeologist | work |
|  | 1 | merc visiting on a break | idle |
| **Garden** | 1 | Gardener | work |
|  | 1 | merc visiting on a break | idle |
| **Menagerie** | 1 | Keeper | work |
|  | 1 | merc visiting on a break | idle |
| **Guild Hall** | 1 | Steward | work |
|  | 1 | merc visiting on a break | idle |
| **Hall of Arms** | 1 | Quartermaster | work |
|  | 1 | merc visiting on a break | idle |
| **Port** | 1 | Shipwright | work |
|  | 1 | merc visiting on a break | idle |
| **Farm** | 5 | Farmers | work |
| **Pasture** | 5 | Herders | work |
| **Hunter's Lodge** | 5 | Hunters | work |
| **Work Yard** | 5 | Laborers | work |
| **Mine** | 5 | Miners | work |
| **Workshop** | 5 | Carpenters | work |
| **Tailor's Shop** | 5 | Tailors | work |
| **Smithy** | 5 | Smiths | work |
| **Alchemy Lab** | 5 | Alchemists | work |
| **Apothecary** | 5 | Apothecaries | work |
| **Kitchen** | 5 | Cooks | work |
| **Brewery** | 5 | Brewers | work |
| **Shrine** | 5 | Priests | work |
| **Mage's Study** | 5 | Mages | work |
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
| **Pillory Square** | 5 | Punishers | wind-up, attack |
| **Guard Post** | 5 | Overseers | wind-up, attack |
| **Thrall Mess** | 2 | thralls off duty | leisure |
| **Discipline Yard** | 2 | thralls off duty | idle |
| **Thrall Yard** | 2 | thralls off duty | idle |
| **Captive Market** | 5 | Traffickers | work |
| **Handlers' Hall** | 3 | Handlers | work |
|  | 2 | captives being sold | idle |
| **War Room** | 3 | the quest's squad before it leaves | idle |
| **Arsenal** | 1 | spare, nobody yet | none |
| **Inn** | 5 | Recruiters | work |
| **Reliquary** | 1 | spare, nobody yet | none |
| **Training Hall** | 2 | Trainers | wind-up, attack |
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

1. **The buildings' concepts and final names** (pt 2253): what each building is, what happens in it, where it may stand (any floor, the ground, below), and the name it keeps. All current names are placeholders until this is settled with the designer.
2. The principles and columns, agreed. *Done.*
3. One line for every building, side by side; the designer reads them. Redone after step 1.
4. Full rows (the four tiers, the front pieces, windows and floor, a composition for the people of its row, the version below ground), then a read across the table for lookalikes.
5. Pictures one at a time: four very different rooms, then one building through its four tiers, then the facade details.
6. The rest in bulk; the units' `work` rewritten to match (pt 1847).
7. The locations the same way: one line for each of the 360, one whole location of twelve rooms as a pilot, then the bulk.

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

| Building | The space | Below ground | Background | Front, on the floor | Front, hanging at the top | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|---|
| **Gate** (accepted picture, kept) | a gate passage, open at the back onto the road | never | the big arch with its raised portcullis, spear racks | none | none | 2 guards: Punishers or Overseers picked at random, else mercs off duty (idle) | none: they stand in their own gear |
| **Library** | an aisle between tall bookshelves, running back to a window | an aisle between tall bookshelves, running back into the dark | a rolling ladder, a gallery of more books above | a reading table with a globe | a hanging lamp of coloured glass, reading-room banners | 1 Librarian (work); 1 merc visiting on a break (idle) | writing desk, open books, candle |
| **Arena** (v5: Colosseum) | the sand floor of an arena, the stands curving round behind | the same space | the great barred gate the fighters come out of, stepped benches, fire bowls | a rack of blunt swords | a row of pennants on ropes | 1 Gladiator (wind-up, attack); 1 merc visiting on a break (idle) | sword and net, a practice post |
| **Salon** | a parlour with a small raised stage at the back | the same space | the stage with its curtain and harp, tall mirrors, a chandelier | a card table, a low sofa | swags of heavy curtain, strings of glass beads | 1 Courtier (work); 1 merc visiting on a break (idle) | wine glass, cards, a guest as a silhouette |
| **Archery Range** (v5: Tournament Grounds) | a long shooting balcony | a long tunnel of a shooting gallery | big round straw targets along the railing, pennants, a striped awning | arrow barrels, a bench | the scalloped edge of the awning, paper lanterns | 1 Marksman (wind-up, attack); 1 merc visiting on a break (idle) | bow and quiver |
| **Museum** (accepted picture, kept) | a hall of glass cases on a checkered floor | the same space | a giant beast skeleton, glass cases, masks | a low glass case, rope posts | a flying-beast skeleton on wires | 1 Archaeologist (work); 1 merc visiting on a break (idle) | a carved slab on a pedestal, brush |
| **Garden** | a glasshouse, its whole back wall panes and iron ribs | a cave garden under glowing crystals | a stone fountain, climbing roses, a mossy path | a flower bed, an orange tree in a pot | hanging baskets spilling with flowers, trailing vines | 1 Gardener (work); 1 merc visiting on a break (idle) | watering can, shears, a potted shrub |
| **Menagerie** (v5: Zoo) | a half circle of enclosures round an open floor | the same space | a domed birdcage as tall as the room, a tiger behind bars, a fish tank | a low pen of small animals | small birdcages on chains, leafy branches | 1 Keeper (work); 1 merc visiting on a break (idle) | feed bucket, a small animal to feed |
| **Guild Hall** | a council chamber with stepped seats on both sides | the same space | the carved high seat under the company's banner, a painted ceiling | the round council table | the fringe of a great canopy, long company banners | 1 Steward (work); 1 merc visiting on a break (idle) | a lectern, ledger and gavel |
| **Hall of Arms** (v5: Armory) | a round white-plastered hall of arms | the same space | a sunburst of swords round one great shield, suits of armour | a glass case of fine blades | crossed banners on poles | 1 Quartermaster (work); 1 merc visiting on a break (idle) | an armour stand and polishing cloth |
| **Port** | a stone quay in a great cave, an underground river behind it | always | a half-built wooden ship on its slipway, sails hung to dry, a hand crane | a shipwright's workbench, a stack of planks | ropes, pulleys and a hanging lantern | 1 Shipwright (work); 1 merc visiting on a break (idle) | a plank on trestles, mallet, tar pot |

#### Gatherers

| Building | The space | Below ground | Background | Front, on the floor | Front, hanging at the top | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|---|
| **Farm** (accepted picture, kept) | crop beds under a light roof, their rows running on into a field behind | never | rows of vegetables, flax and many bright flowers, a fruit tree, a scarecrow | crates of cut flowers and vegetables | bundles of drying flowers and smokeleaf hung from the roof beam | 5 Farmers (work) | hoe, watering can, a patch of soil |
| **Pasture** | a barn, open at the back onto its fenced meadow | never | a hayloft heaped to the roof, sheep and goats in pens, hens | a feed trough, milk churns | a hay net and cow bells hung from the beam | 5 Herders (work) | a sheep to shear, a goat to milk |
| **Hunter's Lodge** | a log lodge with a hearth, open onto a balcony behind | a log-lined den with a hearth | an antler chandelier, hides stretched on frames, a stuffed bear | a drying rack, a pile of furs | strings of drying fish and herbs | 5 Hunters (work) | a hide on a frame, scraping knife |
| **Work Yard** | a work balcony | a big underground yard with a stream along its back | a mountain of stacked logs with a timber crane, a brick kiln, a clay pit | a log on sawhorses | a pulley with a hook and rope | 5 Laborers (work) | chopping block and axe, a shovel |
| **Mine** | a rock tunnel propped with timber, side shafts going off | always | a big lift wheel over the shaft, ore veins and crystals, cart rails | an ore cart, a heap of ore | hanging lanterns, roots | 5 Miners (work) | a rock face and pickaxe |

#### Workshops

| Building | The space | Below ground | Background | Front, on the floor | Front, hanging at the top | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|---|
| **Workshop** | a long timber shed, planks stored up in the rafters | the same space | a tall frame saw over a whole log, ropes and tools | a half-made chair, a stack of boards | saws and wooden frames hung from the rafters | 5 Carpenters (work) | workbench, plane, vice |
| **Tailor's Shop** (v5: Tailor) | a cloth hall, long lengths of fabric hanging from the beams | the same space | a loom as wide as a bed, bolts of cloth, dye vats | a cutting table, a basket of yarn | lengths of bright cloth draped from the beams | 5 Tailors (work) | a dress form and needle, a small table |
| **Smithy** (accepted picture, kept) | a stone forge room | the same space | the forge under its iron hood, a tool wall, a coal box | a spare anvil, a water trough | tongs, horseshoes and chains on a hanging rail | 5 Smiths (work) | anvil, bellows, grindstone |
| **Alchemy Lab** | a vaulted cellar full of pipework | the same space | a fat copper still with its coils, shelves of bottles, a crocodile skeleton | a low bench of bottles | copper pipes, hanging glass flasks | 5 Alchemists (work) | a small table of flasks over a burner |
| **Apothecary** | an old shop with a counter along the back | the same space | a wall of little drawers with a ladder, brass scales | sacks of dried herbs, a big stone mortar | thick bunches of drying herbs | 5 Apothecaries (work) | mortar and pestle on a stand |
| **Kitchen** | a castle kitchen built round one huge hearth | the same space | turning spits over the fire, bread ovens | a long chopping table with food on it | copper pans, sausages and garlic on a hanging rack | 5 Cooks (work) | a chopping table, a stew pot on a tripod |
| **Brewery** | a brewhouse on two levels, a catwalk above | the same space | three giant copper-lidded vats, pipes and taps, a fruit press | stacked casks | garlands of hops | 5 Brewers (work) | a small tub and paddle |
| **Shrine** | a small chapel cut into living rock | the same space | an old carved tree trunk set round with candles, a spring in a basin, ribbons | a low ledge of offerings | prayer ribbons and small bells | 5 Priests (work) | a prayer stand with charms and incense |
| **Mage's Study** (v5: Mage Tower) | a round study with a stair curling up its wall | the same space | a big brass sphere of turning rings, star charts, a crystal cluster | a low table of scrolls, a stack of books | a hanging model of the planets | 5 Mages (work) | a spell circle, a floating book |
| **Scriptorium** (accepted picture, kept) | a writing hall under a skylight | a writing hall under a high vault | bookshelves, stretched parchment | a chest of scrolls | pages hung out to dry on lines | 5 Scribes (work) | a slanted desk, quill |
| **Atelier** | a high studio with one tall slanted window | a high cavern of a studio | a half-carved marble giant in its scaffold, a kiln, hung rugs | a potter's wheel, paint pots | coloured cloths and paper lanterns | 5 Artists (work) | an easel, a small bust to carve |

#### Morale

| Building | The space | Below ground | Background | Front, on the floor | Front, hanging at the top | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|---|
| **Mess Hall** | a vaulted dining hall seen down its length | the same space | one long feast table, company shields, a serving hatch | a bench with bread baskets and jugs | hanging hams and a wheel of candles | 1 Server (work); 2 mercs off duty (leisure) | a serving cart, a soup tureen; the resting mercs' own things |
| **Tavern** (accepted picture, new space) | a low taproom | the same space | a wall of huge casks, drinking nooks built into old barrels, a hearth | a barrel table with tankards, stools | rows of hanging tankards, a string of lanterns | 1 Barkeep (work); 2 mercs off duty (leisure) | the end of a bar, a jug; the resting mercs' own things |
| **Bathhouse** | a tiled bath hall under a low dome | the same space | a round steaming pool at the back, a hot-stone stove, spouts shaped like lions | a bench with folded towels | hanging bath cloths, brass lamps | 1 Attendant (work); 2 mercs off duty (leisure) | a small tub to fill, a bucket; the resting mercs' own things |
| **Laundry** | a paved wash house, a stone water channel along its back wall | a wash cave with a stream along its back | steaming copper tubs, a big water wheel | baskets of washing, a low basin | washing on a line | 1 Launderer (work); 2 mercs off duty (leisure) | a washtub and board; the resting mercs' own things |
| **Infirmary** | a long ward, beds in a row down to a tall window | a long vaulted ward, beds in a row | white bed curtains, folding screens, a medicine cabinet | a low cot, a wash stand | bunches of herbs, a drawn-back white curtain | 1 Doctor (work); 2 Patients (rest) | a stool and tray of bandages |
| **Common Room** | a lounge with cushioned steps curving round the back | the same space | a round fire pit under a copper hood, bookshelves, water pipes | floor cushions round a game board | coloured lamps on chains | 1 Entertainer (work); 2 mercs off duty (leisure) | a lute and stool, a juggler's balls; the resting mercs' own things |
| **Dormitory** (accepted picture, new space) | a sleeping room under sloping beams | a sleeping room under a low vault | four beds built like ship's berths, patched quilts, coats on pegs | a travelling chest, a pair of boots | socks and shirts drying on a line, a lantern | 1 Maid (work); 4 mercs off duty (rest) | a blanket to shake out; the resting mercs' own things |

#### Captives

| Building | The space | Below ground | Background | Front, on the floor | Front, hanging at the top | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|---|
| **Prison** (accepted picture, new space) | one big stone cell with straw beds and chains on its walls, shared by everyone in it, seen through the closed row of iron bars across its whole front | the same space | four straw beds, a barred window, a water jug | the cell's iron bars, thin and set as wide apart as a person, with a door, and before the bars a wooden rack of shackles and neck irons, a coil of rope | chains with manacles, a ring of big keys | 4 thralls off duty (rest) | their own blanket or pack |
| **Torture Chamber** (accepted picture, new space) | a round stone vault | the same space | a glowing coal pit under hanging chains, a rack, an iron cage | a low table of irons | hanging chains and hooks | 5 Torturers (work) | a small brazier with irons |
| **Pillory Square** (v5: Pillory Hall) | a paved balcony with a stepped stone platform across it | an underground square, a stepped stone platform across its back | a line of pillories along the platform, a bell on a post, banners | a judge's desk, a basket of old vegetables | a string of ragged pennants | 5 Punishers (wind-up, attack) | a pillory with a silhouette in it |
| **Guard Post** (v5: Watchtower) | a rampart open to the sky, with no roof, battlements along its back | a guard ledge looking down into a deep hall | a signal fire in its iron basket, a horn, arrow racks | a crate of arrows, a coil of rope | none | 5 Overseers (wind-up, attack) | a bow drawn over the wall |
| **Thrall Mess** (accepted picture, kept) | a plain cook-room with a straw floor | the same space | a big soup pot in its brick hearth, a rough table along the back, a water barrel | a stack of bowls on a stool, a sack | strings of onions, wooden ladles | 2 thralls off duty (leisure) | their own bowl and stool |
| **Discipline Yard** | a gravel-floored balcony | a wide underground yard | a treadwheel taller than two men, hanging cages, whipping posts | a heap of broken rock with a hammer | chains and a hanging bell | 2 thralls off duty (idle) | none |
| **Thrall Yard** (v5: Captive Yard) | a small court on a balcony, little doors at its sides | an underground court with little doors all round | a well, a fig tree growing through the paving | clay pots, a rolled straw mat | patched washing on a line | 2 thralls off duty (idle) | none |
| **Captive Market** | an auction room, stepped benches on both sides | the same space | the round sale block under a cloth canopy, cages, curtained boxes for rich buyers | a low rope fence, a strongbox | the fringe of the cloth canopy, hanging price tags | 5 Traffickers (work) | a stand with a gavel, a silhouette on show |
| **Handlers' Hall** (v5: Broker's Hall) (accepted picture, kept) | a hall with an arch onto a corridor of cells | the same space | notices with sketched faces, restraints on pegs, a ledger desk | a low table of restraints | collars and ropes on a hanging rail | 3 Handlers (work); 2 captives being sold (idle) | a silhouette being trained (the Handlers'); the captive being sold is a sprite of its own |

#### Quest and other

| Building | The space | Below ground | Background | Front, on the floor | Front, hanging at the top | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|---|
| **War Room** | a panelled chamber hung with war banners | the same space | trophies, chests of maps, a war horn, a rack of spears | a big planning table with a map and little carved armies | captured banners | 3 the quest's squad before it leaves (idle) | none: they stand at rest in their own gear |
| **Arsenal** | a thick-walled powder vault | the same space | racks of bottles and bombs up to the ceiling, ropes | powder kegs | coils of rope and hanging fuses | 1 spare, nobody yet | none |
| **Inn** | an entrance hall with a gallery of guest doors above | the same space | the wide wooden stair up to the gallery, a front desk, a key board | trunks and bags | the inn's hanging sign, a lantern | 5 Recruiters (work) | a small table with a mug and contract |
| **Reliquary** | a dark round vault, one lit niche beside another | the same space | a crowned casket on a stepped plinth, relics in the niches, an iron grille | a low rail of candles | incense burners on chains | 1 spare, nobody yet | none |
| **Training Hall** (v5: Training Ground) (accepted picture, new space) | a fencing hall with a high ceiling | the same space | a climbing wall of ropes and pegs, weapon racks, targets | practice swords in a barrel, a rolled mat | climbing ropes and rings | 2 Trainers (wind-up, attack); 2 mercs in training (the second place spare for now) (wind-up, attack) | a straw dummy |
| **Training Pit** (accepted picture, new space) | a round earth-walled fighting ring, a rope fence along its back | the same space | a scarred oak post, wooden swords on the wall | a log bench, weights | a hanging sandbag, rope ends | 2 Trainers (work); 2 thralls or captives in training (the second place spare for now) (changes: surprised, rest, work, angry, idle) | the Trainer's straw post and practice sword |
| **Market** | a covered street of stalls, running back | a vaulted underground street of stalls, running back | overlapping cloth awnings, big brass scales | baskets of fruit and spice | awning edges, hung pots and lanterns | 2 travelling traders, in later events (idle, talk) | the trader's own pack or small cart |
| **Contracts Office** | a clerks' office with a long counter toward the back | the same space | a wall of pigeonholes stuffed with tied papers, brass grilles, a wall clock | a waiting bench, a strongbox | green-shaded hanging lamps | 2 mercs being loaned (idle) | none: they stand at rest in their own gear |
| **Warehouse** (accepted picture, new space) | a deep storehouse, racks on two levels | the same space | a loading crane with its hook, casks, cloth bales | crates and sacks, a cat asleep on one | a cargo net and a crane hook | 1 spare, nobody yet | none |
| **Embassy** (accepted picture, new space) | a reception hall lined with foreign flags | the same space | a wall map, letter racks, a carpet | a gift chest, a low table with a tea set | the fringe of foreign flags | 3 Envoys (work); 2 flex: more Envoys, or guests from events (work; guests idle, talk) | a small desk, seal and letters |
<!-- table:end -->
