"""The choices, each a small scene of recordings laid over one another. python3 mix.py -> raw/cut/<slot>-<letter>.ogg, raw/clips.json and a table.
F(file, at, level, from, length, rate): a layer; `file` is a piece of a name in raw/ (the shortest path wins)."""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
import numpy as np
H = Path(__file__).resolve().parent; sys.path.insert(0, glob.glob(str(H.parent / 'E-0610-*'))[0]); import tunes
tunes.V = str(H / 'raw/lib/sound/vsco2-ce') + '/'; Tune, SR, loud = tunes.Tune, tunes.SR, tunes.loud
ALL = sorted((str(p) for p in (H / 'raw').rglob('*') if p.suffix.lower() in ('.wav', '.ogg', '.flac') and 'cut' not in p.parts), key=len); V5 = str(H.parents[1] / 'v5/public/sound') + '/'
@lru_cache(None)
def raw(p):
    f = V5 + p[3:] if p.startswith('v5/') else next((f for f in ALL if p.lower() in f.lower()), None)
    if not f or not os.path.exists(f): raise SystemExit(f'no file for {p!r}')
    return tunes.load(f)
class Mix(Tune):
    def __init__(s): super().__init__(); s.fs = []
    def f(s, p, at=0, v=1.0, start=0, dur=1.0, rate=1.0, out=None): s.fs.append((p, at, v, start, dur, rate, out)); return s
    def boom(s, at, v, f0, dur): s.fs.append(('boom', at, v, f0, dur, 1, None)); return s
    def render(s, end):
        k = int(end * SR); y = super().render(end) if s.n else np.zeros((k, 2))
        for p, at, v, start, dur, rate, out in s.fs:
            if p == 'boom': t = np.arange(int(dur * SR)) / SR; f = np.maximum(30, start * (30 / start)**(t / (dur * .8))); x = (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dur * 6.9))[:, None].repeat(2, 1)
            else:
                x = raw(p)[int(start * SR):int((start + dur * rate) * SR)]; i = np.arange(0, len(x) - 1, rate); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
                x = x / max(loud(x), np.abs(x).max() / 6); a = min(130, len(x)); x[:a] *= np.linspace(0, 1, a)[:, None]
            q = min(len(x), int((out or dur * .4) * SR)); x[-q:] *= (np.linspace(1, 0, q)**1.5)[:, None]
            a = int(at * SR); x = x[:max(0, k - a)] * .3 * v; y[a:a + len(x)] += x
        q = int(min(.4, end * .25) * SR); y[-q:] *= (np.linspace(1, 0, q)**1.4)[:, None]; return y
M = Mix; FL = lambda n: f'bsb/{1786 + n}.flac'; WHOOSH = 'WHSH_Airy-Whoosh Wind Gust 11'
def flap(m, at=0, v=1.0): return m.f(FL(5), at, v, .66, .62)
def many(m, files, every, n, v=.8, swell=.35, rate=1.0):
    for i in range(n): p, a, d = files[i % len(files)]; m.f(p, i * every * (1 + .12 * (i % 3 - 1)), v * (1 - swell + swell * i / (n - 1)), a, d, rate * (1 + .04 * (i % 3 - 1)), .06)
    return m
C = 'kenney-rpg-audio/Audio/'; I = 'kenney-impact-sounds/Audio/'; S = 1.6  # a shake runs until the burst cuts it: 0.62 s at 1 star, 1.42 at 5
def scenes():
    r = []; add = lambda slot, l, note, end, m: r.append((slot, l, note, end, m))
    # ---- the shakes
    add('cloak-shake', 'A', 'a heavy cloth shaken', S, M().f(FL(3), 0, 1, .24, .72, 1, .1).f(FL(3), .62, 1, 1.23, 1.0, 1, .2))
    add('cloak-shake', 'B', 'quick small flutters', S, many(M(), [(C + 'cloth1', .04, .3), (C + 'cloth2', .04, .28), (C + 'cloth4', 0, .3)], .17, 9))
    add('cloak-shake', 'C', 'coarse wool rubbing', S, M().f('ClothMovement24', 0, 1, .06, 1.1, 1, .15).f('ClothMovement24', .95, 1, 1.4, .58))
    add('iron-shake', 'A', 'the bars jolt and rattle', S, M().f('METAL_RATTLING_1', 0, 1, 4.1, S, 1, .3))
    add('iron-shake', 'B', 'loose iron and the lock', S, M().f('LOCK_Metal_shake', 0, 1, 9.62, 1.27, 1, .1).f('LOCK_Metal_shake', 1.1, .9, 2.05, .43).f(FL(3), 0, .35, .24, .72))
    add('iron-shake', 'C', 'thin iron shivering', S, M().f('Chain Link Fence 04', 0, 1, 0, 1.4, 1, .4).f('Chain Link Fence 04', .75, .8, 0, .8))
    add('wood-shake', 'A', 'wooden bars rattle', S, M().f('Wood Rattle 10', 0, .8, 0, .6, 1, .1).f('Wood Rattle 27', .5, .9, 0, .7, 1, .1).f('Wood Rattle 10', 1.05, 1, 0, .55))
    add('wood-shake', 'B', 'wicker creaking', S, M().f('Wood_Creak_Basket', 0, .9, 8.13, .95, 1, .15).f('Wood_Creak_Basket', .8, 1, 17.44, .78))
    add('wood-shake', 'C', 'planks knocking together', S, many(M(), [('Rustles - Pile, Debris 22', .2, .4), (I + 'impactWood_medium_001', 0, .2), ('Rustles - Pile, Debris 22', 0, .4), (I + 'impactWood_medium_003', 0, .2)], .2, 8))
    add('rope-shake', 'A', 'a thick rope groans tight', S, M().f('bsb/3426', 0, 1, 8.9, S, 1.5, .3).f('bsb/3422', .2, .3, .09, .95))
    add('rope-shake', 'B', 'quick tugs on a rope', S, M().f('bsb/3420', 0, .8, .04, .76, 1.1, .15).f('bsb/3422', .5, .9, .09, .7, 1.05, .15).f('bsb/3420', 1.0, 1, .04, .6, 1.2))
    add('rope-shake', 'C', 'leather straps creak', S, M().f('Leather Jacket Creaks 05', 0, 1, 18.4, S, 1, .3))
    add('chain-shake', 'A', 'light links jingle', S, M().f('Jingle_Chain', 0, .9, 8.1, .9, 1, .15).f('Jingle_Chain', .7, 1, 4.75, .9))
    add('chain-shake', 'B', 'heavy links drag and knock', S, M().f('Heavy_Chain-Foley', 0, 1, .2, 1.3, 1, .3).f('Heavy_Chain-Foley', .9, 1, 2.44, .7))
    add('chain-shake', 'C', 'a chain shaken hard', S, M().f('Metal_Movement_Distant_Moderate', 0, 1, .03, S, 1, .3))
    add('bundle-shake', 'A', 'something knocks inside the cloth', S, many(M(), [(C + 'cloth2', .04, .28), (I + 'impactWood_medium_002', 0, .2), (C + 'cloth4', 0, .3), (I + 'impactWood_light_001', 0, .1)], .15, 10))
    add('bundle-shake', 'B', 'a sack shaken', S, M().f('CLOTHFlp', 0, .8, .05, .45).f('shake_clothing_001', .35, .9, .01, .55).f('CLOTHFlp', .8, 1, .05, .45, 1.1).f('shake_clothing_001', 1.1, 1, .01, .5, 1.1))
    add('bundle-shake', 'C', 'cloth, and a magic hum rising', S, many(M(), [(C + 'cloth1', .04, .3), (C + 'cloth2', .04, .28)], .19, 8, .7).f('MAGAngl', 0, .7, .0, S, 1, .1))
    # ---- the bursts: the cloth or the pieces fly at 0
    add('cloak-burst', 'A', 'one big flap, whipped away', 1.5, flap(M()).f(WHOOSH, 0, .55, 1.05, 1.0))
    add('cloak-burst', 'B', 'a sail cracks open', 1.6, M().f('GS sail impact', 0, 1, .08, .6).f(FL(7), .14, .6, .85, .9))
    add('cloak-burst', 'C', 'a fast whoosh, then a flutter', 1.5, M().f('Whoosh_Cloth_Leather', 0, 1, .2, .5).f(FL(8), .16, .7, .5, .95))
    add('cloak-burst', 'D', 'torn off in one pull', 1.4, M().f('CottonRips44', 0, .75, .03, .5).f(FL(4), .08, .9, .5, .5))
    add('iron-burst', 'A', 'the bars crash apart', 2.2, flap(M(), 0, .6).f('Metal_Hit_Crash_199', 0, 1, .1, 1.4).f('bsb/1776', .32, .6, .05, .7))
    add('iron-burst', 'B', 'pieces of iron scatter', 2.2, flap(M(), 0, .6).f(I + 'impactMetal_heavy_001', 0, .8, 0, .34).f('metal_debris_097', .02, 1, 0, 2))
    add('iron-burst', 'C', 'old iron caves in', 2.3, flap(M(), 0, .6).f('dry rusty metal', 0, 1, .5, 2))
    add('iron-burst', 'D', 'clang, and small bits ring down', 2.0, flap(M(), 0, .6).f('v5/v6-shut-metal-1.ogg', 0, .9, 0, .8).f('Pile of Scrap Metal', .06, .9, 1.02, 1.1))
    add('wood-burst', 'A', 'the wooden bars split and fall', 1.8, flap(M(), 0, .55).f('Destruction_Wooden_2', 0, 1, .42, 1.1).f('Dropping_WoodPile', .3, .5, .05, .7))
    add('wood-burst', 'B', 'one clean smash', 1.5, flap(M(), 0, .55).f('Small Wood Pile, Smash', 0, 1, 0, 1.1))
    add('wood-burst', 'C', 'dry sticks snap one by one', 1.8, flap(M(), 0, .55).f('wood_breaking_cracking', 0, 1, .28, .95).f('Dropping_WoodPanel', .25, .6, .05, .9))
    add('wood-burst', 'D', 'a big crash of beams', 1.8, flap(M(), 0, .5).f('WOODCrsh_Designed', 0, 1, .06, 1.4))
    add('rope-burst', 'A', 'a loud snap, the ends whip past', 1.2, M().f('WHIP Snap Crack 05', 0, 1, .13, .4).f('ROPE WHOOSH Fast', .1, .7, 4.68, .3))
    add('rope-burst', 'B', 'three quick snaps', 1.3, M().f('bsb/1300', 0, .8, .17, .12).f('bsb/1299', .1, .85, 1.12, .2).f('bsb/1299', .21, 1, 3.72, .35).f('ROPE WHOOSH Fast', .26, .5, 7.54, .3))
    add('rope-burst', 'C', 'fibres rip, then it lets go', 1.4, M().f('CottonRips13', 0, .8, .06, .26).f('CottonRips74', .13, .9, .82, .45).f('Swoosh_Rope_Whip', .36, .9, .06, .4))
    add('rope-burst', 'D', 'the post cracks and the ropes fly', 1.5, M().f('WOODBrk_Snap09', 0, 1, .58, .5).f('ROPE WHOOSH Fast', .08, .6, 3.09, .3).f(C + 'dropLeather', .55, .5, 0, .3))
    add('chain-burst', 'A', 'a link breaks, the chain falls', 2.0, M().f('Metal_Chain_Hit_10', 0, 1, .03, .7).f('Metal_Dropping_Close', .12, .8, .9, .9))
    add('chain-burst', 'B', 'a heavy clank, big links drop', 1.9, M().f(I + 'impactMetal_heavy_003', 0, 1, 0, .2).f('Heavy_Chain-Foley', .05, 1, 2.44, 1.4))
    add('chain-burst', 'C', 'thrown off onto the floor', 1.6, M().f('v5/v6-land-blade-1.ogg', 0, .6, 0, .3).f('Chain Metal Drop', .04, 1, .19, .5).f('Dog_Chain-Hits', .3, .6, 6.5, .45))
    add('chain-burst', 'D', 'iron strikes iron, then a long rattle', 2.1, M().f('Chain Movement_On Metal', 0, 1, 14.98, 1.1).f('Dog_Chain-Hits', .35, .5, 3.3, .5))
    add('bundle-burst', 'A', 'a flap and a snapped string', 1.4, flap(M()).f('bsb/1300', 0, .6, .17, .12))
    add('bundle-burst', 'B', 'a flap, then a harp glint', 2.0, flap(M()).p('harp', .12, ['A5', 'D6'], .08, .6).p('glock', .28, 'A6', v=.4))
    add('bundle-burst', 'C', 'ripped open', 1.3, M().f('CottonRips74', 0, 1, .02, .6).f(FL(4), .2, .7, .5, .5))
    add('bundle-burst', 'D', 'a flap and a burst of magic', 2.4, flap(M()).f('MAGAngl', 0, .8, .85, 2.2))
    add('veil-burst', 'A', 'a soft cloth slides off', 1.2, M().f('Scrape_Cloth_10', 0, 1, .12, .42).f('FabricMask', .2, .6, .1, .8))
    add('veil-burst', 'B', 'pulled away with a flap', 1.3, M().f('Scrape_Cloth_10', 0, .6, .2, .35).f(FL(6), .1, 1, .38, .7))
    add('veil-burst', 'C', 'pulled away, then a harp glint', 2.0, M().f('Scrape_Cloth_10', 0, .7, .2, .35).f(FL(6), .1, .8, .38, .6).p('harp', .25, ['A5', 'D6'], .08, .6).p('glock', .41, 'A6', v=.4))
    # ---- five stars: laid under the burst, as the treasure chest has it
    add('five', 'A', 'a low boom, like the chest', 1.4, M().boom(0, 1, 170, 1.2))
    add('five', 'B', 'the boom and far thunder', 2.4, M().boom(0, 1, 170, 1.2).f('v5/thunder-1.ogg', 0, .5, 0, 2.2, .85))
    add('five', 'C', 'the boom and a bright cymbal', 2.2, M().boom(0, 1, 170, 1.2).h('cymsoft', 0, .6))
    # ---- the tune of four and a half stars, between the two there are
    d = lambda: tunes.ladder_harp()[3][0]; m = d(); m.p('horn', 1, 'D4 A3 F#4', 1, .55); m.p('horn', 0, 'G4', .48, .5).p('horn', .5, 'A4', .48, .5); add('half', 'A', 'the 4-star tune with horns', 2.8, m)
    m = d(); m.p('glock', 1.25, ['A5', 'D6', 'F#6'], .12, .7).h('swell', 1, .6).h('cymsoft', 1, .4); add('half', 'B', 'the 4-star tune with a cymbal and bells', 2.9, m)
    m = d(); m.p('horn', 0, 'G4', .48, .5).p('horn', .5, 'A4', .48, .5).p('horn', 1, 'D4 A3 F#4', 1.5, .55).p('vln', 1, 'A4 D5 F#5', 1.6, .4).p('vc', 1, 'D3 A3', 1.6, .5).p('fl', 1.4, 'A5', .2, .8).p('fl', 1.6, 'D6', .9, .9).h('swell', 1, .6).h('cymsoft', 1, .4); add('half', 'C', 'the 4-star tune, held longer, with everyone', 3.3, m)
    return r
def write(x):
    slot, l, note, end, m = x; y = m.render(end) if isinstance(m, Mix) else Tune.render(m, end); y *= .178 / loud(y); pk = np.abs(y).max()
    y = np.where(np.abs(y) > .7, np.sign(y) * (.7 + .28 * np.tanh((np.abs(y) - .7) / .28)), y)  # sharp peaks are rounded, so every choice is equally loud
    f = H / f'raw/cut/{slot}-{l}.ogg'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', str(f)], input=y.astype('<f4').tobytes(), check=True)
    e = np.sqrt(np.convolve((y**2).mean(1), np.ones(441) / 441, 'same')); on = e > e.max() * .04
    return f'{slot:13}{l} {end:4.1f}s heard {on.argmax() / SR:.2f}-{(len(on) - on[::-1].argmax()) / SR:.2f} loudest {e.argmax() / SR:.2f} peak before {pk:4.1f} first half {20 * np.log10(loud(y[:len(y) // 2]) / loud(y)):5.1f} dB  {note}'
if __name__ == '__main__':
    os.makedirs(H / 'raw/cut', exist_ok=True); r = scenes()
    with ThreadPoolExecutor(3) as ex: print('\n'.join(ex.map(write, r)))
    json.dump([x[:4] for x in r], open(H / 'raw/clips.json', 'w'))
