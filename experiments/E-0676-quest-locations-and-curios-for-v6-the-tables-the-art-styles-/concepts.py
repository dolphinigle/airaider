#!/usr/bin/env python3
"""E-0676 round 3: the tables by docs/design/tables.md, with example rows. All rows Claude's draft. `python3 concepts.py` checks them."""
LANDS = ['Wilderness', 'Mountains', 'Caves', 'Waterside', 'Wastes', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum', 'Otherworld']
NEW = ['Catfolk Bazaar', 'Celestials', 'Devils', 'Dragon Throne', 'Eastern Empire', 'Elven Woods', 'Golems', 'Northern Jarldom', 'Orc Horde', 'Southern Isles', 'Western Kingdom', 'Wolfkin Tribes', 'Zombies']
# enemy | land | name | concept. The 13 newer enemies get new places; the other 23 keep the name (was: = a new one)
PLACES = '''
Catfolk Bazaar | Wilderness | The night market | A crowded market of silk tents between old trees, lit by hundreds of paper lanterns.
Catfolk Bazaar | Waterside | The spice harbour | A sunny stone quay where striped awnings shade heaps of bright spice.
Catfolk Bazaar | Stronghold | The auction house | A rich round hall with rows of velvet seats around a small stage, and locked storerooms below it.
Celestials | Mountains | The cloud monastery | A white monastery on a peak above the clouds, its courtyards joined by thin stone bridges.
Celestials | Ruins | The old observatory | A ruined hilltop observatory with a cracked dome and a great brass telescope.
Celestials | Otherworld | The court of heaven | A huge open court of white marble on top of the clouds, with tall thrones in a half circle.
Devils | Settlement | The gambling house | A grand house full of red carpets, dice tables and crystal lamps.
Devils | Stronghold | The black courthouse | A stern courthouse of black stone, with a high judge's bench and iron cages for the accused.
Devils | Caves | The prison pit | A round pit going deep into the earth, with a road winding down its walls past hundreds of cell doors.
Dragon Throne | Mountains | The dragon stairs | A stone stair of a thousand steps up a snowy mountain, with a guardhouse at every turn.
Dragon Throne | Caves | The gold vaults | Long polished halls cut into the rock, with rows of round bronze doors and gold bars in neat stacks.
Dragon Throne | Wastes | The ruby mine | A deep open pit in red desert sand, with ladders and wooden walkways down to the ruby seams.
Eastern Empire | Wilderness | The bamboo forest | A tall green bamboo forest with a stone path, small bridges and a wooden teahouse.
Eastern Empire | Mountains | The rice terraces | Flooded rice fields stepping down a green mountainside, with thatched farmhouses between them.
Eastern Empire | Stronghold | The winter palace | A walled palace of red pillars and curved roofs around wide snowy courtyards.
Elven Woods | Wilderness | The autumn woods | A forest of gold and red leaves, with carved stone arches over its paths.
Elven Woods | Waterside | The moon pools | A chain of round, still pools in a birch wood, with white stone steps down into the water.
Elven Woods | Stronghold | The living palace | A palace grown out of living trees, with halls of arched branches and floors of moss.
Golems | Wastes | The clay pits | Wide pits of wet grey clay with wooden cranes and rows of half-made clay men.
Golems | Caves | The iron foundry | A huge underground foundry with pots of molten iron hanging on chains.
Golems | Settlement | The golem village | A tidy stone village built for giants, with doors, benches and wells three times the usual size.
Northern Jarldom | Waterside | The longship harbour | A harbour of dark timber piers between steep cliffs, with longships pulled up beside grass-roofed boathouses.
Northern Jarldom | Mountains | The hot springs | Steaming blue pools between snowy black rocks, with log bathhouses beside them.
Northern Jarldom | Stronghold | The jarl's hall | A great timber hall on a hill, standing over a crowd of grass-roofed houses.
Orc Horde | Wastes | The boar races | A dusty round racetrack with log stands, and pens of giant boars behind it.
Orc Horde | Stronghold | The siege yard | A muddy walled yard full of half-built catapults, battering rams and siege towers.
Orc Horde | Sanctum | The drum temple | A round temple of hides and tusks, with drums taller than a man along its walls.
Southern Isles | Waterside | The coral island | A sunny island of white sand and palm trees, with bright coral in the shallow water around it.
Southern Isles | Settlement | The boat town | A town of boats and rafts tied together, joined by planks and shaded by colourful sails.
Southern Isles | Stronghold | The prince's palace | An open palace of white stone and blue tiles on a cliff above the sea, full of fountains.
Western Kingdom | Settlement | The tournament field | A green field with a jousting track, wooden stands and rows of bright striped tents.
Western Kingdom | Waterside | The river vineyards | Rows of grapevines on sunny hills above a slow river, with stone wine cellars.
Western Kingdom | Stronghold | The white castle | A proud white castle with blue roofs, a wide moat and a rose garden inside its walls.
Wolfkin Tribes | Wilderness | The snowy pines | A deep pine forest in snow, with hide tents, sledges and drying racks in its clearings.
Wolfkin Tribes | Mountains | The hawk cliffs | High windy cliffs with wooden ledges, ladders and big nests for hunting hawks.
Wolfkin Tribes | Caves | The winter dens | Warm round caves lined with furs, joined by low tunnels to one big fire hall.
Zombies | Wilderness | The old sawmill | A mossy sawmill beside a forest stream, with a big water wheel and tree trunks stacked high.
Zombies | Mountains | The snowed-in inn | A big wooden mountain inn, buried in snow up to its windows, with its front door broken in.
Zombies | Settlement | The old hospital | An old stone hospital with boarded-up windows, its long halls still full of beds.
Bandits | Wilderness | The robbers' woods | A thick old oak forest with a muddy cart road through it, and huts and rope bridges hidden up in the trees.
Bandits | Waterside | The pirate cove | A hidden harbour inside a big sea cave, with ships at anchor and plank houses along the walls.
Beasts | Wilderness | The hunting woods | A bright birch forest with fallen trunks, ferns and wide animal trails.
Beasts | Wastes | The canyon lands | A maze of deep red canyons with narrow paths, caves and dry riverbeds.
Constructs | Settlement | The mill town | A river town of tall workshops, with water wheels and huge wooden gears turning in every street.
Constructs | Wastes | The buried colossus | A giant bronze machine man half sunk in the desert, with ladders and doors leading inside.
Cultists | Caves | The temple under the town | A secret stone temple reached through ordinary house cellars, lit by hundreds of candles.
Cultists | Wastes | The sun pyramid | A stepped stone pyramid in the desert, with steep stairs outside and painted passages inside.
Demons | Mountains | The volcano | A black volcano with rivers of lava and iron bridges across them.
Demons | Ruins | The cursed city | A ruined black city with fire glowing in the cracks of its streets and chains between its towers.
Dragons | Caves | The hoard cavern | A vast cave with hills of gold coins, crowns and armour.
Dragons | Wastes | The glass desert | A desert melted into smooth green glass, with frozen waves and sharp glass spikes.
Eldritch | Settlement | The fishing village | A grey, rainy village of leaning houses and slimy piers, with nets hung over everything.
Eldritch | Sanctum | The forbidden library | A dark, endless library whose stairs and bookshelves bend in impossible directions.
Ensorcelled thralls | Settlement | The smiling town | A spotless little town of painted houses and flower boxes, every house exactly the same.
Ensorcelled thralls | Otherworld | The puppet stage | A giant theatre with painted streets and forests for scenery, and long strings hanging from above.
Gargoyles | Wilderness | The statue garden | An overgrown garden maze with dry fountains and mossy statues at every corner.
Gargoyles | Settlement | The rooftops | The steep slate roofs of a cathedral town, with chimneys and narrow walkways high above the streets.
Ghosts | Waterside | The ghost ship | A huge old sailing ship with torn sails, its decks and cabins covered in seaweed.
Ghosts | Stronghold | The feast hall | A dusty castle lit by blue candles, where every table is still set for a feast.
Greenskins | Caves | The warrens | A hollow hill full of round goblin holes, ladders and sagging rope bridges.
Greenskins | Ruins | The junk town | A crooked town built from old doors, broken carts and pieces of ships.
Inquisitors | Caves | The dungeons | Dark torture rooms and narrow stairs deep under a city, lit by glowing coals.
Inquisitors | Sanctum | The white cathedral | A huge, bare white cathedral with tall clear windows and long rows of plain benches.
Insects | Wilderness | The webbed forest | A dark forest wrapped in white spider silk, with webs as big as sails between the trees.
Insects | Otherworld | The great hive (was: The hive world) | The inside of a beehive as big as a city, with golden wax walls and pools of honey.
Mermen | Settlement | The harbour town | A busy port town with half its streets under water, where people walk on planks and row from door to door.
Mermen | Sanctum | The drowned temple | A sunken marble temple overgrown with coral, with air still trapped under its domes.
Plants | Ruins | The overgrown city | A fallen stone city covered in flowering vines, with trees growing up through its houses.
Plants | Sanctum | The glasshouse | A giant greenhouse whose plants have broken the glass and grown over every path.
Skeletons | Wastes | The bone flats | A flat white desert with the skeletons of giant beasts standing out of the sand.
Skeletons | Ruins | The necropolis | A whole city of grey stone tombs, with paved streets and squares like a real town.
Slavers | Waterside | The galley docks | A long stone quay with big rowing ships, piles of chain and cages waiting to be loaded.
Slavers | Stronghold | The thrall prison | A grey prison castle, with floor upon floor of barred cells around one deep yard.
Slimes | Caves | The sewers | Wide brick tunnels under a city, with green water running down the middle.
Slimes | Sanctum | The broken laboratory | A wizard's laboratory with smashed glass tanks and bright slime dripping down the shelves.
Soldiers | Waterside | The river crossing | A wide shallow river with a bridge of boats and earth walls on both banks.
Soldiers | Stronghold | The army fort (was: The fort) | A square wooden fort with straight rows of barracks around a drill yard.
Spirits | Waterside | The holy lake | A still lake with hundreds of tiny candle boats, and a wooden shrine on an island.
Spirits | Sanctum | The bell temple | A wooden hill temple with bells of every size hanging from its roofs and trees.
Tribesmen | Caves | The painted caves | Big dry caves with every wall covered in paintings of hunters and animals.
Tribesmen | Waterside | The stilt village | A village of reed huts on tall stilts in a lake, with canoes tied below.
Unknown | Waterside | The fog shore | A long grey beach in thick fog, with one empty rowing boat in the shallows.
Unknown | Settlement | The empty village | A village of thatched cottages with every door open, dinner still on the tables and nobody there.
Vampires | Caves | The blood cellars | Old brick wine cellars under a city, with coffins lying between the huge barrels.
Vampires | Stronghold | The dark castle | A tall black castle on a cliff, with long red-carpeted halls and narrow coloured windows.
'''
# name | space | concept | mood | a few of its things. The last one is the boss's
ROOMS = {"The robbers' woods": '''
Cart road | a road | A muddy road between huge oaks, blocked by a felled tree. | Too quiet | wheel ruts, ferns, a mossy milestone, a lost boot
Lookout oak | the foot of one giant tree | A giant old oak with a ladder up its trunk and a lookout platform in its branches. | Being watched | a coil of rope, a hunting horn, crows, acorns
Hidden spring | a rocky hollow | A small clear pool under mossy rocks, with ferns all around it. | Peaceful | wooden buckets, washing on a line, mushrooms, dragonflies
Camp kitchen | a round clearing | A trampled clearing with a deer roasting over a long fire and logs for seats. | Loud and cheerful | ale barrels, tin plates, onions on a string, a fiddle
Practice glade | long and narrow | A long glade with straw targets at the far end and arrows stuck in every tree. | Cocky | a bow rack, a pumpkin with an arrow in it, wooden swords, hay bales
Tree huts | platforms high in the trees | A ring of plank huts high in the oaks, joined by rope bridges. | Cosy | hammocks, lanterns, a pulley basket, patched blankets
Loot cave | a low cave | A low dry cave behind a curtain of ivy, stacked with stolen chests and barrels. | Greedy | rolled carpets, candlesticks, a church bell, sacks of flour
Chief's oak | inside a hollow tree | The inside of a giant hollow oak, with a big carved chair and stolen carpets on the floor. | Proud | a stag's antlers, a wine barrel, crossed swords, a fur-covered bed''',
'The snowed-in inn': '''
Front yard | an open yard | A deep snowy yard with a narrow path dug to the broken front door. | Cold and still | a shovel, an iced-over well, icicles, a lost mitten
Stables | a long row of stalls | A long wooden stable with empty stalls and snow blown in through its open doors. | Uneasy | horse blankets, hay, a lantern, a broken sledge
Taproom | a wide, low room | A low-beamed taproom with tables piled against its windows. | Desperate | beer mugs, a stuffed trout, a wood basket, candle stubs
Kitchen | a stone room around a hearth | A big stone kitchen with a cold hearth, hanging pans and old dough on the table. | As if the cook just left | strings of garlic, a cleaver, a flour sack, a butter churn
Guest corridor | a narrow corridor | A long crooked corridor of guest doors, some nailed shut and some broken open. | Frightening | a worn red carpet, boots outside a door, a dropped candle, scratch marks
Wine cellar | a cellar with a round ceiling | A stone cellar with huge barrels and shelves of dusty bottles. | Cramped | cobwebs, a ladder, wheels of cheese, a rat trap
Attic | a low room under the roof | A long attic under the roof beams, with old trunks and beds made up on the floor. | Sad | quilts, a rocking chair, a birdcage, a small round window
Dining hall | one tall, wide hall | A tall timber dining hall with a huge fireplace, and snow falling through a hole in its roof. | Grand and ruined | a long table, antler lamps, torn curtains, a fallen beam'''}
# room | name | concept | skill | what the player gets
CURIOS = {"The robbers' woods": '''
Cart road | Plunder cart | A covered cart full of stolen barrels, stuck in the mud with one wheel off. | Crafting | goods
Lookout oak | Beehive in an oak | A split oak trunk dripping with honey, with bees all around it. | Nature | goods
Camp kitchen | Pot of deer stew | A big black pot of stew bubbling over a fire, with bowls beside it. | Cooking | the squad heals
Practice glade | Sleeping guard dog | A huge brown dog asleep on its chain, right across the path. | Animal Handling | if it fails, one merc is injured
Tree huts | Snoring lookout | A big bearded robber fast asleep in a hammock, his crossbow on the floor. | Roguery | a captive
Loot cave | Prisoner in a cage | A cage of thick logs with an angry red-haired fighter inside, holding the bars. | Crafting | a recruit''',
'The snowed-in inn': '''
Front yard | Buried coach | A fine travelling coach sunk in the snow up to its windows, with trunks tied on its roof. | Athletics | a loot box
Stables | Lonely donkey | A shaggy donkey in the last stall, still carrying full saddlebags. | Animal Handling | goods
Taproom | Cold fireplace | A big stone fireplace with no fire in it and dry logs stacked beside it. | Survival | the squad heals
Guest corridor | Nailed-up door | A bedroom door covered in planks, with a hand waving through the gap. | Crafting | a recruit
Wine cellar | Locked brandy cage | A small barrel of old brandy behind an iron grille with a big padlock. | Roguery | gold
Attic | Body under a sheet | A body on a bed under a white sheet, one grey foot sticking out, with prayer candles around it. | Spirit | if it fails, one merc is injured'''}
def rows(s): return [[c.strip() for c in l.split('|')] for l in s.strip().splitlines()]
if __name__ == '__main__':
    import json, collections, re
    P = rows(PLACES); C = collections.Counter
    old = {l['name']: l['enemy'] for l in json.load(open(__file__.rsplit('/experiments', 1)[0] + '/v5/src/engine/data/locations.json'))['locations']}
    print(len(P), 'places,', len({p[0] for p in P}), 'enemies', C(C(p[0] for p in P).values())); assert all(len(p) == 4 and p[1] in LANDS for p in P)
    print('lands', C(p[1] for p in P)); print('one enemy, one land twice', [k for k, n in C((p[0], p[1]) for p in P).items() if n > 1])
    for p in P:
        nm = p[2].split(' (was: ')[0]; was = re.search(r'was: (.*)\)', p[2])
        if p[0] in NEW and nm in old: print('new name exists', nm)
        if p[0] not in NEW and old.get(was[1] if was else nm) != p[0]: print('not in data', p[2])
        if len(p[3].split()) > 24: print('long', p[2], len(p[3].split()))
    print('names twice', [k for k, n in C(p[2] for p in P).items() if n > 1]); w = [len(p[3].split()) for p in P]; print('words', min(w), sum(w) / len(w), max(w))
    print('giant/huge/big', sum(bool(re.search('giant|huge|great|big', p[3], re.I)) for p in P))
    for k in ROOMS: R = rows(ROOMS[k]); Q = rows(CURIOS[k]); print(k, len(R), {len(r) for r in R}, len(Q), {len(r) for r in Q}, [q[0] for q in Q if q[0] not in [r[0] for r in R]])
