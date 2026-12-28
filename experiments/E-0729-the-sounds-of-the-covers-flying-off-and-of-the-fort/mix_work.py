"""The fort's sounds: people at work, a building put up, two new weathers. python3 mix_work.py [work|weather] -> raw/fort/*.ogg, raw/fort.json and a table.
One take = one stroke, heard as the second work picture comes on. Same mixer and level as mix.py."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import mix
from mix import M, C, I, FL, H, SR, WHOOSH, flap, loud, raw
O = H / 'raw/fort'; one = lambda p, a, d, rate=1.0, out=None, v=1.0: M().f(p, 0, v, a, d, rate, out); v5 = lambda n: f'v5/v6-{n}.ogg'
def scenes():
    r = {}; add = lambda w, note, *takes: r.__setitem__(w, (note, takes))   # takes: (seconds, Mix)
    add('work-hammer', 'a hammer on the anvil', (1.0, one('bsb/3589', .12, .95, 1, .6)), (.8, one('bsb/3589', 4.94, .75, 1, .5)), (.7, one('bsb/3589', 7.06, .65, 1, .4)), (.4, one(v5('act-hammer-1'), 0, .35)))
    add('work-nail', 'a hammer on wood', (.35, one('0005_Hammer_on_Wood', .58, .3)), (.35, one('0005_Hammer_on_Wood', 1.04, .3)), (.35, one('0005_Hammer_on_Wood', 2.01, .3)))
    add('work-pick', 'a pick on rock, a little rubble', *[(.9, M().f(I + f'impactMining_00{n}', 0, 1, 0, .5).f(v5('act-chisel-1'), .02, .45, .05, .75, k)) for n, k in ((0, 1), (2, 1.1), (4, .92))])
    add('work-dig', 'a spade in earth', (.8, one(v5('act-dig-1'), 0, .75)), (.95, one('sandy_dirt', .04, .9, 1.1)), (1.0, one('sandy_dirt', .04, .95, .92)))
    add('work-chop', 'an axe in wood', (.4, M().f(v5('act-chop-1'), 0, 1, 0, .25).f(I + 'impactWood_heavy_000', 0, .6, 0, .35)), (.4, M().f(v5('act-chop-2'), 0, 1, 0, .3).f(I + 'impactWood_heavy_002', 0, .7, 0, .35)), (.4, M().f(v5('act-chop-1'), 0, 1, 0, .25, .9).f(I + 'impactWood_heavy_004', 0, .6, 0, .35)))
    add('work-saw', 'a hand saw', *[(1.2, one('bsb/0016', a, 1.15, 1, .35)) for a in (.5, 3.1, 6.0)])
    add('work-scrape', 'an edge drawn over wood or stone', (.85, one('gritty,scrape', .14, .8)), (.45, one('STICK-07', .1, .4)), (.8, one(v5('act-chisel-2'), 0, .75)))
    add('work-grind', 'a hand mill turning', (1.2, one('bsb/0167', .3, 1.15, 1, .35)), (1.2, one('bsb/0834', 11.5, 1.15, 1, .35)), (1.2, one('bsb/0834', 22.4, 1.15, 1, .35)))
    add('work-snip', 'scissors', (.45, M().f('Snips 4', 0, .8, .40, .12).f('Snips 4', .2, 1, 1.29, .12)), (.3, one('Snips 4', 1.29, .15)), (.45, M().f('Snips 4', 0, 1, 2.72, .1).f('Snips 4', .22, .9, 3.03, .1)))
    add('work-slice', 'a knife on a board', (.75, one('bsb/2070', .82, .7)), (.7, one('bsb/2070', 2.40, .65)), (.75, one('bsb/2068', 1.63, .7)))
    add('work-scrub', 'a brush, a broom', (.65, one('bsb/0163', 2.65, .6)), (.65, one('bsb/1961', 1.34, .62)), (.85, one('bsb/0024', 1.47, .8)), (.6, one('bsb/0163', 4.32, .58)))
    add('work-cloth', 'cloth handled', (.4, one(C + 'cloth1', .02, .35)), (.4, one(C + 'cloth4', 0, .35)), (.8, one('ClothMovement24', .06, .75)), (.75, one(FL(3), .24, .7)))
    add('work-thump', 'a soft heavy blow', *[(.45, M().f(I + f'impactSoft_heavy_00{n}', 0, 1, 0, .4).f(C + 'cloth2', 0, .3, .04, .25)) for n in (0, 2, 4)])
    add('work-spar', 'wood knocks wood', (.3, one('STICK HIT-07', .08, .25)), (.3, one('STICK HIT-13', .24, .25)), (.3, one('WOODEN SWORD HIT-11', .04, .22)))
    add('work-blade', 'steel on steel', (.35, one('Knife_Sword_Hit', 0, .28)), (.35, one('Knife_Sword_Hit', .30, .28)), (.6, one('Knife_Sword_Hit', .72, .5)))
    add('work-whip', 'a whip cracks', (.5, one('WHIP Snap Crack 05', .1, .45)), (.5, one('WHIP Snap Crack 05', .1, .45, 1.12)))
    add('work-bow', 'a bow lets go', (.7, one(v5('swing-bow-1'), 0, .65)), (.65, one(v5('swing-bow-1'), 0, .6, 1.1)))
    add('work-gun', 'a gun goes off', (.9, one('v5/shot-gun-1.ogg', 0, .85, .9)), (.9, one('v5/shot-gun-1.ogg', 0, .85, 1.0)))
    add('work-heave', 'something heavy dragged', (1.0, one(v5('act-heave-1'), 0, .95)), (1.2, one(v5('act-heave-2'), 0, 1.15)))
    add('work-crank', 'cogs, a winch, a cart wheel', (.65, one('Rattle,Loop,Short', .08, .6)), (1.1, one('Woody,Grind,Serrated', .3, 1.05, 1, .3)), (.65, one('Rattle,Loop,Short', .96, .6)))
    add('work-chain', 'chains and locks', (.9, one('Jingle_Chain', 8.1, .85)), (.8, one('Jingle_Chain', 4.75, .75)), (.75, one('bsb/0378', 2.89, .7)))
    add('work-pour', 'something poured', (1.2, one(v5('act-pour-1'), 0, 1.15, 1, .3)), (1.2, one(v5('act-pour-2'), 0, 1.15, 1, .3)))
    add('work-splash', 'water splashes', (.85, one('bsb/1529', .05, .8)), (1.1, one('bsb/1531', .01, 1.05)), (1.2, one('bsb/1532', .03, 1.15)))
    add('work-stir', 'a pot bubbles, a spoon knocks', *[(1.3, M().f(v5('room-bubbles-1'), 0, 1, a, 1.25, 1, .4).f('bsb/2956', .3, .3, b, .13)) for a, b in ((.5, .36), (3, .94), (6, 1.52))])
    add('work-fire', 'flames, a sizzle', (.8, one(v5('act-burn-1'), 0, .75)), (1.2, one(v5('act-burn-2'), 0, 1.15)), (1.2, one('Smoldering_Metal', .5, 1.15, 1, .6)))
    add('work-dishes', 'plates and spoons', (.55, one('bsb/1189', 3.94, .5)), (.5, one('bsb/1191', 4.66, .45)), (.35, one('bsb/2956', .35, .3)))
    add('work-glass', 'glass clinks', (.2, one('bsb/0487', .14, .15)), (.2, one('bsb/0487', 2.38, .15)), (1.3, one('bsb/2886', 1.02, 1.2, 1, .8)))
    add('work-coins', 'coins', (.7, one('v5/coins-few-1.ogg', 0, .65)), (.65, one('v5/coins-few-1.ogg', 0, .6, 1.08)))
    add('work-paper', 'a page turned', *[(.85, one(v5(f'act-read-{n}'), 0, .8)) for n in (1, 2, 3)])
    add('work-write', 'a pen on paper', (1.2, one('bsb/0221', 6.34, 1.1)), (1.2, one('bsb/3233', 1.95, 1.15)), (1.2, one('bsb/3234', 1.8, 1.15)))
    add('work-leaves', 'leaves rustle', (.8, one(v5('open-plant-1'), 0, .75)), (.7, one('bsb/2889', 22.1, .65)), (.6, one('bsb/2889', 10.0, .55)))
    add('work-bell', 'a bell', (1.4, one('bsb/0292', .04, 1.3, 1, .9)), (1.4, one('bsb/0479', .01, 1.3, 1, .9)), (1.4, one(v5('act-pray-1'), 0, 1.1, 1, .7)))
    add('work-drum', 'a hand drum', (.45, M().f('bsb/0561', 0, 1, 1.74, .27).f('bsb/0561', .2, .6, .13, .25)), (.35, one('bsb/0561', 3.25, .3)), (.6, one('bsb/2333', .03, .55)))
    add('work-horn', 'a horn blown', (1.1, M().p('horn', 0, 'D4', .8, .8)), (1.1, M().p('horn', 0, 'A3', .22, .7).p('horn', .24, 'D4', .6, .8)))
    add('work-strings', 'a few notes plucked', (1.4, M().p('harp', 0, 'D4').p('harp', .2, 'F#4').p('harp', .4, 'A4')), (1.4, M().p('harp', 0, 'B4').p('harp', .2, 'A4').p('harp', .4, 'F#4')), (1.3, M().p('harp', 0, 'D4 A4 D5', roll=.05)))
    add('work-magic', 'a small spell', (.8, one(v5('act-magic-1'), 0, .75)), (.8, one(v5('act-magic-2'), 0, .75)), (1.3, one('MAGAngl', .85, 1.25, 1.1, .7)))
    add('work-holy', 'a soft holy chime', (1.3, M().p('glock', 0, 'A5', v=.7).p('harp', .02, 'D4 A4', roll=.04, v=.7)), (1.3, M().p('glock', 0, 'D6', v=.7).p('harp', .02, 'F#4 A4', roll=.04, v=.7)))
    # ---- a building put up
    add('build-cloth', 'the drape falls over the place', (.9, M().f(WHOOSH, 0, .6, .8, .6).f(FL(8), .1, 1, .5, .75)))
    saw = lambda a: [('bsb/0016', a, .7, 3.1, .35)]
    add('build-tools', 'hammers and a saw behind the drape', (.9, M().f('0005_Hammer_on_Wood', 0, 1, 1.04, .25).f('0005_Hammer_on_Wood', .24, .8, 1.55, .25).f('bsb/0016', .08, .5, 3.1, .7).f('0005_Hammer_on_Wood', .48, 1, 2.01, .25).f('0005_Hammer_on_Wood', .68, .8, 2.51, .2)))
    add('build-off', 'the drape is blown out and whipped away', (1.4, M().f('GS sail impact', 0, 1, .08, .6).f(FL(5), .12, .8, .66, .62).f(WHOOSH, .1, .4, 1.05, 1.0)))
    add('build-land', 'a floor or a roof lands', (.8, M().f(I + 'impactWood_heavy_001', 0, 1, 0, .4).f(I + 'impactSoft_heavy_001', 0, .8, 0, .5).f('Dropping_WoodPanel', .02, .5, .05, .7)), (.8, M().f(I + 'impactWood_heavy_003', 0, 1, 0, .4).f(I + 'impactSoft_heavy_003', 0, .8, 0, .5).f('Dropping_WoodPile', .02, .4, .05, .7)))
    add('build-earth', 'the earth cracks and bursts', (1.3, M().boom(0, .5, 110, .6).f(v5('act-chisel-1'), 0, .8, 0, .8, .8).f('sandy_dirt', .06, 1, .04, 1.1, .75).f(v5('act-dig-1'), .15, .6, 0, .8)))
    return r
def write(x):
    name, end, m = x; y = m.render(end); y *= min(.178 / loud(y), 1.8 / np.abs(y).max()); pk = np.abs(y).max(); y = np.where(np.abs(y) > .7, np.sign(y) * (.7 + .28 * np.tanh((np.abs(y) - .7) / .28)), y)
    enc(y, O / f'{name}.ogg', 4); e = np.sqrt(np.convolve((y**2).mean(1), np.ones(441) / 441, 'same')); on = e > e.max() * .04
    return f'{name:16}{end:4.2f}s heard {on.argmax() / SR:.2f}-{(len(on) - on[::-1].argmax()) / SR:.2f} loudest {e.argmax() / SR:.2f} peak {pk:4.1f}'
def enc(y, f, q): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', str(q), str(f)], input=y.astype('<f4').tobytes(), check=True)
def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e[e.rindex('I:') + 2:].split()[0])
def weather(x):
    """layers (file, level), each repeated to 43 s, then the last 3 s laid over the first: a loop of 40 s without a seam, at -24 LUFS like the ten there are"""
    name, layers = x; n, k = 43 * SR, 3 * SR; y = np.zeros((n, 2))
    for p, v in layers:
        a = raw(p)[int(.05 * SR):-int(.05 * SR)]; q = int(.5 * SR); z = np.zeros((n + len(a), 2)); i = 0; w = np.linspace(0, 1, q)[:, None]
        a = a / np.sqrt((a**2).mean()); a = a.copy(); a[:q] *= np.sqrt(w); a[-q:] *= np.sqrt(w[::-1])
        while i < n: z[i:i + len(a)] += a; i += len(a) - q
        y += z[q:n + q] * v
    w = np.linspace(0, 1, k)[:, None]; y[:k] = y[:k] * np.sqrt(w) + y[-k:] * np.sqrt(1 - w); y = y[:-k]; y *= .06 / np.sqrt((y**2).mean()); f = O / f'{name}.ogg'
    enc(y, f, 5); y *= 10 ** ((-24 - lufs(f)) / 20); enc(y, f, 5)
    s = np.array([np.sqrt((y[i:i + 3 * SR]**2).mean()) for i in range(0, len(y) - 3 * SR, SR // 2)]); d = 20 * np.log10(s); rms = np.sqrt((y**2).mean()); jump = np.abs(y[0] - y[-1]).max()
    return f'{name:12} {len(y) / SR:.1f}s {lufs(f):.1f} LUFS, 3-second loudness moves {np.percentile(d, 95) - np.percentile(d, 10):.1f} dB (limit 6), peak over average {20 * np.log10(np.abs(y).max() / rms):.1f} dB (limit 24), seam jump {jump / rms:.2f} of average, peak {np.abs(y).max():.2f}'
WX = [('downpour', [('RATH - Rain Hard Loop 08', 1), ('RainLoopHeavy', .6), ('bsb/1450', .4)]), ('blizzard', [('wind_harsh_mountain_02', 1), ('wind_blustery_08', .7)])]
if __name__ == '__main__':
    O.mkdir(parents=True, exist_ok=True); a = sys.argv[1:] or ['work', 'weather']
    with ThreadPoolExecutor(3) as ex:
        if 'work' in a:
            S = scenes(); mix.ALL; print('\n'.join(ex.map(write, [(f'{w}-{n}', *t) for w, (_, ts) in S.items() for n, t in enumerate(ts, 1)])))
            L = lambda m: sorted({p for p, *_ in m.fs if p != 'boom'} | ({'vsco2-ce'} if m.n else set())); json.dump({w: [note, [L(m) for _, m in ts]] for w, (note, ts) in S.items()}, open(H / 'raw/fort.json', 'w'), indent=1)
        if 'weather' in a: print('\n'.join(ex.map(weather, WX)))
