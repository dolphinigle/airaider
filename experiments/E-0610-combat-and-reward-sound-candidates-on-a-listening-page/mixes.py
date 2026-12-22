"""Round 4 (D-1103 point 1972): small scenes that lay recorded sounds (gongs, clocks, cuffs, paper) under or over the instruments of tunes.py.
python3 mixes.py -> raw/tunes/<slot>-<letter>.wav and raw/mixes.json (slot, letter, note, length). A layer = F(file, at, loudness, from, length, pitch)."""
import glob, json, os, sys, wave
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import numpy as np
from tunes import HERE, OUT, SR, Tune, load, loud
LIB = '/home/irvan/airaider-assets/sound/'
@lru_cache(None)
def raw(pat):
    fs = sorted((f for f in glob.glob(LIB + pat) if '__MACOSX' not in f), key=len)
    if not fs: raise SystemExit(f'no file for {pat!r}')
    return load(fs[0])
class Mix(Tune):
    def __init__(s): super().__init__(); s.fs = []
    def f(s, pat, at, v=1.0, start=0, dur=1.0, rate=1.0, out=None): s.fs.append((pat, at, v, start, dur, rate, out)); return s
    def render(s, end):
        k = int(end * SR); y = super().render(end) if s.n else np.zeros((k, 2))
        for pat, at, v, start, dur, rate, out in s.fs:
            x = raw(pat)[int(max(0, start) * SR):int((start + dur * rate) * SR)]; i = np.arange(0, len(x) - 1, rate); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
            x = x / max(loud(x), np.abs(x).max() / 6); a = min(90, len(x)); x[:a] *= np.linspace(0, 1, a)[:, None]; q = min(len(x), int((out or dur * .5) * SR)); x[-q:] *= (np.linspace(1, 0, q)**1.6)[:, None]
            p = int(at * SR); x = x[:max(0, k - p)] * .6 * v; y[p:p + len(x)] += x
        q = int(min(.5, end * .3) * SR); y[-q:] *= (np.linspace(1, 0, q)**1.5)[:, None]; return y
B = 'bigsoundbank/'; K = 'kenney-*/Audio/'; T = 'vsco2-ce/Percussion/Timpani/'; DOOR = 'sonniss-lib/2020/344*/Exterior Metal Door Gate '
WARM, BIG = (B + '1482.flac', .09), (B + '1483.flac', .13); D5 = 587.33 / 561
def gong(m, at, v=1.0, dur=3.4, rate=D5, which=WARM): return m.f(which[0], at, v, which[1], dur, rate, dur * .75)
def tick(m, at, v=.45, tock=False): return m.f(B + '1567.flac', at, v, 2.34 if tock else 1.02, .16, 1, .08)
def stamp(m, at, v=1.0): return m.f('picked/stamp-1.ogg', at, v, 0, .3)
def cuffs(m, at, v=.8): return m.f(B + '2557.flac', at, v, .2, .8, 1, .2)
def timp(m, at, v=1.0, dur=1.2): return m.f(T + 'Timpani1_Hit*', at, v, .0, dur, 73.4 / 90, dur * .7)
M = lambda: Mix()
def all_mixes():
    r = []; add = lambda slot, l, note, end, m: r.append((slot, l, note, end, m))
    add('week-end', 'A', 'one warm gong', 3.4, gong(M(), 0))
    add('week-end', 'B', 'a deep temple gong', 4.0, timp(gong(M(), 0, 1, 4, D5 / 2, BIG), 0, .35))
    m = M(); [tick(m, i * .4, .5, i % 2) for i in range(4)]; add('week-end', 'C', 'tick, tock, tick, tock, then the gong', 4.4, gong(m, 1.6, 1, 2.8))
    m = M(); ts = [0, .34, .62, .85, 1.03, 1.17, 1.28, 1.37, 1.45]; [tick(m, t, .32 + .03 * i, i % 2) for i, t in enumerate(ts)]; add('week-end', 'D', 'the clock races, then the gong', 4.2, gong(m, 1.56, 1, 2.6))
    m = M(); [tick(m, i * .5, .5, i % 2) for i in range(3)]; add('week-end', 'E', 'a clock ticks and strikes the hour', 4.0, m.f(B + '3360.flac', 1.5, 1, 2.99, 2.5, 880 / 859, 1.8))
    add('week-end', 'F', 'the gong under horns and strings', 3.8, gong(M().p('horn', .12, 'D4 A3', 2, .5).p('vln', .3, 'F#4 A4 D5', 1.9, .4).p('vc', .1, 'D3', 2.2, .7), 0, .8, 3.6))
    add('hire', 'A', 'the bell on the inn counter', 1.4, M().f(B + '2531.ogg', 0, 1, .13, 1.4, 1174.7 / 987, 1))
    add('hire', 'B', 'a toast, glasses touch', 1.0, M().f(B + '2886.flac', 0, 1, .76, .9, 1, .5))
    add('hire', 'C', 'two taps on a shield, a salute', .9, M().f(K + 'impactPlate_light_000.ogg', 0, .8, 0, .3).f(K + 'impactPlate_medium_000.ogg', .2, 1, 0, .6))
    add('hire', 'D', 'drum taps, then a bright brass chord', 1.1, M().h('sn', 0, .35).h('sn', .09, .35).h('snf', .18, .5).p('tpt', .18, 'D5', .5, .7).p('horn', .18, 'A4 F#4', .5, .6).p('tbn', .18, 'D3', .5, .6))
    add('hire', 'E', 'harp running up to a small bell', 1.3, M().p('harp', 0, ['D4', 'A4', 'D5', 'F#5', 'A5'], .06).p('glock', .3, 'D6', v=.6).p('harp', .3, 'D3 A3', v=.6))
    add('hire', 'F', 'boots down, strap tightened, a small bell', 1.1, M().f(K + 'impactPlank_medium_002.ogg', 0, .7, 0, .25).f(K + 'beltHandle1.ogg', .14, .7, 0, .3).p('glock', .36, 'D6', v=.7).p('glock', .44, 'A6', v=.5))
    add('captive', 'A', 'cuffs snap shut', .9, cuffs(M(), 0, 1))
    add('captive', 'B', 'a chain falls, then the cuffs', 1.2, cuffs(M().f('sonniss-lib/2015/Mech*/Chain Metal Drop*', 0, .7, .22, .6), .32, .9))
    add('captive', 'C', 'a barred gate shuts and bolts', 1.3, M().f(DOOR + 'Close, Rattle 2*', 0, 1, 0, 1).f(DOOR + 'Bolt Latch 7*', .6, .7, .02, .5))
    add('captive', 'D', 'a big key turns', 1.0, M().f(B + '0378.ogg', 0, 1, 6.24, .9, 1, .3))
    add('thrall', 'A', 'a shackle hammered shut', 1.3, M().f(B + '3589.flac', 0, .8, .1, .3, .8, .2).f(B + '3589.flac', .3, 1, .1, .8, .8, .7).f(B + '0356.ogg', .5, .4, .0, .6))
    add('thrall', 'B', 'cuffs, then one low drum', 1.5, timp(cuffs(M(), 0, .8), .55, 1, .95))
    add('thrall', 'C', 'a heavy chain drawn tight under a low horn', 1.6, M().f(B + '0359.ogg', 0, .8, 2.2, .8).p('horn', .35, 'D3', .8, .8).p('tbn', .35, 'A2', .8, .5))
    add('thrall', 'D', 'a whip crack, then the chain', 1.1, M().f('sonniss-*/*/*WHIP Snap Crack 05*', 0, .8, .13, .5).f(B + '0360.ogg', .4, .6, .88, .6))
    add('winover', 'A', 'cuffs open, then the harp', 1.4, M().f(B + '2560.flac', 0, .7, .94, .4).p('harp', .34, ['D5', 'A5', 'D6'], .07).p('glock', .48, 'A6', v=.5))
    add('winover', 'B', 'the chain falls away, a warm chord', 1.9, M().f('sonniss-lib/2015/Mech*/Chain Metal Drop*', 0, .7, .22, .6).p('horn', .35, 'D4 F#4', 1, .6).p('vc', .35, 'D3 A3', 1, .7).p('harp', .4, 'D4 F#4 A4 D5', roll=.05, v=.8))
    add('winover', 'C', 'a key turns, two small bells', 1.2, M().f(B + '0378.ogg', 0, .8, 6.24, .45).p('glock', .42, 'D6', v=.8).p('glock', .52, 'A6', v=.8))
    add('winover', 'D', 'two horn notes over strings', 1.6, M().p('horn', 0, 'A3', .28, .7).p('horn', .28, 'D4', .9, .8).p('vln', .28, 'F#4 A4', .9, .5).p('vc', .28, 'D3', .9, .7))
    add('starup', 'A', 'harp and bells climbing', 1.7, M().p('harp', 0, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'], .07).p('glock', .28, ['F#5', 'A5', 'D6'], .07, .6).p('glock', .49, 'F#6', v=.6))
    add('starup', 'B', 'a hammer on the anvil, then a sparkle', 1.6, M().f(B + '3589.flac', 0, .9, .1, .7, 1, .6).p('glock', .28, ['D6', 'F#6', 'A6'], .07, .8).p('harp', .28, 'D4 A4 D5', roll=.04, v=.7))
    add('starup', 'C', 'a bright spell', 1.7, M().f('sonniss-gdc2026/*/MAGAngl*Bright 03*', 0, 1, 0, 1.7))
    add('starup', 'D', 'three brass notes up, a soft cymbal', 1.6, M().p('tpts', 0, ['A4', 'D5'], .13, .7).p('tpt', .26, 'F#5', .8, .7).p('horn', .26, 'A4 D4', .8, .6).p('tbn', .26, 'D3', .8, .5).h('cymsoft', .26, .3))
    U = 'kenney-ui-audio/Audio/'  # Back, again: relatives of the standard button's click (it is this click1), so the two sound like one set
    add('back', 'A', 'the button sound, lower', .2, M().f(U + 'click1.ogg', 0, 1, 0, .12, .7, .02))
    add('back', 'B', 'its duller sibling', .2, M().f(U + 'click2.ogg', 0, 1, 0, .12, 1, .02))
    add('back', 'C', 'the button sound twice, stepping down', .25, M().f(U + 'click1.ogg', 0, .6, 0, .05, 1, .01).f(U + 'click1.ogg', .065, 1, 0, .12, .7, .02))
    add('back', 'D', 'a soft low tap', .2, M().f(U + 'rollover5.ogg', 0, 1, 0, .12, .9, .03))
    add('back', 'E', 'a small tap on wood', .25, M().f(K + 'impactWood_light_001.ogg', 0, 1, 0, .15, .9, .08))
    add('back', 'F', 'a page flicked back', .35, M().f(K + 'bookFlip2.ogg', 0, 1, 0, .3, 1, .1))
    # round 5: a stamp, a crate, a stamp with harp and a pen stroke did not fit
    add('deliver', 'A', 'a sack set down, coins handed over', 1.0, M().f(K + 'dropLeather.ogg', 0, 1, 0, .4).f(K + 'handleCoins.ogg', .26, .8, 0, .6))
    add('deliver', 'B', 'a chest lid shuts and latches', .8, M().f(K + 'doorClose_1.ogg', 0, 1, 0, .4).f(K + 'metalLatch.ogg', .28, .8, 0, .3))
    add('deliver', 'C', 'two quick trumpet notes', .8, M().p('tpts', 0, 'A4', v=.7).p('tpts', .13, 'D5', v=.85).p('horns', .13, 'F#4', v=.6).p('tbn', .13, 'D3', .3, .4))
    add('deliver', 'D', 'a drum tap and a warm horn', 1.0, M().h('snf', 0, .45).p('horn', 0, 'D4 F#4', .5, .8).p('horn', 0, 'A3', .5, .6).p('vcp', 0, 'D3', v=.8))
    add('deliver', 'E', 'plucked strings up to a small bell', 1.0, M().p('pizz', 0, ['D4', 'F#4', 'A4'], .08, .9).p('glock', .24, 'D6', v=.7).p('vcp', .24, 'D3', v=.6))
    add('deliver', 'F', 'a knock, and the door opens', 1.1, M().f(K + 'impactWood_medium_000.ogg', 0, .8, 0, .2).f(K + 'impactWood_medium_001.ogg', .16, .9, 0, .2).f(K + 'doorOpen_1.ogg', .45, .7, 0, .6))
    add('loss', 'A', 'one low bell', 2.8, M().f(B + '2703.flac', 0, 1, .03, 2.8, .37, 2))
    add('loss', 'B', 'two slow low drums', 2.2, timp(timp(M(), 0, .8, 1), .75, 1, 1.4))
    add('loss', 'C', 'a cello falling', 2.4, M().p('vc', 0, 'A3', .5, .8).p('vc', .5, 'F3', .5, .8).p('vc', 1, 'D3', 1.1, .9))
    add('loss', 'D', 'a lone horn', 2.2, M().p('horn', 0, 'D4', .6, .8).p('horn', .6, 'A3', 1.2, .8))
    add('badnews', 'A', 'two dull knocks', .7, M().f(K + 'impactWood_heavy_002.ogg', 0, .8, 0, .3, .85).f(K + 'impactWood_heavy_002.ogg', .2, 1, 0, .4, .75))
    add('badnews', 'B', 'two plucked notes falling', .9, M().p('vcp', 0, 'F3', v=.9).p('vcp', .18, 'D3', v=1))
    add('badnews', 'C', 'a small cracked bell', .9, M().f(K + 'impactBell_heavy_003.ogg', 0, 1, 0, .8))
    add('badnews', 'D', 'two short low horn notes', .8, M().p('horns', 0, 'F3', v=.8).p('horns', .17, 'D3', v=.9))
    add('poster', 'A', 'a sheet pulled off the board', .6, M().f(B + '2798.flac', 0, 1, .28, .5))
    add('poster', 'B', 'paper, then a tap on wood', .6, M().f(B + '2797.flac', 0, .8, .52, .35).f(K + 'impactWood_light_002.ogg', .22, .9, 0, .3))
    add('poster', 'C', 'a pin pushed in', .4, M().f(K + 'impactWood_light_000.ogg', 0, .8, 0, .2).f(K + 'metalClick.ogg', .02, .4, 0, .2))
    add('paper', 'A', 'a newspaper shaken open', 1.0, M().f('sonniss-gdc2026/*/Newspaper Static*', 0, 1, 1.98, .9))
    add('paper', 'B', 'a big sheet unfolding', 1.2, M().f(B + '2796.flac', 0, 1, .92, 1.1))
    add('paper', 'C', 'one page turned', .5, M().f('sonniss-gdc2026/*/Encyclopedia Glossy*', 0, 1, .05, .45))
    return r
def write(slot, l, note, end, m):
    y = m.render(end); y *= .82 / max(np.abs(y).max(), 1e-9)
    with wave.open(f'{OUT}m4-{slot}-{l}.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
    e = np.sqrt(np.convolve((y**2).mean(1), np.ones(441) / 441, 'same')); on = e > e.max() * .03
    return f'{slot:9}{l} {end:4.1f}s  heard {on.argmax() / SR:.2f}-{(len(on) - on[::-1].argmax()) / SR:.2f}  loudest at {e.argmax() / SR:.2f}  crest {.82 / loud(y):4.1f}  {note}'
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); r = all_mixes()
    with ThreadPoolExecutor(4) as ex:
        for l in ex.map(lambda x: write(*x), r): print(l)
    json.dump([x[:4] for x in r], open(HERE + '/raw/mixes.json', 'w'))
