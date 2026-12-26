#!/usr/bin/env python3
"""E-0676 rounds 3 and 4: the tables by docs/design/tables.md, with example rows. All rows Claude's draft. `python3 concepts.py` checks them."""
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
# Round 4: rooms as v5's (E-0398 curios/BRIEF.md), a combat stage: name | concept | what the squad stands on | sky | holds. No mood, no list of things (the designer)
ROOMS = {"The robbers' woods": '''
Cart road | A muddy cart road between huge old oaks. | Rutted mud | outdoors | fight or curio
Toll bridge | A broad plank bridge over a deep, misty gully, with a gate of rough branches at its end. | Planks | outdoors | fight or curio
Lookout oak | A giant oak with a ladder up its trunk to a lookout platform. | Earth and roots | outdoors | fight or curio
Hidden spring | A small clear pool under mossy rocks, with ferns all around it. | Moss | outdoors | fight or curio
Charcoal clearing | A burnt clearing with smoking charcoal mounds and a small turf hut. | Grey ash | outdoors | fight or curio
Thorn tunnel | A path through a tunnel of thorn bushes as high as a house. | Dirt | half covered | fight or curio
Practice glade | A long glade with straw targets and arrows stuck in every tree. | Short grass | outdoors | fight or curio
Robbers' camp | A ring of patched tents and lean-tos around a big cooking fire. | Trampled earth | outdoors | fight or curio
Tree huts | A ring of plank huts high in the oaks, joined by rope bridges. | Planks | half covered | fight or curio
Loot cave | A low dry cave stacked with stolen chests and barrels. | Sand | indoors | fight or curio
Sunken road | A deep road between steep banks full of roots, with an overturned coach against one side. | Rutted mud | outdoors | fight or boss
Hollow oak | The inside of a giant hollow oak, with a carved wooden throne at the back. | Stolen carpets | indoors | fight or boss''',
'The snowed-in inn': '''
Mountain road | A mountain road deep in snow, with the dark inn on the slope above it. | Packed snow | outdoors | fight or curio
Front yard | A snowy yard in front of the inn's broken front door. | Trodden snow | outdoors | fight or curio
Stables | A long wooden stable with rows of empty stalls. | Straw | indoors | fight or curio
Taproom | A low-beamed taproom with its windows boarded up from the inside. | Floorboards | indoors | fight or curio
Kitchen | A big stone kitchen with a cold hearth and rows of hanging pans. | Stone tiles | indoors | fight or curio
Wine cellar | A stone cellar with a round ceiling, lined with huge barrels. | Packed earth | indoors | fight or curio
Guest corridor | A long crooked corridor of bedroom doors, some nailed shut and some broken open. | Worn red carpet | indoors | fight or curio
Attic | A long attic under the roof beams, with beds made up on the floor. | Bare boards | indoors | fight or curio
Balcony | A covered wooden balcony looking out over white mountain peaks. | Snowy planks | half covered | fight or curio
Bathhouse | A small log bathhouse with a round pool frozen solid. | Stone tiles | indoors | fight or curio
Graveyard | A walled mountain graveyard with open graves and snow on its crooked headstones. | Trodden snow | outdoors | fight or boss
Dining hall | A tall timber dining hall with a huge fireplace, and snow falling through a hole in its roof. | Floorboards | indoors | fight or boss'''}
# name | concept | skills | what it can hold | the rooms it can stand in. v5's rules: one thing standing by itself, no wall, ceiling or ground needed; all 13 prizes and dangers covered; two rooms each
KEYS = ['gold', 'loot box', 'recruit', 'captive', 'material', 'goods', 'valuable item', 'heals the squad', 'next fight easier', 'danger: everyone is hurt', 'danger: next fight harder', 'danger: one injury', 'danger: the quest ends']
CURIOS = {"The robbers' woods": '''
Toll chest | An iron-bound chest with a coin slot in its lid, chained to a post. | Roguery, Smithing, Melee | gold | Toll bridge, Cart road
Box in a stump | A locked box hidden in a hollow tree stump, half covered with leaves. | Survival, Nature | loot box, valuable item | Lookout oak, Hidden spring
Plunder cart | A covered cart full of stolen barrels, with one wheel off. | Crafting, Athletics | goods | Cart road, Robbers' camp
Poacher's trophy | A stag's skull with enormous antlers, fixed to a wooden post. | Crafting, Survival | material | Practice glade, Tree huts
Prisoner in a cage | A cage of thick logs with an angry red-haired woman inside, holding the bars. | Crafting, Roguery | recruit | Robbers' camp, Loot cave
Snoring lookout | A big bare-chested robber asleep against a crate, a horn in his lap. | Roguery, Intimidation | captive | Lookout oak, Tree huts
Pot of deer stew | A big black pot of stew bubbling over a small fire. | Cooking, Survival | heals the squad | Robbers' camp, Charcoal clearing
Grindstone | A big round grindstone on a wooden frame, with a bucket of water beside it. | Smithing, Melee | next fight easier | Practice glade, Robbers' camp
Loose log pile | A high pile of tree trunks held back by one small wedge. | Athletics, Crafting | danger: everyone is hurt | Charcoal clearing, Cart road
Mushroom log | A rotten log covered in fat purple mushrooms, puffing out spores. | Nature, Alchemy | danger: next fight harder | Hidden spring, Thorn tunnel
Sleeping guard dog | A huge brown dog asleep on its chain. | Animal Handling | danger: one injury | Loot cave, Practice glade
Barricade | A wall of felled trunks and thorn branches across the way. | Melee, Crafting | danger: the quest ends | Thorn tunnel, Toll bridge''',
'The snowed-in inn': '''
Innkeeper's strongbox | A heavy iron strongbox with three padlocks. | Roguery, Smithing | gold | Taproom, Wine cellar
Buried coach | A fine travelling coach sunk in the snow up to its windows, with trunks tied on its roof. | Athletics, Crafting | loot box, goods | Mountain road, Front yard
Lonely donkey | A shaggy donkey still carrying full saddlebags. | Animal Handling, Nature | goods | Stables, Front yard
Stuffed snow bear | A huge stuffed white bear standing on its hind legs, with long claws. | Tailoring, Crafting | material | Taproom, Guest corridor
Doctor's bag | A leather doctor's bag standing open on a stool, full of little bottles. | Doctor, Alchemy | valuable item | Attic, Guest corridor
Woman in a wardrobe | A big wardrobe with a frightened woman peeking out between its doors. | Negotiation, Leadership | recruit | Attic, Guest corridor
Corpse-caller | A pale man in black robes kneeling over a covered body, a small bell in his hand. | Intimidation, Roguery | captive | Bathhouse, Wine cellar
Cold stove | A big iron stove with firewood stacked beside it and no fire. | Survival, Cooking | heals the squad | Kitchen, Taproom
Barrel of torches | A barrel full of unlit torches, with a pot of pitch beside it. | Survival, Alchemy | next fight easier | Stables, Kitchen
Tower of furniture | A tall, leaning tower of beds, tables and chairs. | Athletics, Crafting | danger: everyone is hurt | Taproom, Attic
Rotten feast | A serving table of food covered in green mould and flies. | Cooking, Doctor | danger: next fight harder | Kitchen, Wine cellar
Body under a sheet | A body on a bed under a white sheet, with one grey foot sticking out. | Spirit, Melee | danger: one injury | Attic, Bathhouse
Wall of snow | A high wall of hard snow and broken beams across the way. | Mining, Athletics | danger: the quest ends | Mountain road, Balcony'''}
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
    for k in ROOMS:
        R = rows(ROOMS[k]); Q = rows(CURIOS[k]); free = [r[0] for r in R if 'curio' in r[4]]; held = C(h.strip() for q in Q for h in q[3].split(','))
        print(k, len(R), 'rooms', len(Q), 'curios', 'columns', {len(r) for r in R} | {len(q) for q in Q}); print('  not held', [x for x in KEYS if x not in held], 'unknown', [x for x in held if x not in KEYS])
        at = C(r.strip() for q in Q for r in q[4].split(',')); print('  rooms unknown', [r for r in at if r not in free], 'without a curio', [r for r in free if r not in at], 'skills', len({x.strip() for q in Q for x in q[2].split(',')}))
