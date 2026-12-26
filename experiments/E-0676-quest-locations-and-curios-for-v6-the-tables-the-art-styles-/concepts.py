#!/usr/bin/env python3
"""E-0676 rounds 3 to 6: the tables by docs/design/tables.md, with example rows. All rows Claude's draft. `python3 concepts.py` checks them."""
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
# name | concept | thing, person or animal | ways, each "Skill: what the merc does (Pose)" | what it can hold | the rooms it can stand in.
# v5's rules: one thing standing by itself, no wall, ceiling or ground needed; all 13 prizes and dangers covered; two rooms each. Its size is not written: Haiku scales the drawn curio against a merc (the designer)
KEYS = ['gold', 'loot box', 'recruit', 'captive', 'material', 'goods', 'valuable item', 'heals the squad', 'next fight easier', 'danger: everyone is hurt', 'danger: next fight harder', 'danger: one injury', 'danger: the quest ends']
# the sprites' poses (unit-art.md section 8), and what each may be used on
POSES = {'Attack': ('thing', 'person', 'animal'), 'Work': ('thing', 'person', 'animal'), 'Talk': ('person', 'animal'), 'Angry': ('person', 'animal'), 'Walk': ('person', 'animal'), 'Work, then all Rest': ('thing',), 'Reach': ('thing', 'person', 'animal'), 'Reach, then all Rest': ('thing', 'person', 'animal')}   # Reach: the Talk picture, one hand held out: Doctor and Roguery, whose Work pictures have a dark second person in them
ONLY = {'Negotiation': ('person',), 'Leadership': ('person',), 'Intimidation': ('person', 'animal'), 'Animal Handling': ('animal',)}   # never a merc talking to a box
# a Work picture with a second person drawn in it (Roguery, Doctor) is fine at a curio: "as long as player believes in their head" (the designer). Rogues pick locks
CURIOS = {"The robbers' woods": '''
Toll keeper | A cocky robber woman sitting on a chest of coins, holding out her open hand. | person | Intimidation: scares her off the chest (Angry); Roguery: pretends to be sent by the chief to collect the coins (Talk) | gold | Toll bridge, Cart road
Box in a stump | A locked box wedged deep in a split tree stump. | thing | Roguery: picks the lock (Work); Melee: splits the stump (Attack) | loot box, valuable item | Lookout oak, Hidden spring
Plunder cart | A covered cart full of stolen barrels, with one wheel off. | thing | Crafting: puts the wheel back on (Work) | goods | Cart road, Robbers' camp
Giant antlers | A stag's skull with enormous antlers, fixed to a wooden post. | thing | Crafting: saws the antlers off (Work); Melee: chops them off (Attack) | material | Practice glade, Tree huts
Prisoner in a cage | A locked cage of thick logs with an angry red-haired woman inside, holding the bars. | thing | Roguery: picks the lock (Work); Athletics: heaves the door off its hinges (Work) | recruit | Robbers' camp, Loot cave
Snoring lookout | A big bare-chested robber asleep against a crate, a horn in his lap. | person | Roguery: creeps up and takes his horn and weapon, so he gives up (Walk); Intimidation: wakes him with a roar, and he gives up (Angry) | captive | Lookout oak, Tree huts
Half-cooked stew | A big black pot of deer stew over a small fire, with raw onions and carrots beside it. | thing | Cooking: finishes the stew for everyone (Work, then all Rest) | heals the squad | Robbers' camp, Charcoal clearing
Grindstone | A big round grindstone on a wooden frame, with a bucket of water beside it. | thing | Smithing: sharpens everyone's weapons (Work) | next fight easier | Practice glade, Robbers' camp
Loose log pile | A high pile of tree trunks held back by one small wedge. | thing | Crafting: hammers in more wedges (Work); Athletics: holds the pile while the others pass (Work) | danger: everyone is hurt | Charcoal clearing, Cart road
Mushroom log | A rotten log covered in fat purple mushrooms, puffing out spores. | thing | Nature: cuts the mushrooms off safely (Work) | danger: next fight harder | Hidden spring, Thorn tunnel
Growling guard dog | A huge brown dog on a chain, growling with bared teeth. | animal | Animal Handling: calms it with soft words (Talk); Intimidation: stares it down until it backs off (Angry) | danger: one injury | Loot cave, Practice glade
Barricade | A wall of felled trunks and thorn branches across the way. | thing | Melee: chops a way through (Attack); Athletics: drags the trunks aside (Work) | danger: the quest ends | Thorn tunnel, Toll bridge''',
'The snowed-in inn': '''
Innkeeper's strongbox | An old oak strongbox with iron bands and three big padlocks. | thing | Roguery: picks the padlocks (Work); Smithing: hammers the padlocks off (Work) | gold | Taproom, Wine cellar
Buried coach | A fine travelling coach sunk in the snow up to its windows, with trunks tied on its roof. | thing | Athletics: hauls the trunks down (Work); Mining: digs the coach door free (Work) | loot box, goods | Mountain road, Front yard
Frightened donkey | A shaggy donkey with full saddlebags, its ears flat and its eyes wide. | animal | Animal Handling: calms it with soft words (Talk) | goods | Stables, Front yard
Stuffed snow bear | A huge stuffed white bear standing on its hind legs, with long claws. | thing | Tailoring: cuts off the thick fur (Work); Melee: chops off the claws (Attack) | material | Taproom, Guest corridor
Doctor's bag | A leather doctor's bag standing open on a stool, with little bottles and a worn notebook inside. | thing | Alchemy: tests which bottle is still good (Work); Lore: reads the notebook to find the right bottle (Work) | valuable item | Attic, Guest corridor
Woman in a wardrobe | A big wardrobe with a frightened woman peeking out between its doors. | person | Negotiation: promises to bring her home safely (Talk); Leadership: gives her the courage to come out and fight (Talk) | recruit | Attic, Guest corridor
Corpse-caller | A pale man in black robes kneeling over a covered body, a small bell in his hand. | person | Intimidation: orders him to drop the bell (Angry); Spirit: breaks his spell with holy light (Attack) | captive | Bathhouse, Wine cellar
Cold stove | A big iron stove with no fire, and dry firewood stacked beside it. | thing | Survival: lights the stove for everyone (Work, then all Rest) | heals the squad | Kitchen, Taproom
Barrel of torches | A barrel full of unlit torches, with an open pot of pitch beside it. | thing | Alchemy: mixes pitch that burns the dead (Work) | next fight easier | Stables, Kitchen
Tower of furniture | A tall, leaning tower of beds, tables and chairs. | thing | Crafting: nails it together so that it holds (Work); Magic: blasts it down from far away (Attack) | danger: everyone is hurt | Taproom, Attic
Rotten feast | A serving table of food covered in green mould and black slime. | thing | Magic: burns it from far away (Attack); Cooking: scrubs the rot away with vinegar (Work) | danger: next fight harder | Kitchen, Wine cellar
Body under a sheet | A body on a bed under a white sheet, with one grey foot sticking out. | person | Spirit: puts it to rest (Attack); Ranged: shoots it before it can get up (Attack) | danger: one injury | Attic, Guest corridor
Wall of snow | A high wall of hard snow and broken beams across the way. | thing | Mining: digs a tunnel (Work); Magic: melts a way through (Attack) | danger: the quest ends | Mountain road, Balcony'''}
def ways(c):
    import re
    return [re.fullmatch(r'([A-Z][A-Za-z ]+): (.+) \(([^()]+)\)', w.strip()).groups() for w in c[3].split(';')]
# Round 10, the pilot: 3 rooms and 3 curios of a locked location. A curio's last column is how it looks once opened: ONE picture, so every way must end in it, same size and place
PILOT = 'The spider caves'
PILOT_ROOMS = '''
Webbed entrance | A wide cave mouth half closed by a curtain of old grey webs, with daylight coming in behind it. | Bare flat rock | half covered | fight or curio
Cocoon hall | A high cave with white cocoons of every size hanging from its roof, some as big as horses. | Smooth stone | indoors | fight or curio
Egg chamber | A round cave with pale, glowing egg sacs packed into every hollow of its walls. | Stone under thin webs | indoors | fight or curio'''
PILOT_CURIOS = '''
Man in a cocoon | A worried man sitting on the ground, wrapped in white spider silk from his feet up to his chest. | person | Tailoring: snips the silk open with scissors (Work); Survival: cuts him loose with a hunting knife (Work) | recruit | Webbed entrance, Cocoon hall | He sits there free and smiling, with torn silk all around him.
Webbed treasure chest | An old iron-bound treasure chest wrapped in thick white webs. | thing | Roguery: picks the lock (Work); Melee: chops off the webs and the lock (Attack) | gold, valuable item | Cocoon hall, Egg chamber | The lid is open, the webs hang in rags and the chest is empty.
Wall of web | A thick white spider web stretched between two tall rocks, blocking the way. | thing | Magic: burns the web with a fire spell (Attack); Melee: hacks a way through (Attack); Survival: burns it away with a torch (Work) | danger: the quest ends | Webbed entrance, Egg chamber | The two rocks stand alone, with a few rags of web hanging from them.'''
# Round 11, the second pilot: curios about talking (the designer: "this time that has curios about talking etc. probalby like village")
PILOT2 = 'The festival village'
PILOT2_ROOMS = '''
Maypole green | A round village green with a tall maypole wrapped in flowers and long coloured ribbons, and thatched cottages behind it. | Short grass | outdoors | fight or curio
Street of gifts | A village street where every doorstep is covered with gifts for the spirits, such as bowls of fruit, bread, candles and flowers. | Cobblestones | outdoors | fight or curio
Feast barn | A big timber barn made ready for the feast, with long tables, hay bales and strings of lanterns under the roof. | Swept floorboards | indoors | fight or curio'''
PILOT2_CURIOS = '''
Village wrestler | A big bare-chested man with a crown of flowers and his arms folded, waiting for somebody worth fighting. | person | Negotiation: offers him good pay to come along (Talk); Leadership: tells him about the company's battles until he wants to join (Talk) | recruit | Maypole green, Feast barn | He stands there grinning, with a packed travel bag over his shoulder.
Chanting shaman | A woman in a cloak of moss and a headdress of antlers, shaking a rattle to call the spirits against the squad. | person | Intimidation: roars at her to stop (Angry); Negotiation: promises that the squad will leave the holy things alone (Talk) | danger: next fight harder | Street of gifts, Maypole green | She stands quietly, the rattle lowered and one hand on her heart.
Spirit stag | A great stag made of moss, leaves and light, with its head down and its antlers pointed at the squad. | animal | Animal Handling: calms it with soft words (Talk); Nature: offers it a branch of fresh leaves (Work) | danger: one injury | Street of gifts, Feast barn | It stands calm with its head high, and white flowers have opened along its antlers.'''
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
        R = rows(ROOMS[k]); Q = rows(CURIOS[k]); free = [r[0] for r in R if 'curio' in r[4]]; held = C(h.strip() for q in Q for h in q[4].split(','))
        print(k, len(R), 'rooms', len(Q), 'curios', 'columns', {len(r) for r in R}, {len(q) for q in Q}); print('  not held', [x for x in KEYS if x not in held], 'unknown', [x for x in held if x not in KEYS])
        at = C(r.strip() for q in Q for r in q[5].split(',')); print('  rooms unknown', [r for r in at if r not in free], 'without a curio', [r for r in free if r not in at])
        W = [(q, w) for q in Q for w in ways(q)]; print('  skills', dict(C(w[0] for _, w in W))); print('  poses', dict(C(w[2] for _, w in W)))
        print('  WRONG:', [(q[0], w[0], w[2]) for q, w in W if q[2] not in POSES[w[2]] or q[2] not in ONLY.get(w[0], (q[2],))])
    for R, Q in ((rows(PILOT_ROOMS), rows(PILOT_CURIOS)), (rows(PILOT2_ROOMS), rows(PILOT2_CURIOS))): names = {r[0] for r in R}; print('pilot', len(R), len(Q), {len(r) for r in R}, {len(q) for q in Q}, 'WRONG', [(q[0], w) for q in Q for w in ways(q) if q[2] not in POSES[w[2]] or q[2] not in ONLY.get(w[0], (q[2],))] + [q[0] for q in Q if not {x.strip() for x in q[5].split(',')} <= names or len(q[5].split(',')) < 2 or any(h.strip() not in KEYS for h in q[4].split(','))])
