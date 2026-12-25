# Place art: the fort's buildings and the quest locations

How a room or a quest location is conceived: its principles, its table and its steps (D-1103 point 2213). Start with [art §2](art.md#before-changing-or-testing-a-style). The layers, tiers, facade and staging of a room are in [scene-art.md](scene-art.md#for-the-rooms-when-they-are-redone); the accepted pictures in [concept-art.md](concept-art.md); the backdrop list for splashes and events, its fort rooms a pool of ideas for this table, is [places.md](places.md).

**Status: every building name here is a placeholder** (pt 2253). The next step is a concept pass on the buildings themselves, step 1 below, which settles what each one is and its final name; no more room art before it. The way of drawing and the pilots of rounds 1 to 6 are approved (pt 2251). The rows are *Claude's* drafts. Page: E-0648 README.

## Principles

*Claude's proposal, with the designer's corrections of points 2213 to 2222 taken in.*

1. **The space first, then the furniture:** a tunnel, a barn, a ward, a tower top; not one box refurnished (pts 1876, 1909, FT-067).
2. **Natural before different** (pts 1861, 1877, 2213). Each room is what a real one would be. No colour, light or palette is assigned to a room; walls keep their natural materials, and colour comes from the things in it. The table has no colour column on purpose.
   - **Each room has its own mood** (pt 2328; `mood.py`; the Torture Chamber is the best example, pt 2337): one or two sentences say how the place feels and what lights it, and the light and colours follow: a rowdy alehouse lit gold by its fire; a dungeon that frightens, its coals red against cold stone; a cold hall where people are goods. **Never dark** (pt 2333): every room is clearly lit and its colours strong; the mood comes from its things and the colour of its light (*Claude's* check: `light.py`, about 30 to 45% light, like the Kitchen and the Library). *Claude's:* the picture of the fort is left out where it brings its gold, banners and plants along; the tier's praise ("grand, the finest") is left out of grim rooms; the people are tinted to the room's light, and their poses chosen to fit it.
   - **Background people, only in public places** (pts 2333, 2336): such a room has a few people painted into the picture, small, at the back, doing what makes sense there, as the guests at the Tavern's tables. Never in the Torture Chamber or the Handlers' Hall, whose cells are empty. The dark silhouettes in some work poses are part of the sprites, not background people, and stay (pt 2337).
   - **Believable first** (pt 2336): a room holds what a real one would, in the numbers a real one would: two kegs behind a tavern's bar, not a wall of them (the Tavern's row below still says a wall of casks: a placeholder for the concept table to replace).
   - **Of the background people:** They never move or take a place; the front floor stays free for the sprites. *Claude's:* about half as tall as the mercs in front or smaller; each clearly a grown adult, so the prompt gives their ages and builds.
   - **Vibrant and colourful, never overspecified** (pts 2238, 2242, 2251; the mood goes first, pt 2328): one short prompt for every room, built by E-0651 `rooms.py` from the row: the space, its main thing and one or two others, and the one foreground where the row has it. No line picks a colour or a place in the picture; the light belongs to the mood. About 185 words, the shared frame and style included.
3. **Things may stand anywhere, the middle of the floor included** (pt 2215). No empty strip is kept for the workers: once a room is drawn, a cheap vision read (Haiku) finds its five standing places, spread however the room allows (three left of a table, two right). Compose for two or three people, nearly every case.
   - **Workers may stand behind a piece** (pt 2219). A big piece in the middle, such as a planning table, goes on the room foreground layer, so a worker stands behind it. *Claude's:* such a piece is about waist high, and a worker whose sprite holds its own low prop gets a place clear to the side of it. Three layers: room, people, front pieces (pt 2238). Nobody stands in front of a front piece, so every place is behind one or beside it.
   - **One foreground at most** (pt 2299): a concept is the room image and, only where the room calls for it, ONE foreground item. Which rooms have one is settled in the concept step (pt 2300); the four now in the table are placeholders. Every other room has none, and nothing hangs in front of any room.
   - **How a room is drawn** (pts 2248, 2299, 2304; `blank.py`): one call paints the room EMPTY from its line, with two pictures attached: the tier's fort, and a blank screen with our sprites standing on it as the measure. The same sprites then go back on the same spots. A room with a foreground is painted whole, foreground included; separate calls then NAME the foreground: one lifts it out, one paints the room without it (`rooms.py`, `stage.py`; not yet tried together with the blank screen). A room image is never cropped or painted again.
   - **One storey, open floor across the front** (pt 2317, *Claude's*): a second storey or a gallery in the picture makes the furniture small and the people giants. Tall furniture runs up out of the picture, along the back; checked by measuring it against a person on the grid (`scalecheck.py`: a bookcase well over one person tall).
   - **A foreground that people stand behind** (pt 2322, *Claude's*; `lift.py`): the room is painted once with it; one call lifts it out by name (say what is part of it and what is not); code lines it up and takes the room's own pixels, so the room is never painted again. Code finds the point behind it, its top at the person's waist, and that person keeps full size.
   - **No ceilings** (pt 2301; say what the top edge cuts through, such as the chimney, the windows and the plaster (pt 2336), since "no ceiling" and "the walls run up" both failed on the Tavern): no room shows one; its walls run up out of the picture (*how is Claude's*).
   - **Below ground** (pt 2251): the same row and tier with one opening line changed: a room dug under the fort, its back wall bare rock and earth, no windows, lamps. The row's *Below ground* column gives another space only where the usual one needs sky or a window. Never below: the Gate, the Farm, the Pasture; always below: the Mine and the Port (pt 2258).
   - **Open rooms** (pts 2253, 2258): still one room of the fort, with its floor and side walls. Above the ground floor it is a balcony: a railing along the open back and nothing beyond it. Only a room that always stands on the ground has its own land behind it (the Farm's field, the Pasture's meadow, the Gate's road). The sky and all the outdoors, windows included, is transparent, and the game's panorama shows there.
   - **Where the people stand** (pts 2306, 2311, 2315; `point.py`): five feet points a room, tied to the job where a room has several (the launderer at the tubs, the bathers behind the bath), spare points for the rest. Haiku points on the finished empty room under a numbered grid, as in the sprites' effect scan; a close-up of the floor checks each point and a wrong one goes back to it (a hard room gets its floor dots read first). Places near the viewer, where a full-size sprite looks right. With the sprites in view it then says who should be smaller: some may, never all. Feet close to the bottom, 10 on the grid (pt 2317; *Claude's:* 92% down, just above the walkway; about 73% behind a foreground), people 17% of the width apart, and only someone farther back than the nearest may be smaller.
   - **Five in a line, the measure a room is drawn to** (pt 2304): by default the five stand in one line, at one depth and one size (*Claude's:* feet at 92%, 48% of the picture tall). A room with a foreground or a large obstacle places them otherwise, such as a barkeep behind the bar; its concept says where, and its blank screen shows it.
   - **The corridor** (pt 2294; *how is Claude's*): the walkway passes the whole front of the room and covers the lowest 7% of its picture. The floor runs level and dry to the bottom edge; water, pits and steps are at the back; The Prison's bars are its front, their door the way in. `corridor.py` shows a room behind the accepted facade, walkway and rail.
   - **How it is cut out** (pts 2258, 2263; E-0651 rounds 9 and 10): the front pieces are asked for with a real transparent background. The background comes back with the outdoors in flat magenta; `open.py` cuts it and, where the room has windows or glass, lays the same half see-through pane there. In the game all of them are plain transparent pictures.
   - **Seasons** (pts 2253, 2258): four pictures where plants show (Farm, Pasture, Garden, Thrall Yard), two (the usual one and winter) for any other room with a large open back, one for the rest. Each is painted from the one whole picture, so the room stays in place; snow and leaves lie only under the open sky. The front pieces stay the same.
   - **A room holds everyone the game puts there, not only its workers:** the next section (pts 2221, 2222).
4. **A standing place needs no prop of its own** (pts 1835, 2213, 2223): the worker's sprite brings what they work at (the anvil), and the table lists it apart, for the units' `work`. The room may still have such things as its own decoration: a spare anvil on the foreground of a Smithy, a desk in a Library.
5. **Fights do not shape a room** (pt 2215). If raids turn out cramped among the furniture, they move to the corridors.
6. **Every tier is a drawing of its own** (pt 2354; all the tier principles: [The six tiers](#the-six-tiers)): the image tool gets the building, how rich the tier is, its materials and a mood, and invents the room, layout included. One line says what kind of place this tier is (a cave, a kiln cellar, a drowned cistern), or the tool falls back to one layout (*Claude's*, E-0659). **Never attach another tier's picture or ask for the same room upgraded:** the tiers came out looking the same (E-0659). Vastly different is fine; Haiku finds the standing places picture by picture. The room shows its building's own tier, because the facade shows the Gate's (pt 1838).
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

## The six tiers

**Accepted** (pts 2405, 2408): one picture of the whole fort at each tier, [`hold/tiers/fort-T1.jpg` to `fort-T6.jpg`](../img/concept-art/hold/tiers/). They set the look of every building at that tier, its single rooms too. Made in E-0659 (`scratch.py`, round 18).

| Tier | The place | Above the ground | Basements | Season in the picture |
|---|---|---|---|---|
| 1 | the first home: handmade, humble, cosy | logs and planks | bare dug earth, timber props | spring |
| 2 | a small, plain castle, sturdy and cheap | rough brown stone, timber, clay tile roofs | rough brown fieldstone, timber | summer |
| 3 | a proud medieval castle | neat grey stone blocks, leaded glass, dark slate roofs | a dungeon of dark blue-grey stone | winter |
| 4 | a rich, luxurious castle | white-ish brick, dark polished hardwood for frames, doors and railings, red carpets, tapestries, blue slate roofs | whitewashed vaults, tiled floors | autumn |
| 5 | a royal palace | white marble and above all gold, a few accents of black granite | black marble edged with gold | late spring |
| 6 | a legendary palace | pale stone with emerald-green marble and mithril as accents, on pillars, arches and roofs | grey stone, mithril-blue pillars and arches | winter |

The table is what the brief names; the pictures lean on it freely.

**How a tier looks**

1. **The material tells the tier** (pts 2357, 2369), out of what the game builds with, and each step is plainly richer than the last. Never back to a poorer material: no wooden castle after a stone one (pt 2377). Tier 2 looks cheaper than tier 3 (pt 2382). **Gold begins at tier 5** (pts 2369, 2385).
2. **The rarest material is an accent** (pts 2387, 2405): black granite at tier 5, emerald and mithril at tier 6. As the wall of every room it came out flat.
3. **Always our game:** a medieval fantasy RPG. Never industrial, no pure orange, no tree roots for walls (pt 2361); a luxury castle, not a cabaret, so no curtains (pt 2369).
4. **The accepted layout at every tier** (pt 2361): five columns of wide rooms in straight storeys, the middle one the tallest, several storeys above the ground and several below, a walkway along each storey, stairs. Otherwise every tier is a building of its own (pt 2354).

**Above and below the ground**

5. **The two look noticeably different** (pt 2368): other materials, another light. A basement is what a mercenary company would really dig under its fort (pt 2370): no great caverns, crypts or temples.
6. **Nothing of the outdoors in a basement** (pt 2392): no window, no daylight, no farm; lamps light it warmly and clearly. Its rooms stand apart, never run together (pt 2377).
7. **The Farm is on the ground floor,** on the Gate's level, open to the fields (pts 2387, 2392).
8. **Windows suit the room** (pt 2390), never one window repeated: a garden's whole back is glass, a smithy has none. Ideas for each room: E-0659 `windows.py`.

**How a tier is drawn**

9. **From scratch** (pts 2354, 2401, 2406): no reference picture, neither of another tier nor of an older try. Editing or upgrading an old picture gave flat, pasted walls and tiers that all looked the same.
10. **Name the material, never design it** (pt 2401): "emerald-green marble", not "huge slabs with white veins". The brief is short: a sentence on the place, its materials once, the layout, the rooms, the season, "design it yourself, as beautiful as you can".
11. **High quality, drafts too** (pt 2363), GPT Image 2.6 Sunburst; about $0.12 a picture. *Claude's:* two takes of each, the designer picks.
12. *Claude's checks,* all read by Haiku: on which floor the farm stands, over a grid (asking only "is there a farm?" missed four in basements); any daylight below the ground; the materials, close up; the season (a leftover winter line put snow on every tier); every figure a clothed adult.

## Steps

1. **The buildings' concepts and final names** (pt 2253): what each building is, what happens in it, what each tier adds, where it may stand (any floor, the ground, below), its one foreground if any, and the name it keeps. **What tiers 1 to 6 look like: settled for the whole fort** ([The six tiers](#the-six-tiers)). **Six names and concepts a building** (pts 2339, 2344, 2411): proposed for all 53, waiting for the designer: E-0648 `tiers.txt`, which replaces the names and rooms of the table below once agreed. A concept is two short sentences: the main thing, then two or three others, in the tier's materials, with the tier's new goods; each tier another kind of room; nothing on how walls are made. **A name is descriptive** (pt 2413): alone, it says what the room is; no mascots, metaphors or proper names ("Lion Gate" was rejected). **Two names a building, a word in front at the other tiers** (pts 2423, 2424, 2426): a humble one for tiers 1 to 3 and a grander one from tier 4 (*Claude's:* the same switch for all): Reading Room, Quiet Reading Room, Scholars' Reading Room, Library, Royal Library, Arcane Library. An event says the first word or the second by the tier. The word in front is an improvement (pt 2417: not "Sand Arena"; pt 2426: never "Large"; pt 2429: never "Famous" or another word of reputation; "Master" only before a person, as in Master Hunter's Hut), short (not "Library of All Knowledge"), and one word never opens a whole tier (pt 2419, on "Castle"). It fits one room of a fort, also below ground; no name is used twice (*Claude's*); new goods show in the concept, not the name. All current names are placeholders until then; no room pictures yet (pt 2300).
2. The principles and columns, agreed. *Done.*
3. One line for every building, side by side; the designer reads them. Redone after step 1.
4. Full rows (the four tiers, the one foreground if any, windows and floor, a composition for the people of its row, the version below ground), then a read across the table for lookalikes.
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

| Building | The space | Below ground | The room image | The one foreground | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|
| **Gate** (accepted picture, kept) | a gate passage, open at the back onto the road | never | the big arch with its raised portcullis, spear racks | none | 2 guards: Punishers or Overseers picked at random, else mercs off duty (idle) | none: they stand in their own gear |
| **Library** | an aisle between tall bookshelves, running back to a window | an aisle between tall bookshelves, running back into the dark | a rolling ladder, bookcases running on up out of the picture | none | 1 Librarian (work); 1 merc visiting on a break (idle) | writing desk, open books, candle |
| **Arena** (v5: Colosseum) | the sand floor of an arena, the stands curving round behind | the same space | the great barred gate the fighters come out of, stepped benches, fire bowls | none | 1 Gladiator (wind-up, attack); 1 merc visiting on a break (idle) | sword and net, a practice post |
| **Salon** | a parlour with a small raised stage at the back | the same space | the stage with its curtain and harp, tall mirrors, a chandelier | none | 1 Courtier (work); 1 merc visiting on a break (idle) | wine glass, cards, a guest as a silhouette |
| **Archery Range** (v5: Tournament Grounds) | a long shooting balcony | a long tunnel of a shooting gallery | big round straw targets along the railing, pennants, a striped awning | none | 1 Marksman (wind-up, attack); 1 merc visiting on a break (idle) | bow and quiver |
| **Museum** (accepted picture, kept) | a hall of glass cases on a checkered floor | the same space | a giant beast skeleton, glass cases, masks | none | 1 Archaeologist (work); 1 merc visiting on a break (idle) | a carved slab on a pedestal, brush |
| **Garden** | a glasshouse, its whole back wall panes and iron ribs | a cave garden under glowing crystals | a stone fountain, climbing roses, a mossy path | none | 1 Gardener (work); 1 merc visiting on a break (idle) | watering can, shears, a potted shrub |
| **Menagerie** (v5: Zoo) | a half circle of enclosures round an open floor | the same space | a domed birdcage as tall as the room, a tiger behind bars, a fish tank | none | 1 Keeper (work); 1 merc visiting on a break (idle) | feed bucket, a small animal to feed |
| **Guild Hall** | a council chamber with stepped seats on both sides | the same space | the carved high seat under the company's banner | the round council table | 1 Steward (work); 1 merc visiting on a break (idle) | a lectern, ledger and gavel |
| **Hall of Arms** (v5: Armory) | a round white-plastered hall of arms | the same space | a sunburst of swords round one great shield, suits of armour | none | 1 Quartermaster (work); 1 merc visiting on a break (idle) | an armour stand and polishing cloth |
| **Port** | a stone quay in a great cave, an underground river behind it | always | a half-built wooden ship on its slipway, sails hung to dry, a hand crane | none | 1 Shipwright (work); 1 merc visiting on a break (idle) | a plank on trestles, mallet, tar pot |

#### Gatherers

| Building | The space | Below ground | The room image | The one foreground | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|
| **Farm** (accepted picture, kept) | crop beds under a light roof, their rows running on into a field behind | never | rows of vegetables, flax and many bright flowers, a fruit tree, a scarecrow | none | 5 Farmers (work) | hoe, watering can, a patch of soil |
| **Pasture** | a barn, open at the back onto its fenced meadow | never | a hayloft heaped to the roof, sheep and goats in pens, hens | none | 5 Herders (work) | a sheep to shear, a goat to milk |
| **Hunter's Lodge** | a log lodge with a hearth, open onto a balcony behind | a log-lined den with a hearth | an antler chandelier, hides stretched on frames, a stuffed bear | none | 5 Hunters (work) | a hide on a frame, scraping knife |
| **Work Yard** | a work balcony | a big underground yard with a stream along its back | a mountain of stacked logs with a timber crane, a brick kiln, a clay pit | none | 5 Laborers (work) | chopping block and axe, a shovel |
| **Mine** | a rock tunnel propped with timber, side shafts going off | always | a big lift wheel over the shaft, ore veins and crystals, cart rails | none | 5 Miners (work) | a rock face and pickaxe |

#### Workshops

| Building | The space | Below ground | The room image | The one foreground | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|
| **Workshop** | a long timber shed, planks stored up in the rafters | the same space | a tall frame saw over a whole log, ropes and tools | none | 5 Carpenters (work) | workbench, plane, vice |
| **Tailor's Shop** (v5: Tailor) | a cloth hall, long lengths of fabric hanging from the beams | the same space | a loom as wide as a bed, bolts of cloth, dye vats | none | 5 Tailors (work) | a dress form and needle, a small table |
| **Smithy** (accepted picture, kept) | a stone forge room | the same space | the forge under its iron hood, a tool wall, a coal box | none | 5 Smiths (work) | anvil, bellows, grindstone |
| **Alchemy Lab** | a vaulted cellar full of pipework | the same space | a fat copper still with its coils, shelves of bottles, a crocodile skeleton | none | 5 Alchemists (work) | a small table of flasks over a burner |
| **Apothecary** | an old shop with a counter along the back | the same space | a wall of little drawers with a ladder, brass scales | none | 5 Apothecaries (work) | mortar and pestle on a stand |
| **Kitchen** | a castle kitchen built round one huge hearth | the same space | turning spits over the fire, bread ovens | none | 5 Cooks (work) | a chopping table, a stew pot on a tripod |
| **Brewery** | a brewhouse on two levels, a catwalk above | the same space | three giant copper-lidded vats, pipes and taps, a fruit press | none | 5 Brewers (work) | a small tub and paddle |
| **Shrine** | a small chapel cut into living rock | the same space | an old carved tree trunk set round with candles, a spring in a basin, ribbons | none | 5 Priests (work) | a prayer stand with charms and incense |
| **Mage's Study** (v5: Mage Tower) | a round study with a stair curling up its wall | the same space | a big brass sphere of turning rings, star charts, a crystal cluster | none | 5 Mages (work) | a spell circle, a floating book |
| **Scriptorium** (accepted picture, kept) | a writing hall under a skylight | a writing hall under a high vault | bookshelves, stretched parchment | none | 5 Scribes (work) | a slanted desk, quill |
| **Atelier** | a high studio with one tall slanted window | a high cavern of a studio | a half-carved marble giant in its scaffold, a kiln, hung rugs | none | 5 Artists (work) | an easel, a small bust to carve |

#### Morale

| Building | The space | Below ground | The room image | The one foreground | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|
| **Mess Hall** | a vaulted dining hall seen down its length | the same space | one long feast table, company shields, a serving hatch | none | 1 Server (work); 2 mercs off duty (leisure) | a serving cart, a soup tureen; the resting mercs' own things |
| **Tavern** (accepted picture, new space) | a low taproom | the same space | a wall of huge casks, drinking nooks built into old barrels, a hearth | none | 1 Barkeep (work); 2 mercs off duty (leisure) | the end of a bar, a jug; the resting mercs' own things |
| **Bathhouse** | a tiled bath hall under a low dome | the same space | a round steaming pool at the back, a hot-stone stove, spouts shaped like lions | the round bath of steaming water | 1 Attendant (work); 2 mercs off duty (leisure) | a small tub to fill, a bucket; the resting mercs' own things |
| **Laundry** | a paved wash house, a stone water channel along its back wall | a wash cave with a stream along its back | steaming copper tubs, a big water wheel | none | 1 Launderer (work); 2 mercs off duty (leisure) | a washtub and board; the resting mercs' own things |
| **Infirmary** | a long ward, beds in a row down to a tall window | a long vaulted ward, beds in a row | white bed curtains, folding screens, a medicine cabinet | none | 1 Doctor (work); 2 Patients (rest) | a stool and tray of bandages |
| **Common Room** | a lounge with cushioned steps curving round the back | the same space | a round fire pit under a copper hood, bookshelves, water pipes | none | 1 Entertainer (work); 2 mercs off duty (leisure) | a lute and stool, a juggler's balls; the resting mercs' own things |
| **Dormitory** (accepted picture, new space) | a sleeping room under sloping beams | a sleeping room under a low vault | four beds built like ship's berths, patched quilts, coats on pegs | none | 1 Maid (work); 4 mercs off duty (rest) | a blanket to shake out; the resting mercs' own things |

#### Captives

| Building | The space | Below ground | The room image | The one foreground | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|
| **Prison** (accepted picture, new space) | one big stone cell shared by everyone in it | the same space | four straw beds, chains on the wall, a barred window | the closed row of iron bars with its locked door | 4 thralls off duty (rest) | their own blanket or pack |
| **Torture Chamber** (accepted picture, new space) | a round stone vault | the same space | a glowing coal pit under hanging chains, a rack, an iron cage | none | 5 Torturers (work) | a small brazier with irons |
| **Pillory Square** (v5: Pillory Hall) | a paved balcony with a stepped stone platform across it | an underground square, a stepped stone platform across its back | a line of pillories along the platform, a bell on a post, banners | none | 5 Punishers (wind-up, attack) | a pillory with a silhouette in it |
| **Guard Post** (v5: Watchtower) | a rampart open to the sky, with no roof, battlements along its back | a guard ledge looking down into a deep hall | a signal fire in its iron basket, a horn, arrow racks | none | 5 Overseers (wind-up, attack) | a bow drawn over the wall |
| **Thrall Mess** (accepted picture, kept) | a plain cook-room with a straw floor | the same space | a big soup pot in its brick hearth, a rough table along the back, a water barrel | none | 2 thralls off duty (leisure) | their own bowl and stool |
| **Discipline Yard** | a gravel-floored balcony | a wide underground yard | a treadwheel taller than two men, hanging cages, whipping posts | none | 2 thralls off duty (idle) | none |
| **Thrall Yard** (v5: Captive Yard) | a small court on a balcony, little doors at its sides | an underground court with little doors all round | a well, a fig tree growing through the paving | none | 2 thralls off duty (idle) | none |
| **Captive Market** | an auction room, stepped benches on both sides | the same space | the round sale block under a cloth canopy, cages, curtained boxes for rich buyers | none | 5 Traffickers (work) | a stand with a gavel, a silhouette on show |
| **Handlers' Hall** (v5: Broker's Hall) (accepted picture, kept) | a hall with an arch onto a corridor of cells | the same space | notices with sketched faces, restraints on pegs, a ledger desk | none | 3 Handlers (work); 2 captives being sold (idle) | a silhouette being trained (the Handlers'); the captive being sold is a sprite of its own |

#### Quest and other

| Building | The space | Below ground | The room image | The one foreground | Who stands there | What the worker's sprite brings |
|---|---|---|---|---|---|---|
| **War Room** | a panelled chamber hung with war banners | the same space | trophies, chests of maps, a war horn, a rack of spears | the big planning table with its map and little armies | 3 the quest's squad before it leaves (idle) | none: they stand at rest in their own gear |
| **Arsenal** | a thick-walled powder vault | the same space | racks of bottles and bombs, ropes | none | 1 spare, nobody yet | none |
| **Inn** | an entrance hall with a gallery of guest doors above | the same space | the wide wooden stair up to the gallery, a front desk, a key board | none | 5 Recruiters (work) | a small table with a mug and contract |
| **Reliquary** | a dark round vault, one lit niche beside another | the same space | a crowned casket on a stepped plinth, relics in the niches, an iron grille | none | 1 spare, nobody yet | none |
| **Training Hall** (v5: Training Ground) (accepted picture, new space) | a fencing hall | the same space | a climbing wall of ropes and pegs, weapon racks, targets | none | 2 Trainers (wind-up, attack); 2 mercs in training (the second place spare for now) (wind-up, attack) | a straw dummy |
| **Training Pit** (accepted picture, new space) | a round earth-walled fighting ring, a rope fence along its back | the same space | a scarred oak post, wooden swords on the wall | none | 2 Trainers (work); 2 thralls or captives in training (the second place spare for now) (changes: surprised, rest, work, angry, idle) | the Trainer's straw post and practice sword |
| **Market** | a covered street of stalls, running back | a vaulted underground street of stalls, running back | overlapping cloth awnings, big brass scales | none | 2 travelling traders, in later events (idle, talk) | the trader's own pack or small cart |
| **Contracts Office** | a clerks' office with a long counter toward the back | the same space | a wall of pigeonholes stuffed with tied papers, brass grilles, a wall clock | none | 2 mercs being loaned (idle) | none: they stand at rest in their own gear |
| **Warehouse** (accepted picture, new space) | a deep storehouse, racks on two levels | the same space | a loading crane with its hook, casks, cloth bales | none | 1 spare, nobody yet | none |
| **Embassy** (accepted picture, new space) | a reception hall lined with foreign flags | the same space | a wall map, letter racks, a carpet | none | 3 Envoys (work); 2 flex: more Envoys, or guests from events (work; guests idle, talk) | a small desk, seal and letters |
<!-- table:end -->
