"""The attack demo: weapon and body sounds of the game, one touch of each element for all weapons (A), one for each weapon (B) -> raw/demo.json {name: {b: mp3, p: loudest moment}}.  python3 demo.py"""
import base64, functools, json, pathlib, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; SR = 44100; G = H.parents[1] / 'v6/apps/game/sound'; ALL = [p for p in (H / 'raw/lib').rglob('*') if p.is_file()]
@functools.lru_cache(None)
def raw(k):
    p = G / 'audio' / k[3:] if k.startswith('v6/') else next((p for p in ALL if k.lower() in p.name.lower()), None)
    assert p and p.exists(), k; return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(p), '-t', '40', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float)
def level(x): h = 441; n = len(x) // h; e = np.sort((x[:n * h].reshape(n, h)**2).mean(1))[::-1]; return np.sqrt(e[:12].mean()) + 1e-9      # its loudest 0.12 s
def band(x, lo, hi):
    if not (lo or hi): return x
    f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones(len(f)); g = g / (1 + (lo / np.maximum(f, 1))**4) if lo else g; g = g / (1 + (f / hi)**4) if hi else g; return np.fft.irfft(np.fft.rfft(x) * g, len(x))
def L(k, a, d, v=1.0, at=0.0, rate=1.0, lo=0, hi=0, tail=.5):       # a piece of a recording: from second a, d seconds long, laid at `at`
    if k == 'boom': t = np.arange(int(d * SR)) / SR; f = np.maximum(34, a * (34 / a)**(t / (d * .7))); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d * 5.5)
    else: x = raw(k)[int(a * SR):int((a + d) * SR)]; i = np.arange(0, len(x) - 1, rate); x = band(np.interp(i, np.arange(len(x)), x), lo, hi)
    x = x / level(x) * v; q = int(len(x) * tail); x[-q:] *= np.linspace(1, 0, q)**1.6; x[:88] *= np.linspace(0, 1, 88); return int(at * SR), x
def mix(*S):
    y = np.zeros(max(a + len(x) for a, x in S))
    for a, x in S: y[a:a + len(x)] += x
    y = y / level(y) * .22; return np.tanh(y * 1.1) / 1.1
SS = json.loads((G / 'sounds.json').read_text())
A = {'fire': [mix(L('torch_whoosh_20', .25, .75), L('burn_ice_001', .42, .8, .3, .04)), mix(L('texture_fire_whoosh_003', .62, .8), L('Sizzle_Frying', 6.4, .7, .25, .03))],
 'frost': [mix(L('Ice_smash_light_02', 0, .6), L('GLASMvmt', 1.42, .8, .35, .02)), mix(L('Ice_Impact_Debris_Heavy', .37, .7), L('GLASMvmt', 1.42, .8, .35, .02, 1.15))],
 'lightning': [mix(L('CastShort_Electricity', .07, .7)), mix(L('electric_surge_blast', .48, .7))],
 'dark': [mix(L('Dark_Spell_Life_Tap', .15, 1.0, 1, 0, .8), L('med_dark', .15, .8, .5)), mix(L('MAGEvil', .05, .9), L('med_dark', .15, .8, .4))],
 'spirit': [mix(L('Impact_Creation20', .1, .8), L('Bell_10_b', .06, .9, .5)), mix(L('Light Saturation Crash', .24, .8), L('Bell_10_b', .06, .9, .4, 0, 1.12))]}
B = {('fire', 'sword'): mix(L('torch_whoosh_20', .28, .5, 1, 0, 1.6, 300), L('serrated hot knife', .55, .7, .8, .03)), ('fire', 'spear'): mix(L('hotiron', .05, 1.0), L('torch_whoosh_20', .3, .5, .35)),
 ('fire', 'hammer'): mix(L('Impacts - Large, ignition', 7.36, 1.7, 1, 0, .95), L('boom', 95, .55, .9), L('sm-fire-firewood', 10.1, 1.3, .35, .15)), ('fire', 'whip'): mix(L('Firecracker', 0, .3, 1), L('Firestorm Flamer', 1.5, .8, .6, .02, 1.35)),
 ('fire', 'bow'): mix(L('Dragon_Trap', .6, .9, 1, 0, 1.3, 200), L('burn_ice_001', .42, .8, .35, .05)),
 ('frost', 'sword'): mix(L('dry ice shriek', .14, .45, .45, 0, 1.2), L('Ice_impact_lite', 0, .3), L('GLASMvmt', 1.44, .7, .5, .02, 1.2)), ('frost', 'spear'): mix(L('axe_ice', 0, .25), L('ICE Thin Cracked', 1.32, .9, .7, .03), L('debris_ice', .02, .5, .35, .05)),
 ('frost', 'hammer'): mix(L('block of ice crushed', 1.34, .8, 1, 0, .85), L('Ice_chunk_heavy', 0, .6, .9, 0, .8), L('boom', 85, .45, .8), L('ICE Thin Smashed', .06, 1.0, .4, .1)), ('frost', 'whip'): mix(L('surface cracking, fissure', .33, 1.1, 1, 0, 1.25)),
 ('frost', 'bow'): mix(L('ICE Thin Smashed', .06, .8, 1, 0, 1.2), L('Impact_Ice13', .3, .8, .5)),
 ('lightning', 'sword'): mix(L('CastShort_Electricity', .1, .6, 1, 0, 1.35, 400)), ('lightning', 'spear'): mix(L('BC0235_impact_003', .28, 1.1), L('ELECZap', 0, .3, .5)),
 ('lightning', 'hammer'): mix(L('thunder_strike', .74, 1.7), L('electric_surge_blast', .5, .8, .6), L('boom', 80, .5, .8)), ('lightning', 'whip'): mix(L('ELECZap', 0, .32), L('MagicPack2', 1.24, .8, .8, .02, 1.2)),
 ('lightning', 'bow'): mix(L('ELECTRIC Cast Large', .12, 1.1, 1, 0, 1.25), L('Impact_Electricity25', .15, .9, .4)),
 ('dark', 'sword'): mix(L('Witchery Shiver', 3.15, 1.0, 1, 0, 1.2), L('Dark_Spell_Life_Tap', .2, .6, .6, 0, 1.1)), ('dark', 'spear'): mix(L('Aggressive Whisper', .7, 1.1), L('med_dark', .15, .8, .5)),
 ('dark', 'hammer'): mix(L('LFO Thunder', 1.02, 1.6), L('med_dark', .15, 1.3, .9, 0, .85), L('boom', 65, .7, .8)), ('dark', 'whip'): mix(L('MAGEvil', .05, 1.0, 1, 0, 1.25, 150), L('dark_portal', 2.2, .9, .4, .03)),
 ('dark', 'bow'): mix(L('onslaught-004', 25.55, 1.2, 1, 0, 1.15), L('Dark_Spell_Life_Tap', .2, .7, .5)),
 ('spirit', 'sword'): mix(L('Light Saturation Crash', .24, .9, 1, 0, 1.1)), ('spirit', 'spear'): mix(L('Bell_10_b', .06, 1.0, 1, 0, 1.3), L('Impact_Creation20', .12, .7, .6)),
 ('spirit', 'hammer'): mix(L('impactBell_heavy_000', 0, 1.3, 1, 0, .75), L('Magic Light Spell', .9, 1.3, .55), L('boom', 80, .5, .7)), ('spirit', 'whip'): mix(L('BELL TREE', 1.15, 1.1), L('Impact_Creation20', .12, .6, .4)),
 ('spirit', 'bow'): mix(L('WindChimeKeys', 1.98, 1.0), L('Hit,Chime,Resonant', .05, 1.0, .8))}
V = lambda k, a=0, d=2.5, v=1.0, **o: L('v6/' + SS[k]['files'][0], a, d, v, **o)
LONG = {'fire': mix(L('Firestorm Flamer', 1.2, 1.6, .8, tail=.35), L('Swooshes - Burst', 6.2, 1.7, .7, tail=.4)), 'frost': mix(L('stream_wind_4', 7.6, 1.7, .9, tail=.4), L('Impact_Ice13', .3, 1.0, .5), L('GLASMvmt', 1.3, 1.0, .3, .5)), 'lightning': mix(L('ElectricityLoop33', 1.2, 1.7, 1, tail=.3)),
 'dark': mix(L('dark_portal', 2.0, 1.8, 1, tail=.4), L('Ghost_Whoosh_Male', 1.0, 1.4, .5, .1)), 'spirit': mix(L('Shimmer Loop', 34, 1.7, .5, tail=.4), L('Magic Light Spell', .7, 1.6, 1, tail=.4)), 'none': mix(V('land-spell-physical'), L('Swooshes - Burst', 6.2, 1.2, .3, lo=500))}
STEP = {'air-whistle': mix(L('WHOOSH_Arrow', .16, .5)), 'air-whirr': mix(*[L('HKAP2 Spin', .1, .28, .7 + .1 * i, .13 * i, 1.15) for i in range(4)]), 'air-tumble': mix(*[L('HKAP2 Spin', .1, .3, .8, .2 * i, .75) for i in range(3)]), 'air-fizz': mix(L('Sizzle_Frying', 6.4, .75, 1, lo=2500, tail=.15)), 'air-rush': mix(L('Blast,Watery', .02, .7, 1, hi=1800)), 'air-flutter': mix(*[L('ROPE WHOOSH', .12, .14, .8, .11 * i, 1.1) for i in range(4)]),
 'x-burst': mix(V('bomb', d=1.6)), 'x-bottle': mix(L('bottle_smash_005', .05, 1.0), L('mud_splat_heavy', .08, .6, .5, .02)), 'x-wave': mix(L('Blast,Watery', .15, 1.3), L('boom', 70, .8, .6)), 'x-erupt': mix(L('Designed_7 Rocks', 0, 1.1), L('Collapsed Stone', 14.53, .6, .6, .12), L('boom', 60, .6, .7)),
 'x-swarm': mix(*[L('axe_ice', 0, .14, .6 + .1 * (i % 4), t, 1.5 + .13 * (i % 5), lo=900) for i, t in enumerate((0, .05, .09, .16, .2, .27, .33, .4))]), 'x-splash': mix(L('designed_water_impact', .1, 1.1), L('mud_splat_heavy', .08, .5, .4))}
THUD = lambda v=.8: L('v6/' + SS['land-fists']['files'][0], 0, .35, v)                # the blow itself, the same under all seven
M = {'hammer': mix(THUD(), L('v6/' + SS['land-blunt']['files'][0], 0, .7, .9)), 'staff': mix(THUD(), L('STICK HIT-13', .255, .3, 1)), 'pan': mix(THUD(), L('metalPot1', .09, 1.0, .9)), 'flail': mix(THUD(), L('Metal_Chain_Hit', .04, .8, .8)),
 'book': mix(THUD(.7), L('bookClose', .05, .16, 1, 0, .8)), 'bottle': mix(THUD(.6), L('bottle_smash_005', .05, 1.0, .9)), 'mud': mix(THUD(.6), L('mud_splat_heavy', .08, .7, 1))}
S = json.loads((G / 'sounds.json').read_text()); GAME = [f'{a}-{w}' for a in ('swing', 'land') for w in ('blade', 'axe', 'claws', 'fists', 'spear', 'knife', 'blunt', 'slam', 'whip', 'net', 'bow', 'crossbow', 'gun', 'throw')] + ['land-bite', 'swing-song', 'voice-beast-cry', 'land-spell-physical', 'debuff-mark'] + ['cast-' + c for c in ('fire', 'frost', 'storm', 'dark', 'spirit', 'physical')] + ['body-' + b for b in ('flesh', 'armour', 'bone', 'stone', 'slime', 'plant')] + ['crit']
def out(k, x):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=np.clip(x, -1, 1).astype('f4').tobytes(), capture_output=True, check=True).stdout
    h = 220; e = (x[:len(x) // h * h].reshape(-1, h)**2).mean(1); X = np.abs(np.fft.rfft(x)); c = (X * np.fft.rfftfreq(len(x), 1 / SR)).sum() / X.sum()
    return k, dict(b=base64.b64encode(p).decode(), p=round(float(e.argmax()) * h / SR, 3), d=round(len(x) / SR, 2), c=round(c / 1000, 1))
if __name__ == '__main__':
    J = [(f'B-{e}-{w}', x) for (e, w), x in B.items()] + [(f'L-{k}', x) for k, x in LONG.items()] + list(STEP.items()) + [(f'M-{k}', x) for k, x in M.items()] + [(k, raw('v6/' + S[k]['files'][0]) ) for k in GAME]
    J = [(k, x / level(x) * .22 if k in GAME else x) for k, x in J]
    with ThreadPoolExecutor(3) as ex: D = dict(ex.map(lambda j: out(*j), J))
    (H / 'raw/demo.json').write_text(json.dumps(D)); print(len(D), (H / 'raw/demo.json').stat().st_size // 1024, 'KB')
    for k, v in D.items(): print(f"{k:20} peak {v['p']:.3f}  {v['d']}s  {v['c']}k")
