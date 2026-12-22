"""The quest and fight sounds as game files (E-0616's system): python3 sounds.py -> v6-*.ogg in the assets' picked folder, quest.json.
A sound = its event name: (takes, cap s, dB on the page's scale, pitch vary[, 'loop']); a take = a file pattern of the library, or (pattern, n): the n-th step of a recording."""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0610*')[0])
import cut
from cut import LIB, SR, find, load, take, at_peak, lowcut, level, db
st = lambda p, n=3: [(p, i) for i in range(n)]
S = {}
def ev(name, takes, cap, d, vary=.05, loop=False): S[name] = (takes if isinstance(takes, list) else [takes], cap, d, vary, loop)
for g, t in {'dirt': ['footstep00.ogg', 'footstep04.ogg', 'footstep07.ogg'], 'grass': [f'footstep_grass_00{i}' for i in range(3)], 'gravel': st('Footsteps_Gravel_Loafers'), 'sand': ['PM_SDNG_Single_Step_Footstep_19', 'PM_SDNG_Single_Step_Footstep_46', ('PM_SDNG_Stereo_Walk', 1)],
             'stone': [f'footstep_concrete_00{i}' for i in range(3)], 'wood': [f'footstep_wood_00{i}' for i in range(3)], 'metal': [f'Metal Plate Walk Barefoot Male - {i}.' for i in (1, 2, 3)], 'cloth': [f'footstep_carpet_00{i}' for i in range(3)],
             'mud': ['orc_footstep_mud_texture_003', 'creature_footstep_damp_015', 'picked/step-mud-1'], 'water': st('0014_Footsteps_water_puddle'), 'snow': [f'footstep_snow_00{i}' for i in range(3)]}.items(): ev('step-' + g, t, .4, -24 if g not in ('water', 'gravel') else -26)
for k, (f, d) in {'fire': ('FIREBurn_Loop Elements Fire Crackling', -33), 'water': ('FLWA 07 - Creek', -34), 'drips': ('cave_drips_05_30_loop', -33), 'bubbles': ('LIQUID BUBBLE Continuous', -34), 'lava': ('Lava Lava Short Windy 10', -32), 'steam': ('GEY Steam release hot', -35), 'swarm': ('Hornet_Swarm_Internal', -36), 'arcs': ('ELECBuzz_Buzz27', -36)}.items(): ev('room-' + k, f, 12, d, 0, True)
A = {'pick': ['Tinkering Antique Lock', 'tiny_gears_small_mechanism_click_complex_011', 'tiny_gears_small_mechanism_click_003'], 'pry': ['CROWBAR HIT DEBRIS 12', 'BROKEN - DESIGNED - WOOD Break Small'], 'hammer': st('Smithy - 08 - Anvil hits', 2), 'chisel': ['BIG CHISEL HIT DEBRIS 06', 'CHISEL SCRAPE DEBRIS 09'],
     'dig': ['dirt_dig_shovel_shingle', 'rummaging through compact wood'], 'chop': ['chop.ogg', 'tool_axe_whoosh_impact_003'], 'cut': ['CottonRips13', 'CottonRips44'], 'heave': ['Rock_Quick_Drag_On_Rock_003', 'UCnS_BlockedDoor_01_Creaks_09'], 'pour': ['Water_Pouring_02', 'Hot Water, Pour, Cup'],
     'burn': ['torch_whoosh_20', 'Designed Fire - Swooshes - Burst, evolving 34'], 'read': ['Antique Books Slow Page Turns 6', 'Large Book Squeak Page Turn', 'bookFlip1'], 'magic': ['Magic_Spells_CastShort_Push14', 'Magic Light Spell Enchantment Potion'], 'pray': ['impactBell_heavy_001', 'impactBell_heavy_003'],
     'shoot': ["Hawk's Arrow Flies"], 'strike': ['punch_general_body_impact_03', 'DESIGNED_PUNCH_SIMPLE_CLEAN_DEEP_48'], 'tend': ['cloth4.ogg', 'ClothMovement24'], 'sneak': ['picked/rustle-1', 'clothBelt.ogg'], 'music': ['Harp_Glissando_10b', 'Ascending Harp Glissando']}
for a, t in A.items(): ev('act-' + a, t, 1.2 if a in ('music', 'pray', 'burn', 'pour', 'heave') else .8, -20 if a in ('hammer', 'music') else -18)
T = {'wood': ('Opening and Closing 09', 'impactWood_heavy_000'), 'metal': ('Big Metal Gate Open Close 03', 'impactMetal_heavy_000'), 'stone': ('TOMB Slide Open', 'BC0297_stone_impact_015'), 'pot': ('GLASMisc_Glass Bottle Open_01', 'impactGlass_medium_000'), 'cloth': ('Inventory Open Flip Cloth', 'dropLeather'), 'paper': ('bookOpen', 'bookClose'),
     'plant': ('foliage_impact_short_012', 'Dry Bamboo Leaf Swishes 1'), 'water': ('BC0256_water_splash_small_008', 'water_bubble_19'), 'bone': ('Bone Cracking 18', 'Bone Cracking 34'), 'machine': ('steampunk_mechanical_mechanism_metal_008', 'Rotation,Metal,Crank,Gears'), 'magic': ('Magic_Spells_Impact_Creation20', 'Dark_Spell_Life_Tap_03'),
     'fire': ('Campfire, Putting Out Fire', 'Designed Fire - Impacts - Large, ignition 03'), 'air': ('Magic_Spells_Impact_Air24', 'Steam Blast,Tube or Pipe'), 'animal': ('Epona,vocalizations,medium,nasal', 'EFX INT Dog Growl 33')}
for t, (o, x) in T.items(): ev('open-' + t, o, 1.4, -18); ev('shut-' + t, x, .8, -18)
W = {'blade': ('gore - metal knife swing - 4.', 'Sword Slash Impact V2 Assorted 18'), 'knife': ('whoosh_weapon_knife_swing_04', 'PM_BB_CLEAN_STABS_20'), 'axe': ('SWSH_Swing 3 Large 03', 'Two-Handed Axe Flesh Hit'), 'blunt': ('StereO_LowSwings31', 'wood beating flesh'), 'spear': ('Whoosh_Rod_Pole_022', 'Stab_Punch_Hit_136'),
     'fists': ('Whoosh_Cloth_Leather_Fight_174', 'DESIGNED_PUNCH_SIMPLE_CLEAN_DEEP_48'), 'claws': ('Fast Action Swish_HW 05', 'Attack_Gore_Flesh_Rip_01'), 'bite': ('Monster Growls 4', 'Monster Bite 3'), 'whip': ('Swoosh_Rope_Whip_075', 'WHIP Snap Crack 05'), 'slam': ('StereO_LowSwings31', 'Heavy Body Crunch 02'),
     'bow': ("Hawk's Arrow Flies", 'BOW Arrow Hit 05'), 'crossbow': ('firing,loose,crossbow1', 'Arrow Hit Rattle'), 'gun': ('steampunk_weapon_gun_shot_026_02', 'punch_general_body_impact_03'), 'throw': ('PARTICLES_WHOOSH_Arrow 01', 'Stab_Punch_Hit_136'), 'flask': ('Whoosh_Cloth_Leather_Fight_174', 'GLASBrk_Glass Break Hit_04'),
     'net': ('ROPE WHOOSH Fast Light 01', 'FLOG Leather Hit Smack 01'), 'machine': ('steampunk_mechanical_mechanism_metal_039_03', 'heavy_metal_impact_metal_plate_medium'), 'song': ('Harp_Glissando_10b', 'Resonant Hit,Chime Accent')}
for w, (a, b) in W.items(): ev('swing-' + w, a, .9 if w in ('bow', 'gun', 'machine', 'song') else .7, -20); ev('land-' + w, b, .7, -13)
for e, f in {'fire': 'Designed Fire - Impacts - Large, ignition 03', 'frost': 'Magic_Spells_Impact_Ice13', 'storm': 'ElectricitySpells_Spell2-002', 'dark': 'Dark Spell Dark Energy Attack', 'spirit': 'Magic_Spells_Impact_Creation20', 'physical': 'Magic_Spells_Impact_Air24'}.items(): ev('land-spell-' + e, f, 1, -14)
for b, f in {'armour': ['Plate_Impact_Hard_02', 'Chainmail_Impact_Hard_03'], 'metal': ['impactMetal_medium_001', 'impactMetal_medium_002'], 'shell': 'carapace_crack_squishy_003', 'spirit': 'SFX_Ghost_Whoosh_Male_10', 'bone': 'picked/hit-bone-1', 'flesh': 'picked/hit-flesh-1', 'stone': 'picked/hit-stone-1', 'plant': 'picked/hit-wood-1', 'slime': 'picked/hit-jelly-1'}.items(): ev('body-' + b, f, .6, -16)
V = {'brute': ('Orc Creature Library/attack_7', 'hit_injured_5'), 'imp': ('HMNBrth_Construction Kit Male Screeching', 'TinyMonster_Pain_199'), 'undead': ('Aggressive Zombie 02', 'Aggressive Zombie 32'),
     'ghost': ('SFX_Ghost_Whoosh_Male_03', 'SFX_Ghost_Whoosh_Female_05'), 'demon': ('Rage Monster 13', 'Monster_Pain_Death_121'), 'beast': ('Werewolf Growl Menacing', 'bear_pain_hurt_groan_01'), 'bird': ('Red Kite Call, Screech', 'bird_crow_call_caw'), 'reptile': ('DRY_Raptor_roar_08', 'snake_hiss_03'), 'dragon': ('Creature_Dragon_Roar_01', 'Dragon Short Huff'),
     'insect': ('MR - Insect Creature Attack VO 02', 'Insectoid Creature Tremble Attack'), 'plant': ('forest_tree_wood_texture_creaking_016', 'creature_wood_texture_crack'), 'slime': ('Jelly,Movement,Gore', 'Borax,Impact,Slime,Gore,Various16'), 'bones': ('Bone Cracking 18', 'Bone Cracking 34'), 'stone': ('Rock_Quick_Drag_On_Rock_029', 'BC0297_stone_impact_041'),
     'machine': ('steampunk_machine_mechanical_texture_heavy_impact_011', 'Steam Blast,Tube or Pipe')}
for v, (a, b) in V.items(): ev(f'voice-{v}-cry', a, 1.5, -15, .06); ev(f'voice-{v}-hurt', b, .9, -18, .06)
def step(x, n):
    """The n-th clean footfall of a walk: its loudest moments, each cut to the quiet before the next."""
    k = 441; e = np.sqrt(np.convolve(x**2, np.ones(k) / k, 'same'))[::k]; got = []; o = e.copy()
    while len(got) < 6 and o.max() > e.max() / 3: i = int(o.argmax()); got.append(i); o[max(0, i - 30):i + 30] = 0
    got = [i for i in got if i > 6 and i < len(e) - 30] or [int(e.argmax())]; i = got[n % len(got)]; return x[max(0, i - 4) * k:(i + 30) * k]
def loop(f, cap, d):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-t', '40', '-i', LIB + f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True); x = lowcut(np.frombuffer(r.stdout, np.float32).astype(float), 60)
    on = np.abs(x) > np.abs(x).max() * .02; x = x[int(on.argmax()):len(x) - int(on[::-1].argmax())]; x = x[int(.3 * SR):] if len(x) > 4 * SR else x
    f_ = min(int(1.2 * SR), len(x) // 4); x = x[:int(cap * SR) + f_]; t = np.linspace(0, 1, f_); y = x[:-f_].copy(); y[:f_] = y[:f_] * np.sqrt(t) + x[-f_:] * np.sqrt(1 - t)
    y *= 10**(d / 20) / max(1e-6, np.sqrt((y**2).mean())); return np.clip(y, -.9, .9)
REDONE = {'swing-gun': 'b'}  # a sound changed after it went live has a new file name: v6-swing-gun-b1.ogg
def out_name(name, i): return f'v6-{name}-{REDONE.get(name, "")}{i}.ogg'
def one(job):
    name, i, t, cap, d, lp = job; p, n = t if isinstance(t, tuple) else (t, None); f = find(p)
    if lp: y = loop(f, cap, d)
    else:
        x = step(load(f), n) if n is not None else take(load(f))[0]
        if name.startswith(('swing-', 'land-', 'step-')) and 'kenney' not in f and 'land-spell' not in name: x = lowcut(x, 180 if name in ('step-gravel', 'step-metal', 'step-sand') else 90)
        if name.startswith(('land-', 'body-', 'shut-', 'step-', 'act-hammer', 'act-chop', 'act-strike')): x = at_peak(x, .03)
        if 'Hawk' in f: x = at_peak(x, .12)
        elif name == 'swing-gun': x = at_peak(x, .03)  # the bang itself, without the hammer's click 0.2 s before it
        elif name.startswith('swing-'): x = at_peak(x, .12)
        if name.startswith('voice-'): x = at_peak(x, .5 if name.endswith('cry') else .2)
        y = level(x)[:int(cap * SR)].copy(); k = min(len(y) // 3, int(.12 * SR)); y[-k:] *= np.linspace(1, 0, k)**2; y = level(y)
    out = out_name(name, i + 1); tmp = LIB + 'picked/.new-' + out
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', '-f', 'ogg', tmp], input=y.astype(np.float32).tobytes(), check=True); os.replace(tmp, LIB + 'picked/' + out)
    e = np.sqrt(np.convolve(y**2, np.ones(441) / 441, 'same')); F = np.abs(np.fft.rfft(y))**2; return name, out, f, round(len(y) / SR, 2), round(int(e.argmax()) / SR, 3), int((F * np.fft.rfftfreq(len(y), 1 / SR)).sum() / F.sum()), round(float(db(np.sqrt((y**2).mean()))), 1)
if __name__ == '__main__':
    only = sys.argv[1:]; jobs = [(k, i, t, c, d, lp) for k, (ts, c, d, v, lp) in S.items() for i, t in enumerate(ts)]
    miss = [];
    for j in jobs:
        try: find(j[2][0] if isinstance(j[2], tuple) else j[2])
        except SystemExit as e: miss.append(f'{j[0]}: {e}')
    if miss: raise SystemExit('\n'.join(miss))
    with ThreadPoolExecutor(3) as ex: out = list(ex.map(one, [j for j in jobs if not only or j[0].startswith(tuple(only))]))
    for o in out: print(f'{o[0]:24}{o[3]:6}s peak {o[4]:6} {o[5]:6}Hz rms {o[6]:6}  {o[2].split("/")[-1][:64]}')
    rows = []
    for k, (ts, c, d, v, lp) in S.items():
        g = 1 if lp else 10**((d + 15) / 20); w = 0 if lp else .06
        rows.append(dict(event=k, file=out_name(k, 1), **({'more': [out_name(k, i + 1) for i in range(1, len(ts))]} if len(ts) > 1 else {}), source=[find(t[0] if isinstance(t, tuple) else t) for t in ts], loop=lp, vary=dict(pitch=[round(1 - v, 2), round(1 + v, 2)], volume=[round(g * (1 - w), 3), round(g * (1 + w), 3)])))
    open(HERE + '/quest.json', 'w').write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n'); print(len(rows), 'events', len(jobs), 'files')
