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
S('thrust', 'a short fast whoosh', ['v6-swing-spear-1', 'whoosh_weapon_knife_swing', 'Woodstick Swish'], .4)
S('rush', 'a big fast whoosh of a body rushing past', ['Whoosh_Cloth_Leather_Fight', 'Power Whoosh Large', 'v6-swing-slam-1'], .9, least=.3)
B('smash', 'a hard heavy blunt impact', ['v6-land-blunt-1', 'v6-land-slam-1', 'impactPunch_heavy', 'Deep Punch'], .6)
B('stab', 'a knife stabs into flesh', ['v6-land-spear-1', 'v6-land-knife-1', 'Stab_Punch_Hit', 'stab dagger in bodyparts'], .45)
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
S('gun', 'an old musket gunshot', ['v6-swing-gun-1', 'shot-gun-1', 'gunshot', 'musket'], 1.0)
S('machine', 'gears and a mechanism start up', ['v6-swing-machine-1', 'Crank,Gears', 'large gear'], .9)
S('blowpipe', 'a short puff of air through a tube', ['Air_Puff', 'AIRMisc_', 'QuickAirRelease', 'air burst'], .4)
S('throw', 'something thrown, a short soft whoosh', ['v6-swing-throw-1', 'throw-1', 'Whoosh_Cloth_Leather_Fight', 'NormalSwings'], .5)
S('spray', 'liquid or steam sprays out of a nozzle', ['Steam Blast', 'spray', 'Firestorm Flamer'], .9)
S('stamp', 'a heavy foot stamps on the ground', ['stomp', 'v6-land-slam-1', 'impactSoft_heavy', 'Hard_Impact'], .5)
S('flap', 'big wings flap', ['wing', 'flap', 'Cloth_Leather_Fight'], .8)
S('shout', 'a battle shout', ['v6-swing-song-1'], .9)
S('gather', 'magic energy gathers and is cast', ['v6-cast-physical-1', 'cast-physical', 'MAGAngl', 'CastShort'], 1.0)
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
B('wrap', 'a net or rope wraps tight round something', ['v6-land-net-1', 'ROPE WHOOSH', 'ClothMovement24'], .7)
B('splash', 'a splash of liquid hits', ['v6-land-flask-1', 'mud_splat_heavy', 'Water_Splashes', 'water_splash'], .8)
B('burst', 'a small explosion', ['bomb-1', 'explosion_large_no_tail', 'Explosion 8', 'bottle_smash'], 1.2)
B('sear', 'a hissing burning sizzle', ['CHEMICAL ACID Sizzle', 'Sizzle_Frying', 'burn_ice'], 1.1)
B('wave', 'a big wave of force rolls over, deep rushing', ['Blast,Watery', 'v6-land-spell-physical-1', 'Swooshes - Burst'], 1.3)
B('erupt', 'rocks burst out of the ground', ['Designed_7 Rocks', 'Collapsed Stone', 'rock impact'], 1.2)
B('swarm', 'many small sharp things hit one after the other', ['SHARDS', 'debris_ice', 'GlassDebris', 'stones small multiple'], .8)
B('ring', 'a ringing tone hits, resonant', ['Hit,Chime,Resonant', 'Bell_10_b', 'METAL SWING HIT'], 1.2)
B('touch', 'a soft magical shimmer', ['v6-debuff-mark', 'debuff-mark', 'Light Saturation Crash', 'Shiver'], 1.1)
B('insects', 'a swarm of insects buzzing', ['Insect, Fly', 'bees', 'buzz'], 1.2)
for m, say, hit, along in (
 ('hollow metal', 'a hollow metal pot is struck, it rings', ['metalPot1', 'metalPot', 'Metal Pot', 'steel_barrel', 'impactPlate_medium'], ['metalPot', 'Pots', 'metal rattle', 'Various_Metal_Handling']),
 ('loose metal', 'chains are hit and jingle', ['Metal_Chain_Hit', 'Hit on Chainmail', 'Chains_Metal_Dropping', 'Chain Metal Drop'], None),
 ('coins', 'coins jingle', ['coins sack throwing', 'Coins_Bottlecaps_Drop', 'coins-few-1', 'Gold Coins on Coins'], ['Coins_Hand_Jingle', 'handling_coins', 'handleCoins']),
 ('stone', 'stone knocks hard on stone', ['v6-body-stone-1', 'Rock Impact on Stones', 'Rock Dropping', 'Marble_Impacts'], ['Pebbles Dust Tumbling', 'Stone Sand Trickle', 'rocks stream down']),
 ('clay', 'a clay pot is hit and cracks', ['ceramics tile', 'brick_impact', 'ceramic', 'pottery'], ['ceramic', 'Plates Stack', 'work-dishes']),
 ('glass', 'glass is hit and breaks', ['bottle_smash', 'GLASBrk', 'impactGlass_medium'], ['GlassDebris', 'SHARDS', 'impactGlass_light']),
 ('ice', 'ice is hit and cracks', ['Ice_impact_lite', 'Ice_smash_light', 'Ice_chunk_heavy', 'axe_ice'], ['debris_ice', 'ICE Thin Smashed', 'thin ice cracks']),
 ('bone', 'bones crack', ['v6-body-bone-1', 'Bone Cracking', 'GOREBone'], ['Wood Rattle', 'bones']),
 ('shell', 'a hard shell is hit, a dry crack', ['v6-body-shell-1', 'crab', 'Slice_Crunchy', 'nut'], ['crab', 'insect', 'Wood Rattle 27']),
 ('cloth', 'something hits heavy cloth, a soft flap', ['cloth4.ogg', 'cloth1.ogg', 'FOLYClth_SinglePats', 'v6-step-cloth'], ['shake_clothing', 'ClothMovement24', 'CLOTHING_MATERIAL_MOVEMENT']),
 ('leather', 'leather is struck', ['Leather Hit Smack', 'dropLeather', 'handleSmallLeather'], ['LeatherArmor_Rustle', 'Leather_Creak', 'handleSmallLeather']),
 ('rope', 'a thick rope hits', ['ROPE WHOOSH', 'Whoosh_Source_Rope', 'dropLeather'], ['Leather_Creak', 'rope creaking', 'Creak_Basket']),
 ('paper', 'a heavy book hits', ['bookClose', 'bookPlace', 'book'], ['Paper Sheet Crumple', 'Page Turn', 'Flicking Through Pages']),
 ('leaves', 'dry leaves and twigs are hit', ['v6-body-plant-1', 'leaves_pile', 'leaves twigs', 'branch'], ['leaves twigs', 'leaves_pile', 'Bamboo Leaf']),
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
# ---- everything else of the list, by its own name: the files own.json named, then what the ear model finds in the index
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; L = json.loads((H / 'list.json').read_text()); OWN = json.loads((H / 'raw/own.json').read_text()); HOW = {'once': ('one', 2.0), 'on each blow': ('one', 1.2), 'back and forth': ('one', .9), 'as long as they do it': ('loop', 8), 'all the while': ('loop', 24), 'now and then': ('one', 3.5)}
def rest(find=True):
    T = [(p, x) for p, n in (('effect', 'effects'), ('ambience', 'ambience')) for x in L[n] if f"{p}/{x['name']}" not in R]
    if find: import ears; F = ears.find(['the sound of ' + x['name'] for _, x in T], 14)
    for i, (p, x) in enumerate(T):
        own = [f.replace('game:', 'v6-') for f in OWN.get(f"{p}/{x['name']}", {}).get('files', [])]; h, most = HOW[x['plays']]; R[f"{p}/{x['name']}"] = dict(say='the sound of ' + x['name'], files=own + ([k.split('/')[-1] for s, k in F[i] if s > .3 and k.split('/')[-1] not in own] if find else []), how=h, most=most, auto=True)
