"""The reward tunes, written note by note and played on free recordings of real instruments (VSCO 2 Community Edition, CC0).
Three rarity ladders of six rungs (Common .. Mythic): each rung is the same rising call, longer and with more players. Then prestige and
week's end tunes. Seconds everywhere. python3 tunes.py -> raw/tunes/*.wav + a table (pitch check, length, peak)."""
import glob, os, re, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import numpy as np
V = '/home/irvan/airaider-assets/sound/vsco2-ce/'; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/raw/tunes/'; SR = 44100
NAMES = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; NAMES['Bb'] = 10
def midi(s): m = re.fullmatch(r'([A-G][#b]?)(\d)', s); return NAMES[m[1]] + 12 * (int(m[2]) + 1)
# name: folder, file filter, held (True) or struck, loudness, pan (-1 left .. 1 right)
INST = {
 'harp': ('Strings/Harp', '', False, .9, -.25), 'glock': ('Percussion/Glock', '', False, .34, .3), 'xylo': ('Percussion/Xylo', '', False, .4, .25), 'marimba': ('Percussion/Marimba', '', False, .8, .1),
 'tpt': ('Brass/Trumpet/sus', '', True, .62, .2), 'tpts': ('Brass/Trumpet/stac', '', False, .62, .2), 'horn': ('Brass/F Horn/sus', '', True, .6, -.3), 'horns': ('Brass/F Horn/stac', '', False, .65, -.3), 'tbn': ('Brass/Tenor Trombone/sus', '', True, .5, .35),
 'vln': ('Strings/Violin Section/susVib', '', True, .5, -.35), 'spic': ('Strings/Violin Section/Spic', '', False, .55, -.35), 'pizz': ('Strings/Violin Section/Pizz', '', False, .75, -.3),
 'vc': ('Strings/Cello Section/susvib', '', True, .55, .3), 'vcp': ('Strings/Cello Section/pizzT', '', False, .85, .25), 'fls': ('Woodwinds/Flute/stac', '', False, .55, .05), 'fl': ('Woodwinds/Flute/susvib', '', True, .5, .05)}
HIT = {'swell': 'VSCO 1*/varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc.wav', 'cym': 'VSCO 1*/varMetal/Cymbals/susp/susp_hit_softmall_ff.wav', 'cymsoft': 'VSCO 1*/varMetal/Cymbals/susp/susp_hit_softmall_mp.wav',
 'sn': 'VSCO 1*/drums/snare/drum3_marching/snare3_mp_1.wav', 'snf': 'VSCO 1*/drums/snare/drum3_marching/snare3_f_1.wav', 'belltree': 'Percussion/BellTree_Stroke1*.wav', 'sleigh': 'Percussion/Sleighbells_Hit*rr1*.wav'}
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float)
def loud(x):
    m = (x**2).mean(1); w = min(4410, len(m)); c = np.cumsum(np.r_[0, m]); return np.sqrt(((c[w:] - c[:-w]) / w).max()) + 1e-9
def trim(x, share):
    e = np.sqrt(np.convolve((x**2).mean(1), np.ones(220) / 220, 'same')); i = max(0, int(np.argmax(e > e.max() * share)) - 200); y = x[i:].copy(); y[:200] *= np.linspace(0, 1, 200)[:, None]; return y / loud(y)
def pitch(x, want):
    """The sounding note near the label: the files count octaves differently, and a player is never exactly in tune."""
    a = int(.12 * SR); s = x[a:a + 16384].mean(1)
    if len(s) < 4096: s = x[:16384].mean(1)
    F = np.fft.rfft(s * np.hanning(len(s)), 1 << 17); P = np.abs(F)**2; fr = np.fft.rfftfreq(1 << 17, 1 / SR)
    ac = np.fft.irfft(P); best = []
    for o in (-12, 0, 12, 24):
        f = 440 * 2**((want + o - 69) / 12)
        if f > 4500: continue
        lo, hi = int(SR / f / 1.045), int(SR / f * 1.045) + 2; k = lo + int(ac[lo:hi].argmax()); best.append((ac[k] / ac[0], o))
        # energy at the fundamental and its harmonics
        h = sum(P[(fr > f * n / 1.03) & (fr < f * n * 1.03)].max(initial=0)**.5 for n in (1,)); best[-1] = (best[-1][0], h, o)
    top = max(b[0] for b in best); ok = [b for b in best if b[0] > .8 * top]; o = max(ok, key=lambda b: b[1])[2]
    f = 440 * 2**((want + o - 69) / 12); m = (fr > f / 1.035) & (fr < f * 1.035); g = fr[m][P[m].argmax()]
    return o, 69 + 12 * np.log2(g / 440)
@lru_cache(None)
def bank(name):
    d, _, held, *_ = INST[name]; got = []
    for f in sorted(glob.glob(V + glob.escape(d) + '/*.wav')):
        m = re.search(r'[_]([A-G]#?)(\d)[_.]', os.path.basename(f)); x = trim(load(f), .2 if held else .08); got.append((midi(m[1] + m[2]), x))
    ps = [pitch(x, w) for w, x in got]; off = int(np.median([o for o, _ in ps]))
    out = []
    for (w, x), (o, p) in zip(got, ps): out.append((p if o == off and abs(p - w - off) < .6 else float(w + off), x))
    return off, sorted(out, key=lambda t: t[0])
@lru_cache(None)
def hit(name): return trim(load(sorted(glob.glob(V + HIT[name]))[0]), .02 if name == 'swell' else .08)
class Tune:
    def __init__(s): s.n = []
    def p(s, inst, t, notes, d=.3, v=1.0, roll=0):
        """notes: 'D4 F#4' together (rolled by `roll` s); a list plays one after another, d apart."""
        if isinstance(notes, list):
            for i, x in enumerate(notes):
                if x: s.p(inst, t + i * d, x, d * 1.05, v)
            return s
        for i, x in enumerate(notes.split()): s.n.append((inst, t + i * roll, midi(x), d, v))
        return s
    def h(s, name, t, v=1.0, cut=None): s.n.append((name, t, None, cut, v)); return s
    def render(s, end):
        N = int((end + 1) * SR); y = np.zeros((N, 2))
        for inst, t, m, d, v in s.n:
            if m is None:
                x = hit(inst); g, pan = .5, .1
                if inst == 'swell': i = int(np.convolve((x**2).mean(1), np.ones(2205), 'same').argmax()); t = t - i / SR; # t = where it peaks
                if d: x = x[:int(d * SR)] * np.linspace(1, 0, min(len(x), int(d * SR)))[:, None]
            else:
                _, held, g, pan = INST[inst][1:]; p, x = min(bank(inst)[1], key=lambda b: abs(b[0] - m)); r = 2**((m - p) / 12); idx = np.arange(0, len(x) - 1, r)
                x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
                if held: k = int(d * SR); rel = int(.16 * SR); x = x[:k + rel].copy(); n = min(rel, len(x)); x[-n:] *= (np.linspace(1, 0, n)**1.6)[:, None]
                t -= .035 if held else 0
            a = int(t * SR)
            if a < 0: x = x[-a:]; a = 0
            x = x[:N - a] * g * v; y[a:a + len(x)] += x * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
        rng = np.random.default_rng(7); L = int(1.3 * SR); ir = rng.standard_normal((L, 2)) * np.exp(-np.arange(L) / SR * 5.3)[:, None]; ir[:int(.014 * SR)] = 0  # a small hall
        F = np.fft.rfft(ir, axis=0); f = np.fft.rfftfreq(L, 1 / SR); ir = np.fft.irfft(F * (1 / (1 + (f / 4200)**2) * f**2 / (f**2 + 180**2))[:, None], L, axis=0); ir /= np.sqrt((ir**2).sum(0))
        n = 1 << int(np.ceil(np.log2(N + L))); wet = np.fft.irfft(np.fft.rfft(y, n, axis=0) * np.fft.rfft(ir, n, axis=0), n, axis=0)[:N]
        y = y + wet * .3; k = int(end * SR); y = y[:k]; q = int(min(.6, end * .4) * SR); y[-q:] *= (np.linspace(1, 0, q)**1.5)[:, None]; return y
def ladder_harp():
    a = Tune().p('harp', 0, 'D4')  # point 1980: under Rare a find is a small thing: one soft note, then two; the call starts at Rare
    b = Tune().p('harp', 0, ['A3', 'D4'], .11)
    c = Tune().p('harp', 0, ['A4', 'D5', 'F#5', 'A5', 'D6'], .09).p('harp', .36, 'D3 A3 D4', v=.7).p('glock', .36, 'D6', v=.8).p('vln', .3, 'D4 F#4 A4', .8, .45)
    d = Tune().p('harp', 0, 'G3 D4 G4 B4', roll=.05, v=.8).p('harp', .5, 'A3 E4 A4 C#5', roll=.05, v=.85).p('harp', 1, 'D3 A3 D4 F#4 A4 D5 F#5', roll=.045)
    d.p('fl', 0, 'B5', .45, .8).p('fl', .5, 'C#6', .45, .85).p('fl', 1, 'D6', 1, .9).p('glock', 0, 'B5', v=.6).p('glock', .5, 'C#6', v=.6).p('glock', 1, 'D6 F#6', v=.8, roll=.06)
    for t, ch, bass, l in ((0, 'G4 B4 D5', 'G2', .48), (.5, 'A4 C#5 E5', 'A2', .48), (1, 'A4 D5 F#5', 'D3', 1)): d.p('vln', t, ch, l, .42).p('vc', t, bass, l, .6)
    def grand(t0, T, vb):
        for i, (t, ch, bass, hp, mel) in enumerate(((0, 'F4 Bb4 D5', 'Bb2', 'Bb2 F3 Bb3 D4 F4 Bb4', ['D5', 'F5']), (.62, 'G4 C5 E5', 'C3', 'C3 G3 C4 E4 G4 C5', ['E5', 'G5']))):
            T.p('vln', t0 + t, ch, .6, .55 * vb).p('vc', t0 + t, bass, .6, .8).p('harp', t0 + t, hp, roll=.045, v=.85).p('horn', t0 + t, ch.split()[0], .58, .6).p('fl', t0 + t, [m.replace('5', '6') if m == 'G5' and 0 else m for m in mel], .31, .9).p('glock', t0 + t, mel, .31, .6)
        t = t0 + 1.24; T.p('fl', t, ['F#5', 'A5'], .2, .9).p('glock', t, ['F#5', 'A5', 'D6'], .2, .75).p('fl', t + .4, 'D6', 1.3, 1)
        T.p('vln', t, 'A4 D5 F#5', 1.7, .65 * vb).p('vc', t, 'D3 A3', 1.7, .7).p('horn', t, 'D4 A3 F#4', 1.7, .55).p('harp', t, 'D3 A3 D4 F#4 A4 D5 F#5 A5 D6', roll=.045)
        T.h('swell', t, .7).h('cymsoft', t, .45); return t
    e = Tune(); t = grand(0, e, 1); e.h('belltree', t + .45, .28)
    f = Tune(); t = grand(0, f, 1)
    u = t + 1.05
    for i, (dt, ch, bass, l) in enumerate(((0, 'G4 B4 D5', 'G2', .42), (.44, 'A4 C#5 E5', 'A2', .42), (.88, 'A4 D5 F#5 A5', 'D3', 1.8))): f.p('vln', u + dt, ch, l, .7).p('vc', u + dt, bass, l, .85).p('horn', u + dt, ch.split()[0], l, .7).p('tpt', u + dt, ch.split()[2 if i < 2 else 1], l, .45).p('harp', u + dt, ch + ' ' + 'D6', roll=.04, v=.9)
    f.p('glock', u, ['B5', 'D6', 'C#6', 'E6'], .22, .7).p('glock', u + .88, 'F#6 A6 D7', roll=.09, v=.8).p('fl', u, ['B5', 'C#6'], .44, .9).p('fl', u + .88, 'D6', 1.6, 1).h('swell', u + .88, .9).h('cym', u + .88, .55).h('belltree', u + 1.1, .32)
    return [(a, .6), (b, .7), (c, 1.7), (d, 2.7), (e, 3.7), (f, 5.4)]
def ladder_brass():
    q = .115
    a = Tune().p('horns', 0, ['A3', 'D4'], .13, .9).p('vcp', .13, 'D3', v=.7)
    b = Tune().p('horns', 0, ['A3', 'D4', 'F#4'], .13).p('vcp', 0, ['A2', None, 'D3'], .13, .8).p('tpts', .26, 'F#4', v=.45)
    c = Tune().p('tpts', 0, ['D4', 'D4', 'D4'], q, .75).p('tpt', 3 * q, 'A4', .6, .8).p('horn', 3 * q, 'D4 F#4', .6, .7).p('vc', 3 * q, 'D3', .6, .7).p('vcp', 3 * q, 'D2', v=.8)
    for i in range(4): c.h('sn', i * q, .35 if i < 3 else .6)
    d = Tune().p('tpts', 0, ['A4', 'A4', 'A4'], q, .75).p('tpt', 3 * q, 'D5', .3, .85).p('tpt', 6 * q, 'E5', .3, .85).p('tpt', 9 * q, 'F#5', 1.1, .95)
    for t, ch, bass, l in ((3, 'F#4 A4', 'D3', .32), (6, 'G4 C#5', 'A2', .32), (9, 'A4 D5', 'D3', 1.1)): d.p('horn', t * q, ch.replace('A4', 'A3').replace('C#5', 'C#4').replace('D5', 'D4'), l, .75).p('tbn', t * q, bass, l, .8).p('vc', t * q, bass, l, .6)
    for i in range(10): d.h('snf' if i % 3 == 0 else 'sn', i * q, .5 if i % 3 == 0 else .3)
    d.h('swell', 9 * q, .55).h('cymsoft', 9 * q, .5)
    def grand(T, last):
        T.p('tpts', 0, ['A4', 'A4', 'A4'], q, .8)
        for t, mel, ch, bass, l in ((3, 'D5', 'A3 F#4', 'D3', .66), (9, 'F5', 'Bb3 D4', 'Bb2', .32), (12, 'G5', 'C4 E4', 'C3', .32), (15, 'A5', 'A3 D4 F#4', 'D3', last)):
            T.p('tpt', t * q, mel, l, .95).p('horn', t * q, ch, l, .8).p('tbn', t * q, bass, l, .9).p('vc', t * q, bass, l, .7).p('vln', t * q, mel, l, .45)
        T.p('tpts', 7 * q, ['D5', 'E5'], q, .8)
        for i in range(16): T.h('snf' if i % 3 == 0 else 'sn', i * q, .5 if i % 3 == 0 else .28)
        T.h('swell', 15 * q, .85).h('cym', 15 * q, .6); return 15 * q
    e = Tune(); t = grand(e, 1.5); e.p('glock', t, 'D6 F#6 A6', roll=.07, v=.6).p('tpt', t, 'F#5', 1.5, .5)
    f = Tune(); t = grand(f, .62); u = t + 6 * q
    f.p('tpts', u, ['A5', 'A5', 'A5'], q, .7)
    for k, mel, ch, bass, l in ((3, 'B5', 'B3 D4 G4', 'G2', .62), (9, 'A5', 'C#4 E4 A4', 'A2', .62), (15, 'A5', 'D4 F#4 A4', 'D3', 1.9)): f.p('tpt', u + k * q, mel, l, .9).p('tpt', u + k * q, {'B5': 'D5'}.get(mel, 'E5' if k == 9 else 'F#5'), l, .6).p('horn', u + k * q, ch, l, .8).p('tbn', u + k * q, bass, l, .95).p('vc', u + k * q, bass, l, .8).p('vln', u + k * q, 'D5' if k != 9 else 'E5', l, .5)
    for i in range(16): f.h('snf' if i % 3 == 0 else 'sn', u + i * q, .55 if i % 3 == 0 else .3)
    z = u + 15 * q; f.p('vln', z, 'D6 A5', 1.9, .5).p('glock', z, 'D6 F#6 A6 D7', roll=.07, v=.7).h('swell', z, 1).h('cym', z, .8)
    return [(a, .8), (b, 1.0), (c, 1.5), (d, 2.7), (e, 3.8), (f, 6.0)]
def ladder_band():
    q = .135
    a = Tune().p('pizz', 0, ['D5', 'A5'], .12)
    b = Tune().p('pizz', 0, ['A4', 'D5', 'F#5'], .12).p('fls', .24, 'F#5', v=.7).p('vcp', .24, 'D3', v=.7)
    c = Tune().p('fls', 0, ['D5', 'E5', 'F#5', 'A5'], .11, .85).p('fl', .44, 'D6', .5, .85).p('vcp', 0, 'D3').p('pizz', .22, 'A4 D5', v=.6).p('pizz', .44, 'F#4 A4 D5', v=.9, roll=.02).p('vcp', .44, 'D2')
    def bar(T, t, bass, ch, mel, xy=0):
        T.p('vcp', t, bass, v=.95).p('pizz', t + 2 * q, ch, v=.6).p('vcp', t + 3 * q, bass, v=.75).p('pizz', t + 5 * q, ch, v=.6).p('fls', t, mel, q, .95)
        if xy: T.p('xylo', t, mel, q, .55).p('spic', t, [m and m.replace('6', '5') for m in mel], q, .45)
        for i in (0, 3): T.h('sleigh', t + i * q, .22)
    def fin(T, t, l, xy=0):
        T.p('fl', t, 'D6', l, .9).p('pizz', t, 'A4 D5 F#5', v=1, roll=.015).p('vcp', t, 'D2 D3', v=1).p('vln', t, 'A4 F#5', l, .45).h('sleigh', t, .4)
        if xy: T.p('xylo', t, 'D6', v=.6).p('harp', t, 'D4 F#4 A4 D5 F#5 A5 D6', roll=.035, v=.7)
    d = Tune(); bar(d, 0, 'G2', 'B4 D5', ['B5', None, 'A5', 'G5', 'A5', 'B5']); bar(d, 6 * q, 'A2', 'C#5 E5', ['C#6', None, 'B5', 'A5', 'B5', 'C#6']); fin(d, 12 * q, .8)
    M = [('D3', 'A4 D5', ['F#5', None, 'G5', 'A5', None, 'D6']), ('G2', 'B4 D5', ['B5', None, 'D6', 'A5', 'F#5', 'D5']), ('A2', 'C#5 E5', ['E5', 'F#5', 'G5', 'A5', 'B5', 'C#6'])]
    e = Tune(); [bar(e, i * 6 * q, *m, 1) for i, m in enumerate(M)]; fin(e, 18 * q, 1.1, 1)
    f = Tune(); B = [M[0], M[1], ('A2', 'C#5 E5', ['E5', None, 'A5', 'G5', 'F#5', 'E5']), ('D3', 'A4 D5', ['F#5', None, 'G5', 'A5', None, 'D6']), ('G2', 'B4 D5', ['B5', 'C#6', 'D6', 'E6', 'D6', 'B5']), ('A2', 'C#5 E5', ['A5', 'B5', 'C#6', 'E6', None, 'C#6'])]
    [bar(f, i * 6 * q, *m, i >= 3) for i, m in enumerate(B)]
    for i in (3, 4, 5): f.p('horn', i * 6 * q, {3: 'F#4 A4', 4: 'G4 B4', 5: 'E4 A4'}[i], 5 * q, .5)
    fin(f, 36 * q, 1.4, 1); f.h('swell', 36 * q, .6).h('cymsoft', 36 * q, .4).p('horn', 36 * q, 'D4 F#4', 1.3, .55)
    return [(a, .8), (b, .9), (c, 1.4), (d, 2.9), (e, 4.0), (f, 6.8)]
def ladder_mallet():
    a = Tune().p('marimba', 0, ['D4', 'A4'], .1)
    b = Tune().p('marimba', 0, ['A4', 'D5', 'F#5'], .09).p('glock', .18, 'F#6', v=.6)
    c = Tune().p('marimba', 0, ['D4', 'F#4', 'A4', 'D5'], .08).p('xylo', .32, 'F#5', v=.8).p('marimba', .32, 'D3 A4', v=.8).p('glock', .32, 'A6', v=.6)
    def ch(T, t, bass, up, top, g=1): T.p('marimba', t, bass + ' ' + up, v=.9, roll=.012).p('xylo', t, top, v=.7).p('glock', t, top.replace('6', '7').replace('5', '6'), v=.6 * g)
    d = Tune(); ch(d, 0, 'G3', 'B4 D5', 'B5'); ch(d, .2, 'A3', 'C#5 E5', 'C#6'); ch(d, .4, 'D3', 'A4 D5 F#5', 'D6'); d.p('glock', .55, ['A6', 'D7'], .1, .55)
    e = Tune(); ch(e, 0, 'Bb3', 'D5 F5', 'Bb5'.replace('Bb', 'A#')); ch(e, .26, 'C4', 'E5 G5', 'C6'); e.p('marimba', .52, ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5'], .055, .8); ch(e, .85, 'D3', 'A4 D5 F#5 A5', 'D6'); e.p('glock', 1, ['F#6', 'A6', 'D7'], .09, .6).h('cymsoft', .85, .25)
    f = Tune(); f.n = [x for x in e.n if x[1] < .86]; ch(f, 1.2, 'G3', 'B4 D5 G5', 'B5'); ch(f, 1.42, 'A3', 'C#5 E5 A5', 'C#6'); f.p('marimba', 1.64, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], .05, .85).p('xylo', 1.64, ['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6'], .05, .5); ch(f, 1.95, 'D3', 'A4 D5 F#5 A5', 'D6'); f.p('glock', 2.1, ['F#6', 'A6', 'D7', 'A6', 'D7'], .09, .6).h('swell', 1.95, .5).h('cymsoft', 1.95, .4).h('belltree', 2.1, .2)
    return [(a, .7), (b, .8), (c, 1.1), (d, 1.6), (e, 2.2), (f, 3.3)]
def others():
    q = .16; r = {}
    t = Tune()  # a company march: two answers and a hold
    for i, (k, mel, ch, bass, l) in enumerate(((0, 'D5', 'F#4 A4', 'D3', 2.6), (3, 'D5', 'F#4 A4', 'D3', .9), (4, 'E5', 'G4 A4', 'A2', 1.6), (6, 'F#5', 'A4 D5', 'D3', 1.7), (8, 'G5', 'B4 D5', 'G2', 2.6), (11, 'F#5', 'B4 D5', 'G2', .9), (12, 'E5', 'A4 C#5', 'A2', 2.6), (15, 'C#5', 'A4', 'A2', .9), (16, 'D5', 'F#4 A4', 'D3', 9))):
        d = l * q; t.p('tpt', k * q, mel, d, .9).p('horn', k * q, ch, d, .65).p('tbn', k * q, bass, d, .8).p('vln', k * q, mel, d, .5).p('vc', k * q, bass, d, .6)
    for i in range(17): t.h('snf' if i % 4 == 0 else 'sn', i * q, .55 if i % 4 == 0 else .25)
    t.p('tpts', 16 * q + .5, ['D5', 'D5', 'D5'], .11, .6).p('tpt', 16 * q + .83, 'F#5 A5', .75, .8).h('swell', 16 * q, .7).h('cym', 16 * q, .5).p('glock', 16 * q + .83, 'D6 F#6 A6', roll=.06, v=.7); r['prestige-A'] = (t, 5.0)
    t = Tune(); q = .125; bars = [('D3', 'A4 D5', ['D5', 'F#5', 'A5', 'D6', 'A5', 'F#5']), ('G2', 'B4 D5', ['G5', 'B5', 'D6', 'B5', 'G5', 'B5']), ('A2', 'C#5 E5', ['A5', 'C#6', 'E6', 'C#6', 'B5', 'C#6']), ('D3', 'A4 D5', ['D6', None, 'A5', 'F#5', 'G5', 'A5']), ('G2', 'B4 D5', ['B5', None, 'D6', 'E6', 'D6', 'B5']), ('A2', 'C#5 E5', ['C#6', None, 'E6', 'A5', 'B5', 'C#6'])]
    for i, (bass, ch, mel) in enumerate(bars):
        b = i * 6 * q; t.p('vcp', b, bass, v=1).p('vcp', b + 3 * q, bass, v=.8).p('pizz', b + 2 * q, ch, v=.65).p('pizz', b + 5 * q, ch, v=.65).p('fls', b, mel, q, .95).p('spic', b, [m and m.replace('6', '5') for m in mel], q, .5).h('sleigh', b, .25).h('sleigh', b + 3 * q, .2)
        if i > 2: t.p('xylo', b, mel, q, .45)
    b = 36 * q; t.p('fl', b, 'D6', 1, .9).p('vln', b, 'A4 D5 F#5', 1, .6).p('vcp', b, 'D2 D3').p('pizz', b, 'A4 D5 F#5', v=1).p('harp', b, 'D4 F#4 A4 D5 F#5 A5 D6', roll=.035).h('sleigh', b, .45); r['prestige-B'] = (t, 6.1)
    t = Tune()  # a warm hall: strings and harp
    for k, mel, ch, bass, l in ((0, 'F#5', 'A4 D5', 'D3', .66), (.7, 'A5', 'B4 D5', 'G2', .66), (1.4, 'G5', 'Bb4 D5', 'G2', .66), (2.1, 'E5', 'A4 C#5', 'A2', .66), (2.8, 'F#5', 'A4 D5', 'D3', 1.9)):
        t.p('vln', k, mel + ' ' + ch, l, .6).p('vc', k, bass, l, .9).p('horn', k, ch.split()[0].replace('4', '3') if l > 1 else ch.split()[0], l, .45).p('harp', k, bass + ' ' + ch.replace('5', '4').replace('A4', 'A3').replace('B4', 'B3').replace('Bb4', 'Bb3') + ' ' + ch + ' ' + mel, roll=.055, v=.8).p('glock', k, mel, v=.5)
    t.p('fl', 2.8, ['A5', 'D6'], .35, .8).p('fl', 3.5, 'F#6', 1.1, .7).p('glock', 3.15, ['D6', 'F#6'], .35, .6).h('swell', 2.8, .55); r['prestige-C'] = (t, 5.2)
    t = Tune().p('harp', 0, ['A5', 'F#5', 'D5', 'A4'], .17, .8).p('harp', .68, 'D3 A3 D4 F#4', roll=.05, v=.8).p('vc', .6, 'D3', 1.1, .5).p('vln', .6, 'F#4 A4', 1.1, .3); r['week-end-A'] = (t, 2.4)
    t = Tune().p('fl', 0, 'A5', .33, .7).p('fl', .35, 'G5', .16, .65).p('fl', .52, 'F#5', .33, .7).p('fl', .87, 'E5', .3, .65).p('fl', 1.2, 'D5', .9, .7).p('harp', 0, 'D4 A4', v=.6).p('harp', .52, 'G3 D4', v=.6).p('harp', .87, 'A3 C#4', v=.55).p('harp', 1.2, 'D3 A3 F#4', roll=.05, v=.7); r['week-end-B'] = (t, 2.6)
    t = Tune().p('marimba', 0, ['F#4', 'E4', 'D4'], .16, .8).p('marimba', .32, 'D3 A3', v=.7); r['week-end-C'] = (t, 1.2)
    # round 3: the designer picked the harp ladder, the brass march and hand-made sounds; the first week's end tunes did not fit
    t = Tune().p('horn', 0, 'A3', .32, .75).p('horn', .36, 'D4', .32, .8).p('horn', .72, 'F#4 D4', 1.5, .85).p('horn', .72, 'A3', 1.5, .6).p('vc', .68, 'D3', 1.5, .8).p('tbn', .72, 'D3', 1.4, .45).p('vln', .9, 'A4', 1.2, .3); r['week-end-D'] = (t, 3.0)
    t = Tune()
    for k, ch, bass, l in ((0, 'G4 B4 D5', 'G2', .55), (.58, 'G4 A4 E5', 'A2', .55), (1.16, 'F#4 A4 D5', 'D3', 1.3)): t.p('vln', k, ch, l, .6).p('vc', k, bass, l, .85).p('harp', k, bass + ' ' + ch, roll=.05, v=.7)
    t.p('harp', 1.42, ['A5', 'D6'], .14, .7).p('glock', 1.56, 'D6', v=.4); r['week-end-E'] = (t, 3.0)
    t = Tune().h('swell', .95, .55).h('cymsoft', .95, .3).p('harp', .25, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], .085, .8).p('vln', .92, 'D4 F#4 A4 D5', 1.2, .6).p('vc', .92, 'D3', 1.2, .9).p('horn', .95, 'D4 A3', 1.2, .55); r['week-end-F'] = (t, 2.8)
    t = Tune().p('tpts', 0, ['A4', 'A4'], .1, .6).p('tpt', .2, 'D5', .6, .75).p('horn', .2, 'F#4 A3', .6, .65).p('tbn', .2, 'D3', .55, .6).h('sn', 0, .3).h('sn', .1, .3).h('snf', .2, .5); r['week-end-G'] = (t, 1.5)
    r['assign-E'] = (Tune().p('harp', 0, ['D4', 'A4'], .08, .9), .6); r['assign-F'] = (Tune().p('marimba', 0, 'D4', v=.9).p('marimba', .08, 'A4', v=.7), .45)
    r['relic-C'] = (Tune().p('harp', 0, ['D5', 'A5', 'D6'], .07).p('glock', .14, 'A6', v=.5), 1.0); r['relic-D'] = (Tune().p('glock', 0, 'D6', v=.8).p('glock', .09, 'A6', v=.8), .9)
    r['hire-C'] = (Tune().p('horns', 0, ['A3', 'D4'], .13, .9).p('horn', .13, 'F#4 D4', .45, .6).p('vcp', .13, 'D3', v=.8).h('snf', .13, .35), 1.0)
    r['hire-D'] = (Tune().p('harp', 0, ['D4', 'F#4', 'A4', 'D5'], .07).p('horn', .2, 'D4 A3', .6, .5).p('vcp', .21, 'D3', v=.6), 1.2)
    return r
def write(name, tune, end):
    y = tune.render(end); y *= .82 / max(np.abs(y).max(), 1e-9)
    with wave.open(OUT + name + '.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
    m = y.mean(1); s = m[-int(.75 * end * SR * .8):] if end < 1.6 else m[int((end - 1.5) * SR):int((end - .6) * SR)]; P = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17))**2; fr = np.fft.rfftfreq(1 << 17, 1 / SR); ch = np.zeros(12)
    for f, p in zip(fr, P):
        if 70 < f < 2100: ch[int(round(69 + 12 * np.log2(f / 440))) % 12] += p
    N = 'C C# D D# E F F# G G# A A# B'.split(); o = ch.argsort()[::-1][:4]
    return f"{name:18}{end:5.1f}s crest {.82 / loud(y):4.1f}  end chord " + ' '.join(f'{N[i]}:{ch[i] / ch.sum():.2f}' for i in o)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        for n, (off, b) in zip(INST, ex.map(bank, INST)): print(f'{n:8} octave label {off:+d}  range {b[0][0]:.0f}..{b[-1][0]:.0f}  worst tuning {max(abs(p - round(p)) for p, _ in b) * 100:.0f} cents, {len(b)} notes')
        jobs = [(f'loot-{k}-{i + 1}', *x) for k, fn in (('A', ladder_harp), ('B', ladder_brass), ('C', ladder_band), ('D', ladder_mallet)) for i, x in enumerate(fn())] + [(k, *v) for k, v in others().items()]
        for l in ex.map(lambda j: write(*j), jobs): print(l)
