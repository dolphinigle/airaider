"""The demo sounds of the system page: first-draft picks by file name, cut and levelled as E-0610's. python3 clips.py -> raw/clips.json"""
import sys, os, json, base64, glob
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(HERE + '/../E-0610*')[0]; sys.path.insert(0, X)
import cut
V = HERE + '/../../v5/public/audio/voice/'
G = {'stone': 'concrete', 'wood': 'wood', 'grass': 'grass', 'snow': 'snow', 'cloth': 'carpet'}
J = {f'step-{g}-{i}': (f'footstep_{k}_00{i}.ogg', .4) for g, k in G.items() for i in range(3)}
J |= {f'step-dirt-{i}': (f'kenney-rpg-audio/Audio/footstep0{n}.ogg', .4) for i, n in enumerate((0, 4, 7))}
J |= {f'step-metal-{i}': (f'Metal Plate Walk Barefoot Male - {i+1}.wav', .4) for i in range(3)}
J |= {'step-mud-0': ('picked/step-mud-1.ogg', .4), 'step-water-0': ('0014_Footsteps_water_puddle_single_splashes', .5)}
J |= {f'now-{g}': (f'picked/step-{g}-1.ogg', .5) for g in ('dirt', 'stone', 'wood', 'snow', 'mud')}
J |= {'act-pry': ('CROWBAR HIT DEBRIS 12', .7), 'act-pick': ('Tinkering Antique Lock', .8), 'act-chisel': ('BIG CHISEL HIT DEBRIS 06', .6), 'act-heave': ('UCnS_BlockedDoor_01_Creaks_09', .9),
 'act-read': ('Antique Books Slow Page Turns 6', .8), 'act-dig': ('rummaging through compact wood', .8), 'act-magic': ('Magic_Spells_CastShort_Push14', 1), 'act-pray': ('impactBell_heavy_001.ogg', 1.2),
 'open-wood': ('DOORCreak_Wooden Door, Opening and Closing 09', 1.1), 'open-stone': ('TOMB Slide Open', 1.6), 'open-machine': ('steampunk_mechanical_mechanism_metal_008', 1.2),
 'shut-wood': ('impactWood_heavy_000.ogg', .4), 'shut-stone': ('BC0297_stone_impact_015', .6), 'shut-machine': ('Rotation,Metal,Crank,Gears', .8),
 'pass': ('picked/pass-1.ogg', 1.5), 'fail': ('picked/fail-1.ogg', 1.2), 'lock': ('picked/lock-open-1.ogg', 1), 'check': ('picked/check-step-1.ogg', .8), 'door': ('picked/door-1.ogg', 1)}
J |= {'body-shell': ('carapace_crack_squishy_003', .6), 'body-armour': ('Plate_Impact_Hard_02', .7), 'body-machine': ('impactMetal_medium_001.ogg', .5), 'body-spirit': ('SFX_Ghost_Whoosh_Male_10', .8),
 'voice-man': ('picked/cry-man-1.ogg', .9), 'voice-monster': ('picked/cry-monster-1.ogg', 1), 'voice-bear': ('bear_pain_hurt_groan_01', 1.2), 'voice-ghost': ('SFX_Ghost_Whoosh_Male_03', 1.2), 'voice-insect': ('MR - Insect Creature Attack VO 02', 1), 'voice-dragon': ('Creature_Dragon_Roar_01', 1.6), 'voice-machine': ('Mechanimal_017', 1), 'voice-slime': ('Slime,Creature,Meat,Blood,Short,Movement,Various13', .8), 'voice-bones': ('Leeks,Break,Bone,Crack', .7)}
VO = '../../airaider/3/v5/public/audio/voice/'  # the game's own recorded voices, by path from the library
VS = {'merc-says': 'by-the-book--man/base', 'merc-orders': 'by-the-book--man/angry', 'guard-yes': 'blunt--man/happy', 'guard-no': 'blunt--man/angry'}
cut.FILES += [VO + v + '.ogg' for v in VS.values()]; J |= {k: (VO + v + '.ogg', 1.2) for k, v in VS.items()}
def one(kv):
    k, (p, cap) = kv; o = cut.make(k, 'A', '', [(p, 0, 0)], cap); return {f: o[f] for f in ('slot', 'env', 'sec', 'peak', 'src', 'b64')}
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: out = list(ex.map(one, J.items()))
    os.makedirs(HERE + '/raw', exist_ok=True); json.dump(out, open(HERE + '/raw/clips.json', 'w'))
    for o in out: print(f"{o['slot']:15}{o['sec']:5}s peak {o['peak']:5} {len(o['b64'])//1024:3}K {os.path.basename(o['src'][0])[:70]}")
    print(len(out), sum(len(o['b64']) for o in out) // 1024, 'KB')
