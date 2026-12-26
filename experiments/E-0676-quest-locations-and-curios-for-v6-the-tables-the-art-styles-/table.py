#!/usr/bin/env python3
"""E-0676: the table itself (round 2): three enemies' ten places each, the changes to the 230 older places, the curio ideas. All Claude's draft.
check.py-like counts at the bottom: python3 table.py"""
LANDS = ['Wilderness', 'Mountains', 'Caves', 'Waterside', 'Wastes', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum', 'Otherworld']
# land: (name, was, kind, look, landmark, colours)
ENEMIES = {
'Dragon Throne': ('All ten new. Today seven of them are about kilns and forges.', ['crimson banners with gold fringes', 'gilded dragon heads', 'bronze lamps', 'black and gold scale armour on stands'], [
 ('The royal hunting park', 'The cedar charcoal road', 'park', 'A walled forest of red maples with neat gravel paths.', 'a golden pavilion on top of a tall rock', 'red, gold'),
 ('The dragon stairs', 'The hotstone crown', 'mountain road', 'A stone stair of a thousand steps up a snowy mountain.', 'two giant stone dragons, one on each side of the stair', 'white, grey, red'),
 ('The gold vaults', 'The green-copper lung', 'vault', 'Halls cut deep into the rock, lined with locked bronze doors.', 'one round vault door as tall as a house', 'bronze, black'),
 ('The treasure harbour', 'The glass slipway', 'harbour', 'A stone harbour where red-sailed ships unload chests.', 'a crane shaped like a dragon\'s neck', 'blue, red'),
 ('The ruby mine', 'The brazed scute road', 'mine', 'A huge open pit in red sand, with ladders from ledge to ledge.', 'one uncut ruby as big as a house, stuck in the pit wall', 'red, orange'),
 ('The lava palace', 'The shattered kiln city', 'palace', 'A great palace half sunk in black rock that was lava once.', 'a gilded roof tower, leaning far over', 'black, gold'),
 ('The red kilns', "The red potters' row", 'potters\' town', "A potters' town of round red kilns on black rock.", 'one giant round kiln, taller than a church, smoking', 'brick red, black'),
 ('The bronze fortress', 'The brass tooth redoubt', 'fortress', 'A fortress on a cliff, its walls covered in green old bronze.', 'a gate shaped like a dragon\'s open mouth', 'green, brown'),
 ('The fire temple', 'The kiln-host oracle', 'temple', 'A wide round temple with no roof over the middle.', 'a pillar of fire rising out through the roof', 'white, orange'),
 ('The forge of the gods', 'The bellows of noon', 'forge', 'A smithy made for giants, where the hammers are as big as houses.', 'an anvil the size of a hill', 'dark blue, orange')]),
'Zombies': ('All ten new. Today nearly all are about burials.', ['doors nailed shut with planks', 'yellow plague flags', 'shoes and hats lost on the ground', 'black crows'], [
 ('The old sawmill', 'The windfallen funeral road', 'sawmill', 'A sawmill in a dark pine wood, with tree trunks stacked high.', 'a huge mossy water wheel, still turning', 'dark green, brown'),
 ('The snowed-in inn', 'The avalanche burial chairs', 'inn', 'A big wooden mountain inn, buried in snow up to its windows.', 'a red brick chimney as tall as a tower', 'white, warm brown'),
 ("The surgeons' cellars", 'The wax urn galleries', 'laboratory', 'Long brick cellars full of operating tables and big glass jars.', 'a brass machine with glass tubes, as high as the roof', 'brick, green glass'),
 ('The quarantine island', 'The tidewake pontoons', 'island', 'A small island of white huts where the sick were sent.', 'a white lighthouse with a yellow flag', 'white, grey sea'),
 ('The dead farm', 'The sunstamp necropolis', 'farm', 'A big farm on a dry plain, its wheat grey and flat.', 'a tall windmill with torn sails', 'grey, straw'),
 ('The old hospital', 'The bleached infirmary', 'hospital', 'A long white hospital with boarded windows and beds out in the yard.', 'a clock tower with its clock stopped', 'dirty white, blue'),
 ('The boarded-up town', 'The folded shutters', 'town', 'A narrow town where every door and window is nailed shut.', 'a wooden water tower on tall legs', 'grey wood, yellow'),
 ('The barricaded bridge', 'The sealed field citadel', 'bridge', 'A wide stone bridge with gate towers, piled with carts and barrels to keep the dead out.', 'a burnt watchtower in the middle of the bridge', 'grey stone, black'),
 ('The healing baths', 'The chapel of shut mouths', 'bathhouse', 'A white bathhouse with steaming green pools, where the sick came to get well.', 'a giant marble hand that pours the water', 'white marble, green'),
 ('The graveyard hills', 'The salt funeral loop', 'graveyard', 'Round green hills covered in gravestones as far as you can see.', 'a giant stone hand reaching out of the highest hill', 'green, pale grey')]),
'Greenskins': ('Eight names kept, two new. Today all ten have the same tents, skull poles and red banners.', ['torn red banners', 'big round shields of painted hide', 'bones hung on strings', 'cooking pots as big as baths'], [
 ('The war camp in the woods', '', 'war camp', 'A huge camp in a forest that has been cut down to stumps.', 'a wooden catapult, taller than the trees', 'brown, green'),
 ('The pass stockade', '', 'wall', 'A wall of sharpened logs across a high mountain pass.', 'one giant war horn on top of the gate', 'white, wood'),
 ('The warrens', '', 'burrows', 'A hollow hill full of round goblin holes and rope bridges.', 'a whole dead tree used as a ladder up the middle', 'earth brown, torchlight'),
 ('The raider beach', '', 'shipyard', 'A beach where the orcs build their longboats.', 'a half-built warship on a frame of logs', 'pale sand, blue'),
 ('The boar races', 'The horde camp', 'racetrack', 'A dusty round track where orcs race giant boars.', 'a wooden boar as tall as a house', 'yellow dust, red'),
 ('The junk town', '', 'scrap town', 'A town built from doors, carts and pieces of ships.', 'half a ship standing on its end, with people living in it', 'rust, mixed paint'),
 ('The raided village', '', 'village', 'A farm village with half its roofs gone.', 'an old oak hung with stolen beds, pots and chairs', 'green, thatch'),
 ('The captured fort', '', 'castle', 'A neat stone castle, painted all over with red handprints.', 'a crooked wooden tower built on top of the stone one', 'grey, red'),
 ('The looted temple', '', 'temple', 'A white marble temple that the orcs use as a kitchen.', 'a huge statue of a god with a cooking pot on its head', 'white, soot'),
 ('The mushroom forest', 'The mushroom wild', 'mushroom forest', 'A forest of mushrooms as tall as trees.', 'one giant red mushroom with goblin windows in it', 'purple, red')])}
# the changes to the older 230: (today, new, look, why)
CHANGES = [
 ('The thrall mines (Slavers)', 'The salt caves', 'White salt caves where captives cut the salt into blocks.', 'Two places are called The thrall mines'),
 ('The dig of the bound', 'The buried palace', 'A palace in the desert, half dug out of the sand by captives.', 'Riddle; there is another desert dig'),
 ('The taken temple', 'The cage temple', 'A hilltop temple with cages hung between its pillars.', 'Taken by whom? And four others are "the something temple"'),
 ('The emptied village', 'The slave market', 'A town square with a wooden stage and rows of cages.', 'Too close to The empty village'),
 ('The stolen market', 'The night market', 'A secret market in the woods, lit by hundreds of lanterns.', 'You cannot steal a market'),
 ('The blank', 'The vanishing village', 'A village that is only half there: half a house, half a bridge, then nothing.', 'Riddle'),
 ('Footprints in the sand', 'The buried caravan', 'A long line of wagons half covered by a dune.', 'Not a place'),
 ('The Veil', 'The land of the dead', 'Grey meadows where a long line of paper lanterns leads to a giant gate.', 'Riddle; and the ghosts have four manors'),
 ('The deep', 'The sea floor', 'The bottom of the sea, with coral, wrecks and giant shells.', 'Vague'),
 ('The impossible peak', 'The mountain of eyes', 'A twisted mountain with huge eyes in its cliffs.', 'Vague'),
 ('The dreaming god', "The sleeping giant's temple", 'A temple built on the chest of a giant stone man asleep in the clouds.', 'Not a place'),
 ('The petrified realm', 'The stone town', 'A town where everybody has been turned to stone.', 'Hard word'),
 ('The primordial sea', 'The slime sea', 'A sea of bright green slime with small rocky islands.', 'Hard word'),
 ('The hive world', 'The great hive', 'The inside of a beehive as big as a city.', 'Plainer'),
 ('The red depths', 'The lava caves', 'Black caves with rivers of lava and iron bridges.', 'Vague'),
 ('The dug-in ruins', 'The trench town', 'A ruined town with army trenches dug through its streets.', 'Hard to read'),
 ('The fort', 'The army fort', 'A big wooden army fort with straight rows of barracks.', 'The player\'s own home is "the fort"'),
 ('The endless war', 'The endless battlefield', 'A muddy battlefield with no end, full of broken siege machines.', 'Not a place'),
 ('The witch hunt', "The witches' clearing", 'A forest clearing with crooked huts and a ring of tall wooden stakes.', 'Not a place'),
 ('The burned city', 'The burned university', 'A great university where the witch-hunters burned the books.', 'Six burned towns or cities in the list'),
 ('The burned town', 'The tribute town', 'A rich little town that piles up gold in its square for the dragon.', 'The same'),
 ('The hijacked cathedral', 'The red monastery', 'A monastery on a hill, all hung with red cloth.', 'Four cathedrals in the list'),
 ('The spill town', 'The slime town', 'A canal town with green slime running down its streets.', 'Spill of what?'),
 ('The moat and drains', 'The castle moat', 'The slimy green moat and tunnels under a big castle.', 'Two things in one name'),
 ('The mushroom wild', 'The mushroom forest', 'A forest of mushrooms as tall as trees.', 'Nobody says "a wild"'),
 ('The horde camp', 'The boar races', 'A dusty round track where orcs race giant boars.', 'The second war camp in the ten')]
# curio ideas: (gives, idea, {skill: act}, pose, [(place, dressed)])
IDEAS = [
 ('Gold or an item', 'Treasure chest', {'Roguery': 'pick the lock', 'Smithing': 'break the lock'}, 'work', [('The pass stockade', 'frozen in a block of ice'), ('The red kilns', 'baked into a lump of clay'), ('The raider beach', 'half buried in sand')]),
 ('Gold or an item', 'Giant money pot', {'Melee': 'smash it', 'Roguery': 'fish the coins out'}, 'attack', [('The red kilns', 'a clay pig as tall as a man'), ('The mushroom forest', 'a stone toad with coins in its mouth'), ('The gold vaults', 'a glass jar full of gold')]),
 ('A loot box', 'Animal with a box on its back', {'Animal Handling': 'calm it', 'Nature': 'tempt it with food'}, 'work', [('The pass stockade', 'a shaggy goat'), ('The dragon stairs', 'a tired donkey'), ('The mushroom forest', 'a giant snail')]),
 ('A loot box', 'Dead man hugging a box', {'Roguery': 'slide it out of his arms', 'Spirit': 'ask his leave'}, 'work', [('The necropolis', 'a mummy in an open coffin'), ('The snowed-in inn', 'a skeleton in an armchair'), ('The raider beach', 'a skeleton in a rowing boat')]),
 ('A recruit', 'Prisoner in a cage', {'Roguery': 'pick the lock', 'Crafting': 'take the cage apart', 'Melee': 'hack it open'}, 'work', [('The pass stockade', 'a cage of logs'), ('The captured fort', 'a big iron birdcage on a chain'), ('The boar races', 'a barred wagon')]),
 ('A recruit', 'Someone stuck under something', {'Doctor': 'treat the leg', 'Athletics': 'lift it off'}, 'work', [('The old sawmill', 'under a fallen log'), ('The dragon stairs', 'under a tipped sledge'), ("The surgeons' cellars", 'under a fallen shelf')]),
 ('A captive', 'Enemy asleep', {'Roguery': 'tie them up asleep', 'Intimidation': 'make them give up'}, 'serious', [('The necropolis', 'a grave robber on a sack of loot'), ('The pass stockade', 'a wolf-keeper on straw'), ('The gold vaults', 'a guard on a heap of gold')]),
 ('A captive', 'Enemy hiding badly', {'Survival': 'follow the tracks', 'Intimidation': 'shout them out'}, 'serious', [('The red kilns', 'two legs sticking out of an oil jar'), ('The raider beach', 'two feet under a boat'), ('The snowed-in inn', 'a coat caught in a cupboard door')]),
 ('A material', 'Giant bone or horn', {'Crafting': 'saw it off', 'Athletics': 'pull it out'}, 'work', [('The pass stockade', 'a mammoth skull with one tusk'), ('The raider beach', 'the ribs of a whale'), ('The lava palace', "a dragon's skull")]),
 ('A material', 'Rock full of riches', {'Mining': 'break it out', 'Magic': 'crack it'}, 'work', [('The ruby mine', 'a boulder studded with rubies'), ('The warrens', 'a pillar of blue crystal'), ('The gold vaults', 'a thick vein of gold')]),
 ('Goods', 'Stuck wagon', {'Crafting': 'mend the wheel', 'Athletics': 'lift it out'}, 'work', [('The necropolis', 'a black funeral wagon'), ('The raided village', 'a hay cart full of fruit'), ('The dead farm', 'a wagon of flour sacks')]),
 ('Goods', 'Full larder', {'Cooking': 'pick out what is good', 'Survival': 'pack it for the road'}, 'work', [('The pass stockade', 'a rack of smoked meat'), ('The snowed-in inn', 'a wall of cheeses'), ('The raider beach', 'a rack of drying fish')]),
 ('Heals the squad', 'Cold campfire', {'Survival': 'light it', 'Cooking': 'make a hot meal'}, 'everyone rests', [('The necropolis', "the gravediggers' camp"), ('The pass stockade', "the fishers' fire"), ('The red kilns', "the potters' tea stove")]),
 ('Heals the squad', 'Hot bath', {'Nature': 'find the clean water', 'Alchemy': 'add healing salts'}, 'everyone rests', [('The dragon stairs', 'a hot spring in the snow'), ('The healing baths', 'a green marble pool'), ('The raided village', 'a big wooden washtub')]),
 ('Next fight easier', 'Forge with a half-made sword', {'Smithing': "sharpen the squad's blades"}, 'work', [('The necropolis', "the tomb-smiths' forge"), ('The red kilns', 'a red clay forge'), ('The captured fort', "the castle's forge")]),
 ('Next fight easier', 'Big drum, horn or bell', {'Leadership': 'sound the charge', 'Intimidation': 'frighten the enemy', 'Artistry': 'play a war song'}, 'serious', [('The pass stockade', 'a war drum'), ('The fire temple', 'a bronze gong'), ('The barricaded bridge', 'the alarm bell')]),
 ('Fail: everyone is hurt', 'Heap about to fall', {'Mining': 'wedge it safe', 'Athletics': 'push it the other way'}, 'work', [('The pass stockade', 'boulders behind one log'), ('The necropolis', 'a leaning stone pillar'), ('The old sawmill', 'a stack of tree trunks')]),
 ('Fail: everyone is hurt', 'Blades that move', {'Roguery': 'stop the works', 'Smithing': 'jam it with iron'}, 'work', [('The old sawmill', 'a giant saw, still running'), ('The gold vaults', 'axes swinging across the hall'), ('The war camp in the woods', 'a spinning log full of spikes')]),
 ('Fail: weaker next fight', 'Fuming pot', {'Alchemy': 'make it harmless', 'Doctor': 'give out wet face cloths'}, 'work', [('The necropolis', 'a green bronze cauldron'), ('The pass stockade', 'a vat of bad grog'), ("The surgeons' cellars", 'a cracked glass tank')]),
 ('Fail: weaker next fight', 'Cursed face', {'Spirit': 'calm it', 'Magic': 'break the curse'}, 'serious', [('The snowed-in inn', 'a portrait that cries'), ('The looted temple', 'a stone head with red eyes'), ('The lava palace', 'a golden mask that whispers')]),
 ('Fail: the quest ends', 'Blocked road', {'Melee': 'chop through', 'Athletics': 'drag it aside'}, 'attack', [('The necropolis', 'a wall of bones and shields'), ('The red kilns', 'a tipped cart of bricks'), ('The boarded-up town', 'beds and tables nailed together')]),
 ('Fail: the quest ends', 'Broken bridge', {'Crafting': 'mend it', 'Tailoring': 'knot new ropes'}, 'work', [('The warrens', 'a rope bridge with no planks'), ('The captured fort', 'a drawbridge stuck halfway'), ('The dragon stairs', 'a gap in the stone stair')]),
 ('Fail: one merc is injured', 'Angry animal on a chain', {'Animal Handling': 'calm it', 'Intimidation': 'stare it down'}, 'work', [('The pass stockade', 'a huge grey wolf'), ('The boar races', 'a racing boar'), ('The gold vaults', 'a guard lizard')]),
 ('Fail: one merc is injured', 'It only looks dead', {'Ranged': 'shoot it from here', 'Melee': 'hit it before it gets up', 'Spirit': 'put it to rest'}, 'attack', [('The necropolis', 'a skeleton knight on a bench'), ('The red kilns', 'a clay soldier'), ('The old hospital', 'a zombie doctor at his desk')])]
if __name__ == '__main__':
    import collections
    known = {'The necropolis'} | {p[0] for v in ENEMIES.values() for p in v[2]}
    P = [p for v in ENEMIES.values() for p in v[2]]
    for e, v in ENEMIES.items(): assert len(v[2]) == 10 and len({p[2] for p in v[2]}) == 10, e
    assert len({p[4] for p in P}) == 30 and len(known) == 31
    bad = [(i[1], d[0]) for i in IDEAS for d in i[4] if d[0] not in known]; assert not bad, bad
    assert set(collections.Counter(i[0] for i in IDEAS).values()) == {2} and len(IDEAS) == 24
    import json; N = {x['name'] for x in json.load(open('/mnt/work/airaider/1/v5/src/engine/data/locations.json'))['locations']}
    print('was-names not in the data:', [p[1] for p in P if p[1] and p[1] not in N] + [c[0] for c in CHANGES if c[0].split(' (')[0] not in N])
    print('new names already in the list:', [n for n in [p[0] for p in P if p[1]] + [c[1] for c in CHANGES] if n in N])
    print('kinds twice:', [k for k, n in collections.Counter(p[2] for p in P).items() if n > 1]); print('skills', collections.Counter(s for i in IDEAS for s in i[2]))
