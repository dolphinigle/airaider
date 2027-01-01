"""What each sound is made from (see cut.py): R[pool/name] = say, files, how, most.  Files are pieces of file names, best first; (piece, start, length) sets a cut by hand."""
R = {}
def add(pool, name, say, files, most=1.0, how='one', **k): R[f'{pool}/{name}'] = dict(say=say, files=files, most=most, how=how, **k)
S = lambda n, say, f, most=.7, **k: add('start', n, say, f, most, whoosh=True, **k)
B = lambda n, say, f, most=.6, **k: add('blow', n, say, f, most, **k)
M = lambda n, say, f, most=.8, **k: add('struck', n, say, f, most, **k)
A = lambda n, say, f, most=.8, **k: add('along', n, say, f, most, **{'least': .25, **k})
W = lambda n, say, f, most=1.0, **k: add('effect', n, say, f, most, **k)
G = lambda n, say, f, most=24, **k: add('ambience', n, say, f, most, how='loop', **k)
N = lambda n, say, f, most=3.5, **k: add('ambience', n, say, f, most, **k)
# ---- the first twenty
S('heavy swing', 'a heavy weapon swung through the air, deep whoosh', ['v6-swing-axe-1', 'v6-swing-blunt-1', 'SWSH_Swing 3 Large', 'broom long stick slow', 'Woodstick Swish'], .8)
S('light swing', 'a quick light whoosh of a thin blade', ['v6-swing-knife-1', 'v6-swing-blade-1', 'whoosh_weapon_knife_swing', 'NormalSwings'], .5)
S('thrust', 'a quick thin whoosh of a sword', ['whoosh_weapon_knife_swing', 'Melee_Sword_Swing', 'NormalSwings', 'Sword Swing'], .35, band=(200, None))
S('rush', 'a big fast whoosh of a body rushing past', ['Whoosh_Cloth_Leather_Fight', 'Power Whoosh Large', 'v6-swing-slam-1'], .9, least=.3)
B('smash', 'a hard heavy blunt impact', ['v6-land-blunt-1', 'v6-land-slam-1', 'impactPunch_heavy', 'Deep Punch'], .6)
# Made anew on 1 January 2027: the designer heard it with a fencer, "bad and have to be replaced" (D-1103 point 4289); one of the old takes was all hiss.
B('stab', 'a sword stabs into a body', ['Melee_Sword_Attack', 'large metal blade wet stab slash and remove from flesh - hard', 'Sword Slash Impact V2'], .4, band=(90, 7500))
B('cut', 'a sword slashes and cuts flesh', ['v6-land-blade-1', 'Melee_Deep_Wound', 'knifeSlice'], .5)
B('punch', 'a fist punches a body', ['v6-land-fists-1', 'punch_general_body_impact', 'impactPunch_medium'], .4)
M('metal', 'a hard hit on solid metal, a clang', ['Metal_Plate_Hit', 'metal_hit_004', 'v6-body-metal-1', 'impactMetal_heavy', 'Weapon_Impact_Parry', 'SWORD Hit Metal', 'Hit_Impact_Metal'], .8)
M('wood', 'a hard hit on a piece of wood', ['impactWood_heavy', 'STICK HIT-13', 'Spear And Stick Impact', 'WOODImpt_Impact Wood'], .5)
A('loose metal', 'chains and buckles jingle', ['Jingle_Chain', 'soldier_gear_equipment_metal', 'Chains_Metal_Movement', 'METAL CHAIN Old Barn'], .8, least=.3)
W('cloth rustling', 'cloth rustles', ['shake_clothing', 'ClothMovement24', 'CLOTHING_MATERIAL_MOVEMENT', 'cloth1.ogg', 'cloth4.ogg'], .9)
W('hammer on metal', 'a hammer strikes an anvil', ['bsb/3589', 'Anvil hits', 'v6-work-hammer', 'Sledgehammer_Hit'], 1.1)
W('chisel or pick on stone', 'a chisel or pickaxe strikes stone', ['v6-work-pick', 'BIG CHISEL HIT', 'impactMining_00', 'stone_impact_hammer'], .8)
W('pouring water', 'water is poured into a bowl', ['Water_Pouring_02', 'Filling a Glass with Water', 'v6-act-pour'], 4, how='loop')
W('lock clicks', 'a door lock clicks', ['Door Lock.wav', 'door_lock_007', 'Lock03_outdoor'], .6)
G('leaves rustling', 'leaves rustling in the wind', ['f_bora_leaves', 'leaves_pile'])
G('hearth or campfire', 'a wood fire crackling', ['Fire Crackling In A Woodstove', 'x_fire_loop', 'Fire Crackling Crunchy', 'sm-fire-firewood'])
G('waterfall', 'a waterfall', ['r_waterfall_rainforest', '1ft_waterfall_base'])
N('crows', 'crows caw', ['bird_crow_call_caw'], 3)
# ---- the other attack layers
S('whirl', 'something swung round and round on a rope, whooshing circles', ['HKAP2 Spin', 'Whoosh_Source_Rope', 'Swoosh_Rope_Whip', 'v6-swing-whip-1'], .9)
S('bow', 'a bow string releases an arrow', ['v6-swing-bow-1', 'shot-bow-1', 'Bow and Arrow shoot', 'WHOOSH_Arrow'], .6)
S('crossbow', 'a crossbow fires with a wooden snap', ['v6-swing-crossbow-1', 'crossbow'], .6)
S('gun', 'an old musket gunshot', ['v6-swing-gun-1', 'shot-gun-1', 'steampunk_weapon_gun_shot'], 1.0)
S('machine', 'gears and a mechanism start up', ['v6-swing-machine-1', 'Crank,Gears', 'large gear'], .9)
S('blowpipe', 'a short puff of air through a tube', ['AIRMisc_', 'QuickAirRelease'], .4)
S('throw', 'something thrown, a short soft whoosh', ['v6-swing-throw-1', 'throw-1', 'Whoosh_Cloth_Leather_Fight', 'NormalSwings'], .5)
S('spray', 'liquid or steam sprays out of a nozzle', ['Steam Blast', 'spray', 'Firestorm Flamer'], .9)
S('stamp', 'a heavy foot stamps on the ground', ['stomp', 'v6-land-slam-1', 'impactSoft_heavy', 'Hard_Impact'], .5)
S('flap', 'big wings flap', ['wing', 'flap', 'Cloth_Leather_Fight'], .8)
S('shout', 'a horn or a loud voice rings out', ['v6-swing-song-1'], .9)
S('gather', 'magic energy gathers and is cast', ['cast-physical', 'MAGAngl', 'CastShort'], 1.0)
S('breath', 'a dragon breathes out, a roaring breath', ['Dragon Long Huff', 'v6-voice-beast-cry', 'Dragon_Roar'], 1.2)
S('strings', 'a harp chord is plucked', ['KSHarp_A4', 'Harp_Glissando', 'v6-work-strings'], 1.2)
S('horn', 'a war horn is blown', ['v6-work-horn', 'MOHorn_sus'], 1.2)
S('drum', 'a big drum is struck', ['v6-work-drum', 'Hit Big Drum', 'Timpani1_Hit'], .9)
S('bell', 'a bell is struck', ['v6-work-bell', 'impactBell_heavy', 'BELLHand'], 1.2)
B('chop', 'an axe chops into something, heavy', ['v6-land-axe-1', 'SD GORE Chop', 'v6-act-chop'], .5)
B('slap', 'a sharp slap', ['Leather Hit Smack', 'slap', 'v6-land-net-1', 'dropLeather'], .35)
B('thump', 'a heavy soft body falls against something, a dull thud', ['impactSoft_heavy', 'bodyfall_Dirt', 'v6-work-thump'], .5)
B('lash', 'a whip cracks', ['v6-land-whip-1', 'WHIP Snap Crack', 'whip'], .5)
B('claw', 'claws rake and tear', ['v6-land-claws-1', 'Attack_Gore_Flesh_Rip', 'Fast Rip'], .5)
B('bite', 'jaws bite and crunch', ['v6-land-bite-1', 'bite', 'crunch'], .5)
add('blow', 'wrap', 'a rope whips round and pulls tight with a creak', [], mix=[[dict(k='ROPE WHOOSH Fast', a=.12, d=.27, v=.8), dict(k='v6-land-net-1', a=0, d=.4, v=.8, at=.1), dict(k='Creak_Basket', a=1.07, d=.45, v=.7, at=.22)], [dict(k='ROPE WHOOSH Fast', a=4.63, d=.24, v=.8), dict(k='v6-land-net-1', a=0, d=.4, v=.8, at=.1, rate=.9), dict(k='Leather Jacket Creaks', a=19.09, d=.4, v=.7, at=.2)]])
B('splash', 'a splash of liquid hits', ['v6-land-flask-1', 'mud_splat_heavy', 'Water_Splashes', 'water_splash'], .8)
B('burst', 'a small explosion', ['bomb-1', 'explosion_large_no_tail', 'Explosion 8', 'bottle_smash'], 1.2)
B('sear', 'a hissing burning sizzle', ['CHEMICAL ACID Sizzle', 'Sizzle_Frying', 'burn_ice'], 1.1)
B('wave', 'a big wave of force rolls over, deep rushing', ['Blast,Watery', 'v6-land-spell-physical-1', 'Swooshes - Burst'], 1.3)
B('erupt', 'rocks burst out of the ground', ['Designed_7 Rocks', 'Collapsed Stone', 'rock impact'], 1.2)
B('swarm', 'many small sharp things hit one after the other', ['SHARDS', 'debris_ice', 'GlassDebris', 'stones small multiple'], .8)
B('ring', 'a ringing tone hits, resonant', ['Hit,Chime,Resonant', 'Bell_10_b', 'METAL SWING HIT'], 1.2)
B('touch', 'a soft magical shimmer', ['debuff-mark', 'Light Saturation Crash', 'Shiver'], 1.1)
B('insects', 'a swarm of insects buzzing', ['Insect, Fly', 'Hornet Swarm', 'buzz'], 1.2)
for m, say, hit, along in (
 ('hollow metal', 'a hollow metal pot is struck, it rings', ['metalPot1', 'metalPot', 'Metal Pot', 'steel_barrel', 'impactPlate_medium'], ['metalPot', 'metal rattle', 'Various_Metal_Handling']),
 ('loose metal', 'chains are hit and jingle', ['Metal_Chain_Hit', 'Hit on Chainmail', 'Chains_Metal_Dropping', 'Chain Metal Drop'], None),
 ('coins', 'coins jingle', ['coins sack throwing', 'Coins_Bottlecaps_Drop', 'coins-few-1', 'Gold Coins on Coins'], ['Coins_Hand_Jingle', 'handling_coins', 'handleCoins']),
 ('stone', 'stone knocks hard on stone', ['v6-body-stone-1', 'Rock Impact on Stones', 'Rock Dropping', 'Marble_Impacts'], ['Pebbles Dust Tumbling', 'Stone Sand Trickle', 'rocks stream down']),
 ('clay', 'a clay pot is hit and cracks', ['ceramics tile', 'brick_impact', 'ceramic'], ['ceramic', 'Plates Stack', 'work-dishes']),
 ('glass', 'glass is hit and breaks', ['bottle_smash', 'GLASBrk', 'impactGlass_medium'], ['GlassDebris', 'SHARDS', 'impactGlass_light']),
 ('ice', 'ice is hit and cracks', ['Ice_impact_lite', 'Ice_smash_light', 'Ice_chunk_heavy', 'axe_ice'], ['debris_ice', 'ICE Thin Smashed', 'thin ice cracks']),
 ('bone', 'bones crack', ['v6-body-bone-1', 'Bone Cracking', 'GOREBone'], ['Wood Rattle', 'bones']),
 ('shell', 'a hard shell is hit, a dry crack', ['v6-body-shell-1', 'crab', 'Slice_Crunchy', 'nut'], ['crab', 'insect', 'Wood Rattle 27']),
 ('cloth', 'something hits heavy cloth, a soft flap', ['cloth4.ogg', 'cloth1.ogg', 'FOLYClth_SinglePats', 'v6-step-cloth'], ['shake_clothing', 'ClothMovement24', 'CLOTHING_MATERIAL_MOVEMENT']),
 ('leather', 'leather is struck', ['Leather Hit Smack', 'dropLeather', 'handleSmallLeather'], ['LeatherArmor_Rustle', 'Leather_Creak', 'handleSmallLeather']),
 ('rope', 'a thick rope hits', ['ROPE WHOOSH', 'Whoosh_Source_Rope', 'dropLeather'], ['Leather_Creak', 'Creak_Basket']),
 ('paper', 'a heavy book hits', ['bookClose', 'bookPlace', 'book'], ['Paper Sheet Crumple', 'Page Turn', 'Flicking Through Pages']),
 ('leaves', 'dry leaves and twigs are hit', ['v6-body-plant-1', 'leaves_pile', 'branch_leaf_foliage', 'branch'], ['branch_leaf_foliage', 'leaves_pile', 'Bamboo Leaf']),
 ('flesh', 'a dull hit on a body', ['v6-body-flesh-1', 'body_impact', 'Hand-to-Hand Combat', 'impactPunch_medium'], ['Hand_Body_Foley', 'flesh']),
 ('food', 'a soft fruit is squashed', ['Watermelon', 'Juicy Burst', 'Splatter_Splat'], ['Watermelon', 'Juicy', 'Squeeze']),
 ('earth', 'dirt and gravel scatter', ['sandy_dirt', 'Rock_Impact_Snowy', 'gravel'], ['Stone Sand Trickle', 'sand falling', 'gravel']),
 ('liquid', 'water splashes', ['water_splash', 'Water_Splashes', 'v6-land-flask-1'], ['canteen', 'slosh', 'Water_Splashes']),
 ('slime', 'wet slime squelches', ['v6-body-slime-1', 'mud_splat_heavy', 'Splatter_Splat', 'Gore Splatter'], ['texture_mud', 'Gore,Slime', 'Squeeze']),
 ('fire', 'a burst of flame', ['torch_whoosh', 'texture_fire_whoosh', 'FIREWhsh'], ['torch_whoosh', 'Fire Crackling', 'fire-firewood']),
 ('spirit', 'a ghostly airy whoosh', ['v6-body-spirit-1', 'Ghost_Whoosh', 'Witchery Shiver'], ['Ghost_Whoosh', 'Whisper', 'GHOST'])):
    M(m, say, hit); along and A(m, say.replace(' is hit', '').replace(' are hit', ''), along)
A('metal', 'metal parts clink', ['Various_Metal_Handling', 'Sword_Hit', 'METLMvmt', 'impactMetal_light'])
A('wood', 'loose wood rattles', ['Wood Rattle', 'STICK-07', 'Dropping_WoodPile'])
# ---- what no single recording is: other files that do, pieces laid together, layers, or made with code
import synth as Y
X = lambda n, say, mix, **k: add('effect', n, say, [], mix=mix, **k)                                             # an effect put together: takes, each a list of pieces
XL = lambda n, say, loop, layers, **k: add('effect', n, say, [], how='loop', loop=loop, layers=layers, **k)
GL = lambda n, say, loop, layers, **k: add('ambience', n, say, [], how='loop', loop=loop, layers=layers, **k)
NX = lambda n, say, mix, **k: add('ambience', n, say, [], mix=mix, **k)
P = lambda k, a=0, d=.5, v=1.0, at=0.0, **o: dict(k=k, a=a, d=d, v=v, at=at, **o)
# cutting, digging, tools
W('scissors through cloth', 'scissors cut through cloth', ['Snips 4', 'Shears Slide'], .7)
W('shears through leaves', 'garden shears snip through leaves', ['Shears Slide', 'Snips 4'], .7)
W('snipping wire', 'wire cutters snip a wire', ['Snips 4', 'Shears Slide', 'small mechanism click'], .4)
W('spade into gravel', 'a shovel digs into gravel', ['Hit Rock into Gravel', 'AnimalDiggingDirt', 'Bucket Pour Earth', 'sandy_dirt_dig_shovel'], 1.0)
W('digging in snow', 'digging in crunchy snow', ['Snow Impact Stomp', 'snow_footsteps_walk_deep', 'Snowball Impact', 'snowball_impact'], .9)
W('whittling wood', 'a knife whittles and shaves wood', ['Scratching knife on wooden table', 'WOODFric_Scrapes'], .7)
W('sawing metal', 'a hacksaw cuts metal', ['Metal Scrape_Medium', 'Metal Shelf Scrape', 'BB_Scrape', 'metal_grinding'], .8)
W('chalk on slate', 'chalk scratches on a blackboard', ['CoinTapScratch', 'Scratching knife on metallic', 'PEN CROSS OUT'], .6)
W('hand drill boring', 'a hand drill turns and bores into wood', ['Crank,Woody', 'Ratchet Clicking', 'Coffee, Grinder', 'WOODFric_Scrapes'], .9)
W('knife sawing through rope', 'a knife saws back and forth through a rope', ['WOODFric_Scrapes', 'Scrape Cloth', 'FabricMask', 'ScratchCard'], .8)
X('blade stabs into straw', 'a blade stabs into dry straw', [[P('Stab_Punch_Hit_136', .04, .25), P('v6-body-plant-1', 0, .4, .8, .01)], [P('v6-land-spear-1', 0, .2), P('leaves_pile_pick_up_04', .1, .5, .7, .01)]])
X('blade slices through stalks', 'a sickle slices through dry stalks', [[P('v6-swing-knife-1', 0, .2, .5), P('Dry Bamboo Leaf', .1, .5, .9, .06), P('knifeSlice2', .15, .3, .6, .06)], [P('v6-swing-blade-1', 0, .3, .5), P('v6-body-plant-1', 0, .4, .9, .1), P('knifeSlice', .12, .3, .6, .1)]])
W('pestle pounding in a mortar', 'a stone pestle pounds and grinds in a mortar', ['stone_impact_hammer', 'Single Rock Impact on Stones', 'MUG'], .5)
W('stirring something dry', 'stirring dry grains in a bowl', ['BuckwheatHulls', 'Sand Trickle', 'Elemental Powder'], .9)
W('sieve shaken', 'grain shaken in a sieve', ['BuckwheatHulls', 'Elemental Powder', 'Sand Trickle'], .8)
W('pouring something thick', 'thick liquid pours and gurgles slowly', ['texture_mud', 'Jelly,Movement', 'LIQUID BUBBLE Sequence', 'Gore,Slime'], 5, how='loop')
W('liquid squirting', 'liquid squirts out', ['Squirt,Watery', 'Spray Bottle', 'Blood spurt', 'Splatter_Splat'], .6)
W('metal snaps', 'a piece of metal snaps', ['Spring Wire Impact', 'Metal Hit Crash', 'Metal Old File', 'metal_hit_004', 'Machete Hit'], .6)
W('flint or match struck', 'a match is struck and lights', ['Lighter_Blue', 'burn_ice'], .9)
W('sharpening a blade', 'a sword blade is sharpened, metal scrape', ['Sword Ring Scrape', 'Sword Scrapes Multiple', 'handgrinder', 'Knife_Sword_Shing'], .9)
# cloth, thread, rope
W('thread pulled through cloth', 'thread is pulled through cloth, a soft zip', ['Scrape Cloth', 'FabricMask', 'ClothMovement', 'Canvas bag'], .5)
W('polishing with a cloth', 'rubbing with a cloth', ['Scrape Cloth', 'FabricMask', 'SurfaceWipe', 'Skin_Fingers'], .7)
W('cloth tied or wrapped', 'cloth is pulled tight and tied', ['Canvas bag', 'FabricMask', 'Velcro Straps', 'Scrape Cloth', 'ClothMovement'], .9, least=.25)
W('cloth snaps in the air', 'a cloth snaps in the air', ['tshirt fast and short', 'CLOTHFlp', 'bsb/1791', 'bsb/1787', 'GS sail impact'], .6)
W('rope pulled tight', 'a rope stretches and creaks tight', ['Leather_Creak', 'Leather Jacket Creaks', 'Creak_Basket', 'Quirboilly'], .8, least=.2)
W('rope creaks under weight', 'a rope creaks under weight', ['Creak_Basket', 'Leather_Creak', 'Leather Jacket Creaks', 'thin ice creaks'], 1.3, least=.3)
XL('thread winding on a spool', 'thread winds on a turning wooden spool', 6, [('now', ['Crank,Woody'], 3, .5, dict(most=.4, hi=3000)), ('bed', 'Moving Loops, Wind Breaker', .4), ('now', ['impactWood_light'], 6, .25)])
XL('rope running through a pulley', 'a rope runs through a squeaking pulley', 6, [('bed', 'rope moving through metal', 1), ('now', ['Creaking, Tonal', 'Metal_Creak', 'Metal Door Squeak'], .5, .4, dict(most=.6))])
W('swing or rocking chair creaking', 'a rocking chair creaks', ['Hardwood Floor Creaks', 'Old wood floor_creak', 'Sitting Down, Creaky'], 1.2, least=.3)
# bodies, animals
W('clapping hands', 'a single hand clap', ['Face Slap Hard', 'slap', 'v6-land-net-1'], .3)
W('patting something soft', 'a hand pats something soft', ['Fingers_Pat_Soft', 'FOLYClth_SinglePats', 'WashingBasket'], .5)
W('animal is stroked', 'a hand strokes fur', ['Hair Scratch', 'Beard_Hand', 'Hair Brush', 'Hand Skin_Fingers'], .9)
W('fan or wings flapping', 'big wings flap', ['Wing,Flapp', 'tshirt fast and short', 'bsb/1791', 'Fluttering Darkness'], .6)
XL('many small feet scurrying', 'many small claws scurry over the floor', 5, [('now', ['Tallons', 'beetle', 'Dice_on_wooden_board', 'impactGeneric_light'], 14, .7, dict(most=.12, rate=(1.3, 2), lo=700, each=8))])
W('armour plates clink', 'metal armour plates clink', ['soldier_gear_equipment_metal', 'v6-body-armour-1', 'Various_Metal_Handling', 'Jiggling Belt Buckle', 'Chainmail Impact'], .8)
W('dry crust cracks', 'a dry crust cracks and crumbles', ['Slice_Crunchy', 'Crunch Rip', 'Bell,Pepper', 'Dinosaur Egg', 'thin ice cracks'], 1.0)
W('tambourine', 'a tambourine is shaken', ['Sleighbells_Hit', 'Jingle_Chain'], .6)
# colour, music
W('wet paintbrush strokes', 'a wet brush strokes over a wall', ['Sponge', 'SurfaceWipe', 'FabricMask', 'Scrape Cloth'], .7)
XL('plucked strings', 'a lute is plucked, a slow melody', 8, [('notes', 'pluck', [(0, 'D3', 1.5), (.0, 'A3', 1.5), (1, 'F3', 1), (1.5, 'A3', 1), (2, 'D4', 1.5), (3, 'C4', 1), (3.5, 'A3', 1), (4, 'G3', 1.4), (5, 'F3', 1), (5.5, 'G3', 1), (6, 'A3', 2), (6, 'D3', 2)], 1)])
XL('flute', 'a flute plays a slow melody', 10, [('notes', 'flute', [(0, 'D4', 1.4), (1.4, 'F4', .7), (2.1, 'G4', .7), (2.8, 'A4', 2.1), (5, 'C5', .7), (5.7, 'A4', .7), (6.4, 'G4', 1.2), (7.6, 'F4', .7), (8.3, 'D4', 1.6)], 1)])
XL('fiddle', 'a fiddle plays a lively tune', 8, [('notes', 'fiddle', [(0, 'D4', .5), (.5, 'E4', .25), (.75, 'F#4', .25), (1, 'G4', .5), (1.5, 'A4', .5), (2, 'B4', .5), (2.5, 'A4', .25), (2.75, 'G4', .25), (3, 'A4', 1), (4, 'D5', .5), (4.5, 'B4', .5), (5, 'A4', .5), (5.5, 'F#4', .5), (6, 'G4', .25), (6.25, 'F#4', .25), (6.5, 'E4', .5), (7, 'D4', 1)], 1)])
OR = [(0, 'D3', 2.6), (0, 'A3', 2.6), (0, 'D4', 2.6), (0, 'F4', 2.6), (2.5, 'C3', 2.6), (2.5, 'G3', 2.6), (2.5, 'E4', 2.6), (5, 'A#2', 2.6), (5, 'F3', 2.6), (5, 'D4', 2.6), (7.5, 'A2', 2.5), (7.5, 'E3', 2.5), (7.5, 'C#4', 2.5)]
XL('pipe organ or bagpipes', 'a pipe organ plays chords', 10, [('notes', 'organ', OR, 1)], far=.35)
XL('spell humming', 'a magic spell hums, a low glowing drone', 10, [('syn', Y.hum, 1), ('syn', Y.shimmer, .3)])
XL('machine winds down', 'a machine slows down and stops', 4, [('syn', Y.down, 1)]) if False else X('machine winds down', 'a machine slows down and stops', [[P(Y.down, 0, 2.2, .8, tail=.3), P('Crank,Gears,Squeak', .1, 1.2, .5, 0, tail=.7)]])
# ---- ambience
GL('draught in a tunnel', 'wind draught moans in a tunnel', 24, [('syn', Y.draught, 1), ('syn', Y.hall, .4)])
GL('gas hissing', 'gas leaks with a hiss', 12, [('syn', Y.hiss, 1)])
GL('deep rumble', 'a deep earth rumble', 16, [('syn', Y.rumble, 1), ('now', ['LFO Thunder'], .08, .4, dict(most=3, hi=400, far=.7))]); R['ambience/deep rumble']['how'] = 'loop'
GL('torch', 'a torch flame flickers and flutters', 12, [('bed', ['x_fire_loop', 'Fire Crackling Crunchy'], .8, dict(hi=2600)), ('now', ['torch_whoosh', 'texture_fire_whoosh'], .5, .35, dict(most=.8, hi=1500))])
GL('furnace or great fire', 'a great furnace fire roars', 20, [('bed', ['Designed Fire Winds', 'Fire Winds Binaural', 'x_fire_loop'], 1, dict(hi=1800, rate=.8)), ('syn', Y.rumble, .6), ('bed', ['fire-firewood', 'FireCrackling'], .4)])
GL('embers ticking', 'embers tick and crackle softly', 16, [('syn', Y.ticks, .5), ('now', ['fire-firewood', 'FireCracklingInAWood', 'witch'], 1.6, .8, dict(most=.25, lo=600))])
GL('fuse', 'a fuse burns and sizzles', 6, [('syn', Y.hiss, .5), ('bed', ['Sizzle_Frying', 'burn_ice'], .8, dict(lo=2500))])
GL('pot boiling', 'a pot of water boils and bubbles', 14, [('bed', ['LIQUID BUBBLE Continuous', 'v6-room-bubbles-1'], 1), ('now', ['water_bubble_19', 'crispy bubble', 'Water Bubbles Big'], 3, .5, dict(most=.4)), ('now', ['metalPot3', 'METLImpt_Metal Old File'], .4, .12, dict(most=.15))])
GL('slime dripping', 'thick slime drips and plops', 16, [('now', ['BloodDrips', 'Blood-Squeeze', 'mud_splat', 'Scatter Plops', 'Juicy'], .9, 1, dict(most=.4, rate=(.65, .95)))])
GL('fish splashing', 'a fish splashes in water', 16, [('bed', 'isolated_lake_wave', .25), ('now', ['water_splash_small', 'Water_Splashes', 'water_splash_drop'], .25, 1, dict(most=.6, rate=(1, 1.3)))]) if False else N('fish splashing', 'a fish splashes in the water', ['water_splash_small', 'water_splash_drop', '0002_Water_Splashes', 'Water_Splashes'], .9)
GL('reeds and grass', 'dry reeds and tall grass rustle in the wind', 20, [('bed', ['f_bora_leaves'], .7, dict(lo=900)), ('now', ['Dry Bamboo Leaf', 'Dry Grass', 'Slow Shuffling'], .7, .5, dict(most=1, soft=(.3, 1)))])
NX('axes and falling trees far off', 'an axe chops far away in the forest', [[P('v6-work-chop-1', 0, .4, 1, 0, far=.6), P('v6-work-chop-2', 0, .4, .9, .85, far=.6), P('v6-work-chop-1', 0, .4, .8, 1.7, far=.6)], [P('tree_falling_04', 0, 3.4, 1, 0, far=.6)]])
N('ship timbers', 'old ship timbers creak', ['MINE SHAFT', 'Old wood floor_creak', 'shipwreck', 'wood_creaking_tree'], 3)
GL('rope creaking', 'ropes creak slowly to and fro', 14, [('now', ['Creak_Basket', 'Leather_Creak', 'Leather Jacket Creaks'], .5, 1, dict(most=1, rate=(.6, .85)))])
NX('shutters banging', 'a wooden shutter bangs in the wind', [[P('impactWood_medium_000', 0, .3, 1, 0), P('impactWood_light_001', 0, .2, .5, .35), P('Hardwood Floor Creaks', .5, .6, .3, .5)], [P('impactWood_heavy_002', 0, .4, 1, .4), P('Hardwood Floor Creaks', 1.2, .5, .3, 0), P('impactWood_light_002', 0, .2, .5, .8)]])
NX('weapons in a rack', 'swords and weapons clink in a rack', [[P('v6-work-chain-3', 0, .7, .4), P('SWORD Hit Metal 02', .1, .5, .6, .15), P('impactMetal_light_001', 0, .3, .5, .5)], [P('Knife_Sword_Drop', 0, .9, 1)]])
GL('cloth or banners flapping', 'banners and cloth flap in the wind', 16, [('now', ['bsb/1787', 'bsb/1788', 'bsb/1789', 'bsb/1790', 'bsb/1791', 'bsb/1792'], 1.6, 1, dict(most=.8, whoosh=True, soft=(.3, 1))), ('syn', Y.draught, .25)])
GL('curtains or silk', 'silk curtains move softly', 14, [('now', ['ClothMovement', 'shake_clothing', 'MATERIAL_MOVEMENT', 'cloth4.ogg'], .8, 1, dict(most=1.1, rate=(.6, .85), soft=(.3, 1)))])
GL('stone grinding', 'heavy stone grinds on stone', 12, [('bed', ['Door - Stone Long', 'TOMB Slide', 'Grave_Opening'], 1, dict(hi=2500)), ('syn', Y.rumble, .4)])
GL('sand running through glass', 'fine sand runs through an hourglass', 12, [('bed', ['Sand Trickle', 'BuckwheatHulls'], .4, dict(lo=2500)), ('syn', Y.hiss, .5)])
GL('bones clacking', 'dry bones clack together', 12, [('now', ['Wood Rattle', 'v6-body-bone-1', 'STICK HIT-07'], 1.6, 1, dict(most=.35, rate=(1.15, 1.6)))]); R['ambience/bones clacking'].update(how='loop')
GL('hollow wood knocking', 'hollow bamboo wood knocks', 14, [('now', ['Marimba_hit_Outrigger_F3', 'Marimba_hit_Outrigger_C4', 'Marimba_hit_Outrigger_G4'], .7, 1, dict(most=.3, rate=(.8, 1.1)))])
NX('arrows whizzing past', 'arrows whizz past', [[P('WHOOSH_Arrow', .1, .6, 1), P('Cable Whoosh', .1, .5, .6, .25, rate=1.6)], [P('Nocked,archery', .3, 1.0, 1)], [P('Cable Whoosh', 0, .8, 1, rate=1.3)]])
NX('heavy stone footsteps', 'huge heavy stone footsteps', [[P('impactMining_002', 0, .5, .7, t, rate=.6) for t in (.02, 1.02)] + [P('boom', 0, 0, 0)] [:0] + [P('impactSoft_heavy_002', 0, .5, 1, t, rate=.6) for t in (0, 1)], [P('impactMining_004', 0, .5, .7, t, rate=.55) for t in (.02, 1.07)] + [P('impactSoft_heavy_004', 0, .5, 1, t, rate=.55) for t in (0, 1.05)]])
GL('water wheel', 'a wooden water wheel turns in a stream', 16, [('bed', ['drainpipe', 'r_creek_lively'], 1), ('now', ['Hardwood Floor Creaks', 'Old wood floor_creak'], [1, 5, 9, 13], .45, dict(most=1.2, rate=(.6, .7))), ('now', ['Water_Splashes', 'water_splash_small'], 1, .4, dict(most=.5))])
GL('loom', 'a wooden loom clacks in rhythm', 8, [('now', ['STICK HIT-07', 'WOODEN SWORD HIT'], [i * .8 for i in range(10)], 1, dict(most=.2, rate=(.75, .8))), ('now', ['impactWood_light'], [i * .8 + .32 for i in range(10)], .5, dict(most=.2)), ('now', ['ClothMovement'], [i * .8 + .1 for i in range(10)], .3, dict(most=.4))])
GL('low magic hum', 'a low magic hum', 16, [('syn', Y.hum, 1)])
GL('bright shimmer', 'a bright magical shimmer of tiny bells', 16, [('syn', Y.shimmer, 1), ('syn', Y.glassring, .12)])
GL('dark pulse', 'a dark pulsing throb', 16, [('syn', Y.pulse, 1)])
GL('glass ringing', 'a wet finger makes a glass ring', 14, [('syn', Y.glassring, 1)])
GL('slow heartbeat', 'a slow heartbeat', 12, [('syn', Y.heart, 1)])
GL('empty hall echo', 'the quiet hush of an empty hall', 20, [('bed', 'i_entrance_hall', 1), ('syn', Y.hall, .4)])
N('ghostly moan', 'a ghost moans', ['Male Ghostly Voice', 'Female Ghostly', 'Yeti groan', 'Banshee', 'Entity Grim Pain'], 3)
GL('whispers', 'ghostly whispers', 16, [('now', ['CREATURE GHOST Male', 'Aggressive Whisper', 'Spell Hocus Pocus', 'Hushed Voices'], .5, 1, dict(most=2, far=.3, lo=300))])
# people
GL('market crowd', 'a busy market crowd talks', 24, [('bed', ['Crowd, Walla, Dense', 'People Working', 'Food Court'], 1), ('now', ['coins-few-1', 'Bag Foley_Canvas', 'BuckwheatHulls'], .3, .2, dict(most=.6))])
G('murmur', 'people talk quietly in a room', ['Dinner Party Crowd', 'Hushed Voices', 'Dense Immersive'])
GL('praying or chanting', 'monks pray quietly in a church', 20, [('bed', ['Hushed Voices'], 1, dict(rate=.8, hi=1500))], far=.4)
GL('footsteps far off', 'footsteps echo far away in a corridor', 12, [('now', ['step-stone', 'FS Wood', 'footstep_concrete'], [.3 + .62 * i for i in range(12)], 1, dict(most=.3, far=.6, soft=(.7, 1)))])
NX('screams far off', 'a scream far away', [[P('Female Scream', 0, 2.2, 1, 0, far=.75)], [P('Scream Frightened Male', 0, 2, 1, 0, far=.75)]])
NX('shouted orders', 'a man shouts orders', [[P('Call Out Help', 0, 3, 1)], [P('Orc Speech', 0, 3, 1)]])
GL('marching', 'soldiers march in step', 8, [('now', ['EXT GROUP Marching', 'FS Ground', 'FS_Ground'], [i * .5 for i in range(16)], 1, dict(most=.4, soft=(.85, 1))), ('now', ['soldier_gear'], [i * .5 + .05 for i in range(16)], .35, dict(most=.4))])
GL('hammers and saws', 'hammers and saws at a building site', 14, [('now', ['0005_Hammer_on_Wood'], [.5, .9, 1.3, 1.7, 6, 6.4, 6.8, 10.1, 10.5, 10.9, 11.3], 1, dict(most=.3)), ('now', ['v6-work-saw'], [3, 4.2, 8, 9.2], .5, dict(most=1.2)), ('now', ['v6-work-nail'], [4.5, 4.9, 12.5, 12.9], .5)])
GL('fighting practice', 'wooden training swords clack', 12, [('now', ['WOODEN SWORD HIT', 'STICK HIT-07', 'STICK HIT-13'], 1.5, 1, dict(most=.3)), ('now', ['v6-swing-blunt-1', 'NormalSwings'], 1, .3, dict(most=.5, whoosh=True)), ('now', ['sandy_dirt'], .5, .25, dict(most=.4))])
GL('picks and hammers on stone', 'pickaxes strike stone in a mine', 14, [('now', ['v6-work-pick', 'impactMining'], [.5, 1.6, 2.7, 3.8, 6, 7.1, 8.2, 9.3, 11.5, 12.6], 1, dict(most=.7)), ('now', ['stone_impact_hammer'], .4, .4, dict(most=.5, far=.4)), ('now', ['Pebbles Dust'], .2, .25, dict(most=1.2))])
GL('hammer on metal', 'a blacksmith hammers on an anvil', 12, [('now', ['v6-work-hammer-2', 'v6-work-hammer-3', 'Anvil hits'], [.3, .9, 1.5, 2.1, 4.8, 5.4, 6, 6.6, 7.2, 9.7, 10.3, 10.9], 1, dict(most=.6))]); R['ambience/hammer on metal']['how'] = 'loop'
# music far and near
GL('lute or harp', 'a harp is plucked softly', 16, [('notes', 'harp', [(i * .5, m, 1.8) for i, m in enumerate('D3 A3 D4 F4 A4 F4 D4 A3 C3 G3 C4 E4 G4 E4 C4 G3 A#2 F3 A#3 D4 F4 D4 A#3 F3 A2 E3 A3 C4 E4 C4 A3 E3'.split())], 1)])
GL('fiddle', 'a fiddle plays a slow tune', 16, [('notes', 'fiddle', [(0, 'D4', 2), (2, 'F4', 1), (3, 'G4', 1), (4, 'A4', 3), (7, 'C5', 1), (8, 'A4', 1.5), (9.5, 'G4', .5), (10, 'F4', 1), (11, 'E4', 1), (12, 'D4', 3.5)], 1)])
GL('flute or pipes', 'a flute plays softly', 16, [('notes', 'flute', [(0, 'A4', 2), (2, 'C5', 1), (3, 'D5', 1), (4, 'A4', 3), (7, 'G4', 1), (8, 'F4', 1.5), (9.5, 'G4', .5), (10, 'A4', 2), (12, 'D4', 3)], 1)])
GL('organ', 'a church organ plays chords', 20, [('notes', 'organ', [(a * 2, m, d * 2) for a, m, d in OR], 1)], far=.45)
GL('drums', 'a hand drum rhythm', 8, [('now', ['v6-work-drum-1', 'HandDrum', 'Banjo Drum'], [i + o for i in range(0, 8, 2) for o in (0, .75, 1, 1.5)], 1, dict(most=.4, soft=(.6, 1)))])
NX('war drums far off', 'war drums beat far away', [[P('Hit Big Drum', 0, .9, v, t, far=.55) for t, v in ((0, 1), (.7, .8), (1.05, .8), (1.4, 1))], [P('Timpani1_Hit', 0, .9, v, t, far=.55) for t, v in ((0, 1), (.5, .7), (1, 1), (1.5, .7))]])
NX('horn far off', 'a horn sounds far away', [[P('note horn D3', 0, 2.2, 1, 0, far=.6)], [P('note horn D3', 0, .5, .8, 0, far=.55), P('note horn A3', 0, 2.2, 1, .5, far=.55)]])
NX('gavel', 'a wooden gavel knocks', [[P('impactWood_heavy_000', 0, .4, 1, 0, rate=1.2), P('impactWood_heavy_000', 0, .4, .9, .4, rate=1.2), P('impactWood_heavy_000', 0, .4, .9, .8, rate=1.2)]])
N('small bell', 'a small bell rings', ['v6-work-bell', 'BELLHand', 'Bell_Waiter'], 2)
N('church bell', 'a church bell tolls', ['Church Bells, Far Distance', 'Church Bells, Near Distance'], 3.5)
N('gong', 'a big gong is struck', ['bsb/1482', 'd_gong_drone25'], 4)
# animals
G('bees', 'bees buzz in a swarm', ['Hornet Swarm', 'Insects humming', 'Unknown Buzz'], 14)
G('flies', 'flies buzz around', ['Insect, Fly'], 8)
GL('ants and beetles clicking', 'insects click and crawl', 12, [('bed', ['Insect-Ants'], .7), ('now', ['Beetle Evolution', 'carapace', 'texture_insect'], 1.5, .7, dict(most=.4))])
GL('rats and scuttling', 'rats scuttle and squeak', 14, [('now', ['Tallons', 'Hair Scratch', 'Dice_on_wooden_board'], 5, .6, dict(most=.12, rate=(1.3, 1.9), lo=900, each=8)), ('now', ['Mouse Imitation', 'Small Species A Voices'], .5, .6, dict(most=.35))])
N('wings', 'a bird flaps its wings', ['Wing,Flapp', 'tshirt fast and short', 'Goose coming out'], 1.2)
N('big cat or bear growling', 'a bear growls', ['Mouthy,growl', 'troll_monster_growl_long', 'Epona,growling', 'Creature Snarl', 'Monster Growls'], 2.5)
N('huge beast', 'a huge beast growls', ['Behemoth_Talk', 'Large Beast - Taunt', 'LargeMonster11', 'Large Herbivore'], 3)
G('cats purring', 'a cat purrs', ['PURR_GROWL'], 8)
GL('big animal snoring', 'a big animal snores', 10, [('now', ['Snooring Man'], [.2, 5.2], 1, dict(most=3.4, rate=(.55, .6), each=2)), ('now', ['Yeti breathe'], [3.2, 8.2], .3, dict(most=1.5, rate=(.7, .8)))])
G('chewing or gnawing', 'an animal chews and gnaws', ['Dinosaur Eating Meat', 'chomping,crushing', 'Celery,Bite'], 10)
G('frogs and toads', 'frogs croak in a pond', ['Frogs Rain', 'Frog Echo'], 16)
# ---- in the air and the elements: the cuts of the demo the designer heard and accepted (demo.py), taken over as they are
def demo():
    import pathlib, json; t = (pathlib.Path(__file__).resolve().parent / 'demo.py').read_text(); t = t[t.index("A = {'fire'"):t.index('THUD = ')]; SS = json.loads((pathlib.Path(__file__).resolve().parents[2] / 'v6/apps/game/sound/sounds.json').read_text())
    n = dict(mix=lambda *S: list(S), L=lambda *a, **k: dict(zip(('k', 'a', 'd', 'v', 'at', 'rate', 'lo', 'hi', 'tail'), a), **k), SS=SS); exec(t, n); return n
DM = demo(); E = lambda n, say, mix=None, **k: add('element', n, say, [], **(dict(mix=mix) if mix else {}), **k)
for a, say in dict(whistle='an arrow whistles past', whirr='a thrown knife whirrs, spinning', tumble='a thrown stone tumbles through the air', fizz='a burning fuse fizzes', rush='a wave of air rushes past', flutter='a net flutters through the air').items(): add('air', a, say, [], mix=[DM['STEP']['air-' + a]])
WORD = {'fire': 'fire and flames', 'frost': 'ice and freezing', 'lightning': 'electricity', 'dark': 'dark evil magic', 'spirit': 'bright holy magic chimes'}; HIT = dict(quick='sword', piercing='spear', big='hammer', snapping='whip')
HOLD = {'fire': [('bed', ['Firestorm Flamer', 'x_fire_loop'], 1), ('bed', ['Fire Crackling Crunchy'], .4)], 'frost': [('bed', ['stream_wind_4', 'wind_blustery_08'], 1, dict(lo=500)), ('syn', Y.glassring, .25)], 'lightning': [('bed', ['ElectricityLoop33'], 1)], 'dark': [('bed', ['dark_portal'], 1), ('syn', Y.pulse, .5)], 'spirit': [('syn', Y.shimmer, .8), ('syn', Y.glassring, .4)]}
LING = {'fire': [('bed', ['Fire Crackling Crunchy', 'x_fire_loop'], 1), ('syn', Y.ticks, .3)], 'frost': [('now', ['ICE Thin Cracked', 'thin ice cracks', 'ice_freeze_crack'], 1.6, 1, dict(most=.4, lo=900, soft=(.3, .9))), ('syn', Y.draught, .3)], 'lightning': [('now', ['ELECZap', 'ELECArc'], 1.2, 1, dict(most=.35, soft=(.3, 1))), ('bed', ['ElectricityLoop33'], .25)], 'dark': [('syn', Y.pulse, 1), ('now', ['CREATURE GHOST Male'], .3, .4, dict(most=1, far=.4))], 'spirit': [('syn', Y.shimmer, 1)]}
for e, w in WORD.items():
    E(f'{e} cast', f'{w}, a spell is cast', [[dict(k=f"cast-{'storm' if e == 'lightning' else e}-1", a=0, d=1.6)]]); E(f'{e} hold', w, how='loop', loop=5, layers=HOLD[e]); E(f'{e} linger', w, how='loop', loop=10, layers=LING[e])
    for h, x in HIT.items(): E(f'{e} {h}', f'{w}, a short hit', [DM['B'][(e, x)], *(DM['A'].get(e, [])[:1] if h == 'quick' else [])])
    E(f'{e} long', f'{w}, streaming on', [DM['LONG'][e]])
PM = lambda f, d, **o: [[dict(k=f, a=0, d=d, **o)]]
E('plain magic cast', 'a magic spell is cast', PM('cast-physical-1', 1.6)); E('plain magic hold', 'a magic hum', how='loop', loop=5, layers=[('syn', Y.hum, 1), ('syn', Y.shimmer, .25)]); E('plain magic quick', 'a quick magic hit', PM('v6-land-spell-physical-1', .7, rate=1.2)); E('plain magic big', 'a big magic hit', PM('v6-land-spell-physical-1', 1.4, rate=.85)); E('plain magic long', 'a magic beam rushes', [DM['LONG']['none']])
E('bleeding linger', 'blood drips', how='loop', loop=8, layers=[('now', ['BloodDrips', 'Blood-Squeeze_Drip'], 1.4, 1, dict(most=.3))]); E('poison hit', 'acid sizzles', [[P('CHEMICAL ACID Sizzle', 0, .9), P('mud_splat_heavy', .08, .4, .5)]]); E('poison linger', 'poison bubbles thickly', how='loop', loop=8, layers=[('bed', ['LIQUID BUBBLE Continuous'], 1, dict(rate=.8)), ('syn', Y.hiss, .12)])
# ---- second round: read by eye after the first full cut, where the ear model's own pick was the wrong thing (a red deer for cows, a door knock for floorboards): each from a recording that is what its name says
W('bowstring', 'a bow string is pulled and released', ['v6-work-bow', "Hawk's Arrow Flies", 'v6-swing-bow-1'], .8)
W('dull thump on a body', 'a dull punch on a body', ['v6-work-thump', 'Punching bag hits', 'Body Slam', 'impactPunch_medium'], .6)
W('hot metal hisses in water', 'hot metal hisses in water', ['Smoldering_Metal_In_Water', 'forge,hotiron,water', 'ICEMisc_Ice Sizzle'], 1.8)
W('axe into wood', 'an axe chops into wood', ['v6-work-chop', 'v6-act-chop', 'WOODImpt_Impact Wood 23'], .5)
W('heavy thump on wood', 'a heavy thump on a wooden floor', ['WoodenFence_Thud', 'Wood_Impact_Wood_Sawdust', 'RL_bodyfall_Wood', 'impactWood_heavy'], .8)
W('wood creaks under weight', 'old wood creaks under weight', ['Hardwood Floor Creaks', 'Old wood floor_creak', 'Wood_Creak_Basket', 'wood_creaking_tree'], 1.4, least=.3)
W('scraping stone', 'stone scrapes on stone', ['Rock_Quick_Drag_On_Rock', 'v6-work-grind', 'TOMB Slide'], .9)
W('heap of stone falls', 'a heap of rocks falls', ['Falling Heavy Dusty Debris', 'building_collapse_debris_falling_rock', 'Crumbling Rock Slide', 'rockslide_02'], 2)
W('heavy thump on earth', 'a heavy thump on the ground', ['RL_bodyfall_Dirt', 'soil and dirt debris heavy', 'Rock Hit and Bounce Dirt', 'v6-work-thump'], .8)
W('wet pop', 'a wet pop', ['1382', 'crispy bubble', 'water_bubble_19', 'mud_splat'], .35)
W('roaring jet of fire', 'a roaring jet of fire', ['Firestorm Flamer', 'Designed Fire - Winds', 'x_fire_loop'], 6, how='loop')
W('snow slides down', 'snow slides down and falls', ['Snow Slide Medium', 'Snow Impact Stomp', 'Snowball_Impact_Snow'], 1.4)
W('leaves rustling', 'leaves rustle', ['v6-work-leaves', 'leaves_pile_pick_up', 'Dry Bamboo Leaf', 'Slow Shuffling'], .9)
W('knife slicing something soft', 'a knife slices something soft', ['v6-work-slice', 'knifeSlice', 'v6-act-cut', 'Flesh_Cut_Watermelon'], .5)
W('pumpkin or melon bursts', 'a melon is smashed', ['Flesh_Cut_Watermelon', 'Borax,Impact', 'Bell,Pepper', 'HandRippingApple'], .9)
W('leather or basket creaking', 'leather creaks', ['Leather_Creak_11', 'LeatherGlove_01_Creaks', 'Wood_Creak_Basket', 'Leather Jacket Creaks'], .8)
W('soft thing drops', 'a soft bag drops on the floor', ['Duffel Sport bag', 'dropLeather', 'foley_sports_bag', 'v6-work-thump', 'clothBelt'], .6)
W('seal pressed', 'a stamp is pressed onto paper', ['stamp-1', 'bookPlace', 'impactSoft_medium'], .4)
W('small piece clicks into place', 'a small piece clicks into place', ['metalLatch', 'Lock01_outdoor', 'Click Deep Mechanism', 'Latchlocker,cable', 'Game Play Piece'], .3)
W('heap of bones falls', 'a heap of dry bones falls and clatters', ['Dropping_WoodPile', 'Wood Rattle', 'props stones small multiple', 'Destruction_Wooden'], 1.4)
W('lid or door slams', 'a wooden door slams', ['Door Slams, Impacts', 'door_big_close', 'doorClose', 'DOORS_WOOD_GATE'], .8)
W('jaws or trap snap shut', 'a metal trap snaps shut', ['Exterior Metal Door Gate Bolt Latch', 'metalLatch', 'Metal_Barrel_Bolt', 'Weapon_Impact_Parry'], .5)
W('screw turning', 'a screw is turned with a squeak', ['Metal_Lid_Screw_On_Off', 'v6-work-crank', 'Threading & Unscrewing', 'Creaky_x3'], .8)
W('holy light rings', 'a holy bright bell chord rings', ['v6-work-holy', 'BellTree_Stroke', 'Bell_10_b'], 2)
W('horn blown', 'a hunting horn is blown', ['v6-work-horn', 'MOHorn_sus_D2', 'MOHorn_sus_A2'], 1.8)
W('swords clash', 'two swords clash', ['SWORD Hit Metal 02', 'Weapon_Impact_Parry', 'v6-work-spar', 'WEAPArmr_Metal Shield Block'], .6)
W('weapon swished through the air', 'a sword swishes through the air', ['whoosh_weapon_knife_swing', 'metal knife swing', 'NormalSwings', 'v6-swing-blade-1'], .5, whoosh=True)
W('gunshot', 'an old gun is fired', ['v6-work-gun', 'v6-swing-gun-1', 'steampunk_weapon_gun_shot'], 1.6)
W('tapping metal', 'light taps on metal', ['v6-work-nail', 'impactMetal_light', 'Anvil hits', 'metal_hit_004'], .4)
W('grinding stone', 'a stone mill grinds', ['v6-work-grind', 'Antique_Grinder_Wood_Slow', 'TOMB Slide'], 6, how='loop')
W('heap of metal falls', 'a heap of scrap metal falls', ['Pile of Scrap Metal', 'Drop Fall Metal Rattle', 'metal_debris', 'Knife_Sword_Drop'], 1.8)
W('nail or blade pulled out of wood', 'a nail is pulled out of wood with a squeak', ['v6-act-pry', 'wood_floor_creak', 'Wooden Tearing', 'WOODFric_Scrapes'], .7)
W('sawing wood', 'a hand saw cuts wood', ['v6-work-saw', '0559'], .9)
W('wooden thing drops', 'a wooden thing drops', ['MUG_Dull_Wood', 'Drop Soft - Single Plank', 'WOODImpt_Drops', 'HardwoodOffcut'], .9)
XL('dragging wood', 'a heavy wooden thing is dragged over the floor', 6, [('now', ['HardwoodOffcut_2x4x36cm_EdgeSlide', 'WOODFric_Scrapes', 'Chair,Fiberglas'], 1.4, 1, dict(most=.9, rate=(.6, .8)))])
XL('dragging stone', 'a heavy stone is dragged', 6, [('bed', ['TOMB Slide', 'Grave_Opening', 'Door - Stone Long'], 1), ('now', ['Rock_Quick_Drag_On_Rock'], 1.2, .6, dict(most=.6, rate=(.6, .8)))])
W('stone breaks', 'a stone breaks apart', ['Marble_Impacts', 'KETTLEBELL SMASH', 'BIG CHISEL HIT', 'Rocks Impact Hit Big'], 1.4)
W('pouring grain or sand', 'grain is poured', ['BuckwheatHulls', 'Sand Trickle', 'sand falling on scrapwood', 'Elemental Powder'], 6, how='loop')
W('liquid sloshing', 'water sloshes in a vessel', ['OBJCont_Flask,wood', 'v6-work-pour', 'Water_Splashes', 'Flask,aluminum'], .9)
W('wet tearing', 'flesh is torn', ['Attack_Gore_Flesh_Rip', 'GORE Fast Rip', 'HandRippingApple', 'Borax'], .8)
W('fire crackling', 'a fire crackles', ['v6-work-fire', 'sm-fire-firewood', 'FireCrackling', 'Fire Crackling Crunchy'], 8, how='loop')
W('flame hisses out', 'a flame is put out with a hiss', ['Putting Out Fire', 'burn_ice', 'Smoldering_Metal'], 1.4)
W('ice cracks', 'ice cracks', ['ice_freeze_crack', 'ICE Thin Cracked Crust', 'ice, surface cracking', 'Ice Crack medium'], 1.1)
W('plant or rope tears', 'a plant is torn out of the ground', ['tree_bark_rotten_rip', 'HandRippingApple', 'Leeks,Break', 'Wooden Tearing'], .7)
W('cleaver through meat', 'a cleaver chops through meat', ['GORE Chop', 'v6-act-chop', 'Axe Flesh Hit', 'chop.ogg'], .5)
W('knife slicing something hard', 'a knife cuts something hard and crunchy', ['Slice_Crunchy', 'v6-work-slice', 'Bell,Pepper', 'Celery,Bite'], .6)
W('cork pops', 'a cork pops out of a bottle', ['Champagne_Cork_Pop', 'TOONPop_Syringe', 'RamuneBottle'], .5)
W('cloth tears', 'cloth is torn', ['CLOTHRip_CottonRips13', 'CLOTHRip_CottonRips44', 'CLOTHRip_CottonRips74', 'CLOTHRip_CottonRips92'], .9)
W('string or wire twangs', 'a wire twangs', ['pizzT_A2', 'pizzT_E1', 'Spring Wire Impact', 'v6-work-strings'], 1.1)
XL('dragging something soft', 'a heavy sack is dragged over the ground', 6, [('bed', ['Body_Drag_on_FarmLane'], 1), ('now', ['Scrape_Cloth', 'ClothMovement'], .9, .4, dict(most=.7))])
W('dishes clink', 'dishes clink', ['v6-work-dishes', 'Plates Stack', 'CUP057', 'CUP 119'], .7)
W('tapping glass', 'a glass is tapped', ['Wine Glass Hit', 'v6-work-glass', '0472'], .8)
W('small things scatter on the floor', 'small things scatter on the floor', ['props stones small', 'Coins_Bottlecaps_Drop', '0193', 'Dice_on_wooden_board'], 1.2)
W('wooden lid or door opens', 'a wooden door opens with a creak', ['DOORS_WOOD_GATE_OPEN', 'Opening and Closing', 'v6-open-wood', 'Creepy Door, Slow', 'doorOpen'], 1.2)
W('wheels or barrel rolling', 'a wooden cart rolls over stone', ['Wood Cart Roll On Stone', 'Wooden cart rolling'], 8, how='loop')
W('magic fades away', 'a magic shimmer fades away', ['Enchantment Potion Effect', 'v6-work-holy', 'v6-work-magic', 'BellTree_Stroke'], 2)
W('bag or body flops down', 'a body flops down on the ground', ['Duffel Sport bag', 'RL_bodyfall_Dirt', 'Body Slam', 'RL_bodyfall_Wood'], .8)
W('explosion or firework', 'an explosion', ['explosion_large_08', 'bomb-1', 'Explosion 8', '033_Strong blast'], 2)
W('dragging metal', 'metal is dragged over the floor', ['steel frame dragged', 'Dragging Metal Plate', 'SCRAPE 4_416'], 6, how='loop')
W('hammer on wood', 'a hammer knocks on wood', ['0005_Hammer_on_Wood', 'v6-work-nail', 'v6-act-hammer', 'impactWood_heavy'], .4)
W('knocking on wood', 'knocking on a wooden door', ['Knocking On Heavy Door', 'DOOR KNOCK Bathroom', 'Frontdoor Knock'], .8)
W('wood breaks', 'wood breaks and splinters', ['WOOD Break Small', 'Destruction_Wooden_2', 'WOODBrk_Snap09', 'crushing_branches'], 1)
W('small wooden thing slides', 'a small wooden thing slides on wood', ['HardwoodOffcut_2x4x36cm_EdgeSlide', 'viewing_slide_speakeasy', 'STICK-07'], .7)
W('fire flares up', 'a fire flares up', ['Large, ignition', 'Swooshes - Burst', 'torch_whoosh', 'v6-open-fire'], 1.6)
W('steam or air puffs out', 'a puff of steam', ['v6-open-air', 'Steam Blast,Tube', 'PressureQuickAir', 'GEY Steam'], 1)
W('water freezes, frost crackles', 'frost crackles, water freezes', ['ice_freeze_crack', 'ICE Thin Cracked Crust', 'thin ice creaks', 'Skill Freeze'], 1.4)
W('small thing plucked off', 'a small thing is plucked off a stalk', ['Leeks,Break', 'HandRippingApple', 'v6-work-snip', 'tree_branch_texture'], .35)
W('stirring liquid', 'stirring a liquid', ['v6-work-stir', 'Glass,Tumbler,Water,Swirl', 'Water_Splashes'], .9)
W('cork squeaks in tight', 'a cork squeaks into a bottle', ['Ice Cube Tray Squeaks', 'Window Rubs', 'Water Bottle Squeaks'], .6)
W('leather rustling', 'leather rustles', ['LeatherArmor_Rustle', 'handleSmallLeather', 'LEATHER BACKPACK', 'ARMOR Leather Walk'], .8)
W('pouring coins', 'coins are poured out', ['Coins_Wood_Slide_Gather', 'v6-work-coins', '0193', 'Coin Bag'], 4, how='loop')
W('juggling, small things caught', 'a small thing is caught in a hand', ['bag_grab_pickup_catch', 'v6-land-net-1', 'Fingers_Pat'], .3)
W('metal gate or lid opens', 'a metal gate opens', ['Big Metal Gate Open Close', 'Dungeon Door Open', 'Metal_Door_Squeak_Creak', 'bearproof_trashcan'], 1.6)
W('lockpick scratching in a lock', 'a lockpick scratches in a lock', ['Old Lock Fiddling', 'Tinkering Antique Lock', 'nails_on_metal'], .8)
W('electric sparks crackle', 'electric sparks crackle', ['ELECZap', 'ELECArc', 'electric_surge', 'v6-room-arcs'], 1)
XL('wooden crank or winch', 'a wooden winch is cranked', 6, [('now', ['v6-work-crank', 'Crank,Woody', 'Antique_Grinder_Wood_Slow'], 1.6, 1, dict(most=.7)), ('now', ['Old wood floor_creak'], .4, .3, dict(most=.8))])
# ambience
NX('cannon far off', 'a cannon is fired far away', [[P('steampunk_weapon_cannon_shot', 0, 2.5, 1, far=.5)], [P('Distant Blast 05', 0, 3, 1, far=.2)], [P('Howitzer,M101,C1', 0, 3, 1, far=.3)]])
N('wood creaking', 'old wood creaks', ['Clean Wood Creek', 'BasementDoor_04', 'Hardwood Floor Creaks', 'wood_creaking_tree'], 2.4, least=.3)
N('floorboards', 'floorboards creak', ['Hardwood Floor Creaks', 'Old wood floor_creak', 'Clean Wood Creek'], 1.5, least=.3)
GL('branches creaking', 'branches creak in the wind', 18, [('bed', ['f_bora_leaves'], .3), ('now', ['wood_creaking_tree', 'tree_wood_texture_creaking', 'Dry Tree Branches Contact'], .35, 1, dict(most=1.6, soft=(.4, 1)))])
G('thick bubbling', 'thick liquid bubbles', ['v6-room-bubbles-1', 'r_drybubble', 'Creature_texture_mud'], 16)
GL('fizzing brew', 'a brew fizzes and bubbles', 16, [('syn', Y.hiss, .35), ('bed', ['LIQUID BUBBLE Continuous'], .8, dict(rate=1.4)), ('now', ['crispy bubble'], 2, .4, dict(most=.4))])
N('snow sliding', 'snow slides off a roof', ['Snow Slide Medium', 'Snow Impact Stomp', 'Rock_Impact_Snowy'], 2)
GL('sand blowing', 'sand blows in the wind', 20, [('bed', ['wx_sandstorm_2'], 1)])
GL('ice cracking', 'ice cracks and creaks', 14, [('now', ['ice_freeze_crack', 'thin ice creaks', 'ice, surface cracking', 'Ice,Block,Crack,Distant'], .45, 1, dict(most=1.6, soft=(.3, 1))), ('syn', Y.draught, .15)]); R['ambience/ice cracking']['how'] = 'loop'
G('wind chimes', 'wind chimes ring', ['windchimes,Pacific', 'windchimes,mixed', 'windbell,Japanese'], 16)
N('metal clinking', 'metal things clink', ['METAL CHAIN Old Barn', 'v6-work-chain', 'Various_Metal_Handling', 'impactMetal_light'], .9)
G('chains clinking', 'chains clink', ['METAL CHAIN Old Barn', 'Chain Movement_On Metal', 'Chains_Metal_Movement_Distant_Moderate'], 12)
N('things swinging or knocking together', 'wooden things knock together', ['Wood Rattle', 'STICK HIT-07', 'Marimba_hit_Outrigger_F3', 'impactWood_light'], .6)
G('clock ticking', 'a clock ticks', ['CLOCKTick_Crooked', "CLOCKTick_You're"], 16)
G('cart wheels', 'cart wheels roll over stone', ['Wood Cart Roll On Stone', 'Wooden cart rolling'], 14)
GL('crane or winch', 'a winch turns and creaks', 12, [('bed', ['large gear 02 metal wood'], .7), ('now', ['v6-work-crank', 'Metal_Creak_13'], .5, .6, dict(most=.8)), ('now', ['v6-work-chain'], .3, .3, dict(most=.6))]); R['ambience/crane or winch']['how'] = 'loop'
G('gears turning', 'gears turn in a machine', ['large gear 03 metal slow', 'large gear 02', 'Crank,Gears,Squeak,Rattle'], 16)
GL('mill or press', 'a wooden mill turns', 16, [('bed', ['large gear 02 metal wood'], 1), ('now', ['Antique_Grinder_Wood_Slow', 'v6-work-grind'], .6, .6, dict(most=1.2)), ('syn', Y.rumble, .25)])
GL('blade on grindstone', 'a blade is held on a grindstone', 12, [('bed', ['v6-work-grind', 'Antique_Grinder_Wood_Slow'], .5), ('now', ['forge,handgrinder', 'Sword Scrapes Multiple', 'Slow Scrapes'], .6, 1, dict(most=.9, soft=(.6, 1)))])
GL('steam hissing', 'steam hisses out of a pipe', 12, [('bed', ['v6-room-steam-1', 'r_geyser_steam'], 1)])
GL('bellows', 'bellows puff air', 8, [('now', ['1551', 'v6-open-air'], [.2, 2.2, 4.2, 6.2], 1, dict(most=1.6, whoosh=True)), ('now', ['Leather_Creak_11'], [1.9, 5.9], .25, dict(most=.5))])
GL('pebbles or dust trickling', 'pebbles and dust trickle down', 14, [('now', ['Pebbles Dust', 'props stones small', 'Sand Trickle', 'Crumbling Rock'], .5, 1, dict(most=1.2, soft=(.3, 1)))])
G('breeze', 'a light breeze', ['wind_harsh_mountain', 'Forest quiet birds and wind', 'w_howl_int'], 20)
GL('flies', 'flies buzz around', 14, [('now', ['Insect, Fly', 'Unknown_Buzz'], [0.3, 3.4, 6.6, 10], 1, dict(most=3.4, rate=(.92, 1.1), whoosh=True, soft=(.5, 1)))])
GL('cats purring', 'a cat purrs', 8, [('bed', ['TONGUE ROLL AIRY'], 1, dict(hi=900, rate=.9))])
XL('pouring water', 'water is poured', 6, [('bed', ['Water_Pouring_02', 'v6-act-pour'], 1), ('now', ['v6-work-pour'], .5, .4, dict(most=.8))])
XL('pouring something thick', 'thick liquid pours slowly', 6, [('bed', ['LIQUID BUBBLE Sequence'], 1, dict(rate=.85)), ('now', ['Jelly,Movement'], .5, .35, dict(most=.8))])
GL('music box or fair organ', 'a music box plays', 14, [('syn', Y.musicbox, 1)])
GL('jaw harp', 'a jaw harp twangs', 8, [('syn', Y.jawharp, 1)])
GL('choir', 'a choir sings softly, far away', 20, [('syn', Y.choir, 1)], far=.4)
N('paper and pages', 'pages are turned', ['3233', 'Slow Page Turns', 'v6-work-paper', 'Page Turn Muted'], 1.5)
# people
G('tavern crowd', 'people talk and laugh in a pub', ['Pub Walla, Crowd', 'Pub Walla Atmos', 'laugh and shout - Interior - Softer'], 24)
# animals, each its own
N('dragon', 'a dragon roars', ['Dragon Roaring', 'Dragon_Roar_01', 'Dragon Long Huff', 'Dragon Short Huff'], 3)
N('monkeys', 'monkeys call', ['Gibbons'], 2.5, each=3)
N('hens and geese', 'geese and hens in a yard', ['Gooses honking', 'Goose Baby And Adult', 'Rooster Call'], 2.4)
N('camels', 'a camel groans', ['ANIMAL WILD Camel'], 2.5, each=3)
N('seals or whales', 'whales call', ['Whale Call', 'Seals_08'], 3.5)
N('snakes hissing', 'a snake hisses', ['snake_hiss', 'ANMLRept_Raptor Flair'], 2)
N('sheep and goats', 'a goat bleats', ['goat_call', 'm_meadow_goats'], 1.4)
N('dogs', 'a dog barks', ['Dog_big_close', 'Dog Barks, Multiple'], 1.4)
N('horses', 'a horse whinnies and snorts', ['Pony', 'Epona,vocalizations', 'ANF090'], 2.5)
N('owl', 'an owl hoots', ['Owls 2016', 'owl_notification'], 2.5)
N('bird of prey', 'a hawk screeches', ['Red Kite', 'Harris Hawk', 'Northern Goshawk', 'Bald Eagle'], 1.8)
N('parrot', 'a parrot squawks', ['Harris Hawk', 'Bird_Flamingos', 'Northern Goshawk'], 1.0)
GL('bats', 'bats flutter and squeak in a cave', 14, [('now', ['Skitter Squeak', 'Mouse Imitation'], 1, .5, dict(most=.3, rate=(1.8, 2.6), far=.3)), ('now', ['Wing,Flapp', 'tshirt fast and short'], .6, .6, dict(most=.5, rate=(1.5, 2), whoosh=True, far=.2))])
N('something big swishing to and fro', 'a big tail swishes through the air', ['Dragon Tail 1', 'broom long stick', 'LowSwings'], 1.4, whoosh=True)
GL('pigeons', 'pigeons coo', 16, [('syn', Y.coo, 1), ('now', ['tshirt fast and short'], .12, .25, dict(most=.5, rate=(1.4, 1.8), whoosh=True))])
N('wolves', 'wolves howl', ['nps'], 6, each=3, whoosh=True)
# downloaded by the designer (the README has the links); until a file is there the next one of the line stands in
N('cows', 'a cow moos', ['by-hand/0546', 'by-hand/2384', 'by-hand/cow', 'distant_birds_cows'], 3)
N('gulls', 'gulls cry over a harbour', ['by-hand/2573', 'by-hand/gull', 'by-hand/seagull'], 3, whoosh=True)
N('pigs', 'a pig grunts', ['by-hand/158746', 'by-hand/pig'], 2)
add('ambience', 'elephants', 'an elephant trumpets', [], made='eleph.py')                                    # built: a trumpet bent and roughened over a beast's growl
XL('pouring grain or sand', 'grain is poured out of a sack', 6, [('now', ['BuckwheatHulls', 'Sand Trickle', 'sand falling on scrapwood'], 2.2, 1, dict(most=1.1, whoosh=True, soft=(.6, 1))), ('syn', Y.hiss, .25)])
GL('wind chimes', 'wind chimes ring softly', 20, [('now', ['windchimes,Pacific', 'windchimes,mixed', 'windbell,Japanese'], .5, 1, dict(most=3, whoosh=True, soft=(.3, 1), each=8))])
W('lockpick scratching in a lock', 'a thin pick scratches and clicks in a lock', ['Old Lock Fiddling', 'Tinkering Antique Lock', 'LOCK_Metal_shake', 'nails_on_metal'], .8, each=1)
GL('cats purring', 'a cat purrs', 10, [('bed', ['by-hand/1010', 'TONGUE ROLL AIRY'], 1, dict(hi=1200, rate=.95))])
N('owl', 'an owl hoots', ['by-hand/0429', 'Owls 2016'], 3, whoosh=True)
N('coins', 'coins clink', ['v6-work-coins', 'Coins_Hand_Jingle', 'handling_coins_7', 'handleCoins'], 1.4)
W('stumble and fall', 'someone stumbles and falls', ['STAGGER TUMBLE TRIP', 'RL_bodyfall_Dirt', 'RL_bodyfall_Wood', 'Body Slam Floor'], .8)
N('jaws or shears snapping', 'shears snap', ['Shears Slide', 'v6-work-snip', 'Snips 4'], .5)
N('deer or elk', 'a deer barks and calls', ['Roe deer_barking', 'Red Deer_walking'], 2.6, each=3)
GL('still water lapping', 'small waves lap at a shore', 20, [('bed', ['Small Waves sloshing', 'isolated_lake_wave'], 1)])
W('wet scrubbing', 'wet scrubbing with a brush', ['v6-work-scrub', '0663'], .8)
W('bones or wooden beads rattle', 'wooden beads rattle', ['Wood Rattle', 'props stones small', 'WOODFric_Wood Shaker'], .7)
W('hooves on the ground', 'a horse walks and gallops', ['G4F SFX06', 'Hoof 2_Rocks'], 8, how='loop')
N('pigs', 'a pig grunts', ['Pig, Grunt, Breathe', 'Pig_Grunt_09', 'Pig Squeal and Snort', 'ANIMAL FARM Pig Groan'], 2, each=1)
N('parrot', 'a parrot squawks', ['Macaw, Stressed', 'Macaw,Vocals'], 1.6, each=3)
N('big cat or bear growling', 'a bear growls', ['bear_pain_hurt_groan', 'Mouthy,growl', 'Epona,growling'], 2.5, each=1)
# ---- the packs the designer downloaded (BigSoundBank, 30 December; raw/lib/sound/by-hand, "NNNN name.wav"); a voice is cut from its first breath (whoosh)
BH = lambda *n: ['by-hand/' + x for x in n]
N('cows', 'a cow moos', BH('2382', '2383', '2384', '2385', '2386', '0546'), 3.2, whoosh=True, each=1, takes=4)
N('gulls', 'gulls cry over a harbour', BH('2573', '0267'), 4, whoosh=True, each=2, takes=4, gate=3)
N('owl', 'an owl hoots', BH('0429', '1763', '1764', '0936'), 3.5, whoosh=True, each=1, takes=4)
G('cats purring', 'a cat purrs', BH('1010', '0981', '0436'), 10)
N('sheep and goats', 'a goat or a sheep bleats', BH('0279', '2348', '2343', '2345') + ['goat_call_03'], 1.6, whoosh=True, each=1, takes=5)
N('horses', 'a horse whinnies and snorts', BH('0859', '0863', '0284', '1541', '1542') + ['Pony Whinny Heavy_05'], 2.6, whoosh=True, each=1, takes=5)
N('hens and geese', 'hens and geese in a farmyard', ['Gooses honking'] + BH('0975', '0282', '0978'), 3.5, whoosh=True, each=1, takes=4, gate=9)
_MB = [1865, 1866, 1867, 1868, 1869, 1870, 1871, 1872, 1873, 1874, 1875, 1876, 1877, 1878, 1879]                    # a real music box's teeth, A flat up two octaves; our own little waltz on them
_T = [9, None, 7, 8, 9, 10, 11, None, 9, 7, None, None, 8, None, 6, 7, 8, 9, 10, None, 8, 7, None, None]; _BASS = [0, 2, 4, 0, 1, 3, 4, 0]
GL('music box or fair organ', 'a music box plays', 14, [('now', BH(str(_MB[g])), [i * 14 / 24 for i, x in enumerate(_T) if x == g], 1, dict(most=2.2, rate=(1, 1), each=1, whoosh=True)) for g in sorted({x for x in _T if x is not None})] + [('now', BH(str(_MB[g])), [i * 14 / 8 for i, x in enumerate(_BASS) if x == g], .5, dict(most=2.2, rate=(1, 1), each=1, whoosh=True)) for g in sorted(set(_BASS))])
W('rope pulled tight', 'a rope stretches and creaks tight', BH('3419', '3418', '0554', '3417'), .9, least=.2, each=1)
W('rope creaks under weight', 'a rope creaks under weight', BH('3419', '3426', '3418', '3417'), 1.4, least=.3, each=1)
GL('rope creaking', 'ropes creak slowly to and fro', 14, [('now', BH('3419', '3418', '3417'), .5, 1, dict(most=1.2, rate=(.85, 1.05)))])
A('rope', 'a thick rope hits', BH('3421', '3422', '3423', '3420', '1818', '1820'), .8, each=1)
W('scissors through cloth', 'scissors cut through cloth', BH('0008'), .9, whoosh=True, each=3)
W('shears through leaves', 'garden shears snip through leaves', ['Shears Slide'] + BH('0008'), .7, each=2)
N('jaws or shears snapping', 'shears snap', BH('0008') + ['Shears Slide', 'v6-work-snip'], .6)
W('knife slicing something soft', 'a knife slices something soft', BH('2068', '2070'), .5, least=.15, each=2, gate=3)
W('knife slicing something hard', 'a knife cuts something hard and crunchy', BH('1598', '1599', '1600') + ['Slice_Crunchy'], .6, each=1)
W('knife sawing through rope', 'a knife saws back and forth through a rope', BH('1248', '1249', '1247'), .9, whoosh=True, each=1)
W('sawing metal', 'a hacksaw cuts metal', [('by-hand/0017', x, 1.3) for x in (3.74, 5.6, 7.4)], 1.3, each=3, gate=9)
W('sawing wood', 'a hand saw cuts wood', BH('0559', '0016') + ['v6-work-saw'], .9)
W('sharpening a blade', 'a sword blade is sharpened, metal scrape', BH('0832', '0327', '0329', '0330', '0833'), .9, whoosh=True, each=1)
N('wood creaking', 'old wood creaks', BH('0605', '3208', '3207') + ['BasementDoor_04', 'Clean Wood Creek'], 2.4, least=.3, whoosh=True, each=1, takes=4)
W('wood creaks under weight', 'old wood creaks under weight', BH('0605', '3206', '3207'), 1.4, least=.3, whoosh=True, each=2)
X('bowstring', 'a bow string is pulled and released', [[P('by-hand/0554', a, .6, .35), P(k, b, d, 1, .5)] for a, k, b, d in ((8.44, 'v6-work-bow-1', 0, .54), (10.08, 'v6-swing-bow-1', 0, .6), (5.58, "Hawk's Arrow Flies", .64, .76))])           # 0554: the string of a bow under strain; 0549, a real shot, was tried and scored far worse
GL('jaw harp', 'a jaw harp twangs', 8, [('now', BH(k), at, 1, dict(most=2, rate=(r, r), whoosh=True, each=1)) for k, at, r in (('2278', [0, 4], 1), ('2280', [.75, 4.75], 1), ('2279', [1.5, 5.5], 1), ('2284', [2.25, 2.5, 6.5], 1), ('2283', [3, 7], 1), ('2281', [3.5, 6.25], 1))])
GL('choir', 'a choir sings softly, far away', 20, [('syn', Y.sung, 1)], far=.4)
N('wings', 'a bird flaps its wings', BH('0841', '0840', '0476', '2891', '2892'), 1.6, whoosh=True, each=1, takes=4, gate=4)
W('cork squeaks in tight', 'a cork squeaks into a bottle', BH('1720', '0273', '1719'), .9, whoosh=True, each=1)
W('stirring something dry', 'stirring dry grains in a bowl', BH('2073', '2072') + ['BuckwheatHulls'], 1.2, whoosh=True, each=1)
W('ice cracks', 'ice cracks', BH('2205', '2208', '2206') + ['ice, surface cracking'], 1.0, each=1)
B('slap', 'a sharp slap', BH('0597', '1152') + ['Leather Hit Smack'], .35, each=2)
GL('pigeons', 'pigeons coo', 18, [('now', [('by-hand/0222', x, 1.45) for x in (59.6, 61.1, 62.6, 64.1, 65.6)], [.3, 1.8, 3.3, 4.8, 9.2, 10.7, 12.2, 13.7], 1, dict(lo=230, hi=900, rate=(1, 1), whoosh=True)), ('now', ['by-hand/0840'], [7], .2, dict(most=1.5, whoosh=True))])          # a real dove, every 1.5 s, under the small birds of a country dawn
# ---- everything else of the list, by its own name: the files own.json named, then what the ear model finds in the index
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; L = json.loads((H / 'list.json').read_text()); OWN = json.loads((H / 'raw/own.json').read_text()); HOW = {'once': ('one', 2.0), 'on each blow': ('one', 1.2), 'back and forth': ('one', .9), 'as long as they do it': ('loop', 8), 'all the while': ('loop', 24), 'now and then': ('one', 3.5)}
MODERN = __import__('re').compile(r'sci.?fi|laser|alien|cartoon|beep|interface|switch|cinematic|trailer|electron|digital|machinegun|engine|motor|camera|toilet', __import__('re').I)
# ---- the enemies' cries and falls, one set for each kind of cry (D-1103 point 4120): short, wordless, never a word spoken.  kind: (what it is, cries, falls)
CRIES = {
 'man': ('a man yells a battle cry', ['Male Warrior 2 Scream', 'voice_male_b_battle_shout_short_09', 'Male_Grunt-Shout_317'], 'a man groans in pain', ['voice_male_b_death_low_09', 'Male_Shout-of-Pain_132']),
 'woman': ('a woman yells a battle cry', ['Female Warrior 3 Scream', 'Warrior Elf Princess Aggressive Yell', 'voice_female_a_attack_02'], 'a woman cries out in pain', ['Pain Vocal Female Dying High Grunt', 'VO_001_Female_Pain_20']),
 'brute': ('an orc roars', ['v6-voice-brute-cry-1', 'MR - Orc Attack VO 04', 'troll_monster_growl_long_05'], 'a big monster groans in pain', ['pain_scream_5', 'troll_monster_death_01']),
 'imp': ('a small monster shrieks', ['v6-voice-imp-cry-1', 'ScreechMonster_Roar_34'], 'a small monster squeals in pain', ['v6-voice-imp-hurt-1']),
 'undead': ('a zombie growls', ['v6-voice-undead-cry-1', '6Monsters_BlackBoss_Scream_04'], 'a zombie groans', ['v6-voice-undead-hurt-1', 'GroanyMonster_Pain_118']),
 'ghost': ('a ghost wails', ['v6-voice-ghost-cry-1', 'MR - Banshee Damage VO 07'], 'a ghost breathes out and fades', ['v6-voice-ghost-hurt-1', 'Female Ghostly Breath, Reverse']),
 'demon': ('a demon roars', ['v6-voice-demon-cry-1', 'Creature Roar 13.M'], 'a demon cries out in pain', ['v6-voice-demon-hurt-1', 'Monster09_Death02']),
 'beast': ('a big beast growls and roars', ['v6-voice-beast-cry-1', 'GrowlMonster_Roar_26'], 'a bear groans in pain', ['v6-voice-beast-hurt-1', 'MONSTER Yeti groan 21']),
 'bird': ('a bird of prey screeches', ['v6-voice-bird-cry-1', 'DRY_Pterodactyl_roar_01'], 'a crow caws', ['v6-voice-bird-hurt-1']),
 'reptile': ('a big lizard roars', ['v6-voice-reptile-cry-1', 'ANMLRept_Raptor Flair'], 'a snake hisses', ['v6-voice-reptile-hurt-1', 'Dinosaur Growl 3_Mono']),
 'dragon': ('a dragon roars', ['v6-voice-dragon-cry-1', 'Dragon Roaring 4'], 'a dragon huffs', ['v6-voice-dragon-hurt-1', '6Monsters_TwinHead_Death_03']),
 'insect': ('a giant insect screeches', ['v6-voice-insect-cry-1'], 'a giant insect chitters', ['v6-voice-insect-hurt-1']),
 'plant': ('wood creaks', ['v6-voice-plant-cry-1'], 'a small tree cracks and falls', ['v6-voice-plant-hurt-1', 'Tree Crack and Fall-13']),
 'slime': ('slime squelches', ['v6-voice-slime-cry-1', 'Slime,Creature,Meat,Blood,Medium'], 'slime splats', ['v6-voice-slime-hurt-1', 'Borax,Impact,Slime,Gore,Various22']),
 'bones': ('bones rattle and crack', ['v6-voice-bones-cry-1'], '', []),
 'stone': ('stone grinds on stone', ['v6-voice-stone-cry-1'], 'rocks tumble down', ['Drop Rock On Rock Debris_RBD 03', 'Tatak_ROCKS_Falling Heavy Dusty Debris']),
 'machine': ('a machine clanks', ['v6-voice-machine-cry-1'], 'a pile of metal crashes down', ['v6-voice-machine-hurt-1', 'dry rusty metal impact with collapse 08']),
 'cat': ('a cat meows', ['animals cat blue meow 14', 'animals cat Fiona 31'], 'a cat meows', ['animals cat Fiona 63']),
 'dog': ('a dog barks and growls', ['Dog_big_close_barking_growling', 'EFX INT Dog Growl 33'], 'a dog whines', ['Epona,vocalizations,medium,nasal,whiny']),
 'horse': ('a horse neighs', ['0859 ANMLHors_Neighing horse 2', '0863 ANMLHors_Horse neighing 3'], 'a horse snorts', ['0285 ANMLHors_Breath of a horse 1']),
 'small-animal': ('a mouse squeaks', ['0459 ANMLRdnt_Mouse screams'], 'a mouse squeaks', ['Dry Ice Squeak Metal Animal Mouse Imitation']),
 'frog': ('a frog croaks', ['ANMLAmph_Animal Frog Echo'], 'a frog croaks', ['ANMLAmph_Animal Frog Echo']),
 'sea-creature': ('a sea monster gurgles and growls', ['CREAAqua_Aquatic Creature Gurgling 2', 'Seals_08'], 'a sea monster gurgles in pain', ['MR - Swamp Fish Creature Damage VO 08']),
}
for k, (a, x, b, y) in CRIES.items():
    add('cry', k, a, x, 1.9, takes=2, each=1, gate=9, whoosh=True)   # whoosh: the cry is kept from its very start
    if y: add('fall', k, b, y, 1.5, takes=2, each=1, gate=9, whoosh=True)
R['cry/bones'] = dict(say='bones rattle and crack', how='one', files=[], mix=[[('Bone Cracking 18', 0, .3, 1, i * .09, 1.1 + .12 * (i % 3)) for i in range(7)]])
R['cry/small-animal'] = dict(say='a mouse squeaks', how='one', files=[], mix=[[('0459 ANMLRdnt_Mouse screams', 9.87, .13, 1, i * .15, 1 + .06 * (i % 2)) for i in range(4)]])
R['cry/stone'] = dict(say='stone grinds on stone', how='one', files=[], mix=[[('v6-voice-stone-cry-1', 0, .3, 1, 0, .7), ('v6-voice-stone-cry-1', 0, .3, .9, .34, .55)]])
R['fall/bones'] = dict(say='a pile of bones falls on the floor', how='one', files=[], mix=[[('Bone Cracking 34', 0, .3), ('Bone Cracking 18', 0, .3, .7, .13), ('Bone Cracking 34', 0, .25, .6, .27, 1.25), ('Bone Cracking 18', 0, .25, .5, .38, .85), ('Bone Cracking 34', 0, .2, .35, .52, 1.4), ('Bone Cracking 18', 0, .2, .22, .7, 1.3)]])
def rest(find=True):
    T = [(p, x) for p, n in (('effect', 'effects'), ('ambience', 'ambience')) for x in L[n] if f"{p}/{x['name']}" not in R]
    if find: import ears; F = ears.find(['the sound of ' + x['name'] for _, x in T], 14)
    for i, (p, x) in enumerate(T):
        own = [f.replace('game:', 'v6-') for f in OWN.get(f"{p}/{x['name']}", {}).get('files', [])]; h, most = HOW[x['plays']]; R[f"{p}/{x['name']}"] = dict(say='the sound of ' + x['name'], files=own + ([k.split('/')[-1] for s, k in F[i] if s > .3 and k.split('/')[-1] not in own and not MODERN.search(k)] if find else []), how=h, most=most, auto=True)
