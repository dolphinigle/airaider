"""Step 6 of B40, the recordings: cut every sound of the list from our own library.  raw/ears/venv/bin/python cut.py NAME... | all | group FILE  -> raw/cut/<pool>/<name>-<n>.ogg + raw/cut/cuts.json
What each sound is made from stands in recipes.py: say (what it should sound like, for the ear model), files (pieces of file names, best first), how (one / loop / now), most (longest take, s), take (cuts set by hand).
One take = one act, starting at once; a loop is the steadiest stretch, its end laid over its start; now = ambience that comes back now and then."""
import json, subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import ears; from ears import H, SR
O = H / 'raw/cut'; DB = lambda x: 20 * np.log10(np.maximum(x, 1e-7))
@lru_cache(None)
def allf(): return ears.files()
NORM = lambda t: __import__('re').sub(r'[^a-z0-9#]+', ' ', t.lower().replace('bigsoundbank', 'bsb'))
@lru_cache(None)
def names(): return [(NORM(str(p).split('/raw/')[-1].split('/audio/')[-1]), p) for p in allf()]
@lru_cache(None)
def pick(k): k = NORM(k.removeprefix('v6/')).strip(); return [p for n, p in names() if k in n]              # a piece of the file name, whatever stands between the words
@lru_cache(24)
def raw(p, ch=1, most=90): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(p), '-t', str(most), '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, ch).astype('f8')
def env(x, h=240): n = len(x) // h; return np.sqrt((x[:n * h].reshape(n, h, -1)**2).mean((1, 2)) + 1e-14)      # 5 ms steps
def level(x): e = np.sort(env(x))[::-1]; return np.sqrt((e[:24]**2).mean()) + 1e-9                              # its loudest 0.12 s
def acts(p, most, whoosh=False):
    """the separate acts in a recording: [(start s, length s, peak dB, how far over the noise dB)]"""
    x = raw(p)
    if len(x) < 2400: return []
    e = env(x); s = np.convolve(e, np.ones(3) / 3, 'same'); d = DB(s); top = d.max(); floor = np.percentile(d, 8); lo = max(top - 40, floor + 6) if len(x) > SR else top - 40; o = []; i = 0; n = len(d); gap = 24 if not whoosh else 30
    while i < n:
        if d[i] <= lo: i += 1; continue
        j = i
        while j < n and (d[j:j + gap] > lo).any(): j += 1
        k = i + int(s[i:j].argmax()); a = i
        if not whoosh and k - i > 24: a = max(i, k - 10); b = a                                        # a long run-in: begin at the blow itself
        while a > i and whoosh is False and s[a - 1] > s[k] * .05 and k - a < 24: a -= 1
        o.append((max(0, a - 1) / 200, min(most, (j - a + 1) / 200), float(d[k]), float(d[k] - max(floor, -70)))); i = j + 1
    return [z for z in o if z[1] > .06 and z[2] > top - 16]
def shape(x, whoosh=False):
    x = x.copy(); q = max(240, int(len(x) * .35)); x[-q:] *= (np.linspace(1, 0, q)**1.5)[:, None]; r = 48 if not whoosh else 480; x[:r] *= np.linspace(0, 1, r)[:, None]; return x
def soft(y): return np.where(np.abs(y) > .7, np.sign(y) * (.7 + .2 * np.tanh((np.abs(y) - .7) / .2)), y)
def enc(y, f, q=5): f.parent.mkdir(parents=True, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(y.shape[1]), '-i', '-', '-c:a', 'libvorbis', '-q:a', str(q), '-ar', '44100', str(f)], input=y.astype('<f4').tobytes(), check=True)
def loud(y): y = y / level(y) * .22; return y * min(1, 1.0 / (np.abs(y).max() + 1e-9))                     # to one loudness, but a click never so far up that it breaks
def one(r):
    """best acts of all candidates, up to `n`, each a different one; scored by the ear model, cleanness and the order of the files"""
    C = []; whoosh = r.get('whoosh', False)
    for i, k in enumerate(r['files']):
        k, *at = k if isinstance(k, tuple) else (k,)
        for p in pick(k)[:4]:
            A = [(at[0], at[1], 0, 40)] if at else sorted(acts(p, r['most'], whoosh), key=lambda z: -z[2] - z[3] / 4)[:8]
            C += [(p, a, d, i, sn, bool(at)) for a, d, _, sn in A if at or d >= r.get('least', 0)]
    if not C: return []
    X = [raw(p)[int(a * SR):int((a + d) * SR)] for p, a, d, *_ in C]; S = ears.ear([np.pad(x[:, 0], (0, 4800)) for x in X]) @ ears.text([r['say']]).T; S = S[:, 0]
    sc = [float(s) + (.5 if set_ else 0) + min(c[4], 40) / 400 - .02 * c[3] for s, c, set_ in zip(S, C, [c[5] for c in C])]; o = []; used = {}; seen = []; best = -9; sd = spread(r['say']); GATE = r.get('gate', 1.3)
    for j in sorted(range(len(C)), key=lambda j: -sc[j]):
        p = C[j][0]
        if used.get(p, 0) >= r.get('each', 2): continue
        if any(q == p and abs(t - C[j][1]) < .1 for q, t in seen) or (o and S[j] < best - GATE * sd): continue       # the same piece twice, or clearly less like it than the best
        seen.append((p, C[j][1])); best = max(best, S[j])
        used[p] = used.get(p, 0) + 1; y = shape(X[j], whoosh); y = band(y, *r['band']) if 'band' in r else y; y = loud(y); pk = np.abs(y).max(); y = soft(y)
        o.append((y, dict(file=p.name, at=round(C[j][1], 2), long=round(C[j][2], 2), ear=round(float(S[j]), 2), clean=round(C[j][4]), peak=round(float(pk), 1))))
        if len(o) == r.get('takes', 3): break
    return o
def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)[:, None]; g = np.ones_like(f); g = g / (1 + (lo / np.maximum(f, 1))**4) if lo else g; g = g / (1 + (f / hi)**4) if hi else g; return np.fft.irfft(np.fft.rfft(x, axis=0) * g, len(x), axis=0)
def loop(r):
    """the steadiest stretch of the best file; the last `k` s laid over the first; short files are repeated with a soft join"""
    want = r['most']; B = None
    for i, k in enumerate(r['files']):
        k, *at = k if isinstance(k, tuple) else (k,)
        for p in pick(k)[:3]:
            x = raw(p, 2)
            if len(x) < 1.5 * SR: continue
            if at: x = x[int(at[0] * SR):int((at[0] + at[1]) * SR)]
            x = x[int(.05 * SR):-int(.05 * SR)]; e = DB(env(x, SR // 10)); Y = []
            for L in {min(len(x) / SR, want + 2), min(len(x) / SR, want / 2 + 1.5), min(len(x) / SR, 3.5)}:      # tenths of a second: how much the loudness moves over half a second
                m = int(L * 10); sm = np.convolve(e, np.ones(5) / 5, 'valid'); st = max(1, len(e) // 60); W = [(float(np.percentile(sm[a:a + m - 4], 95) - np.percentile(sm[a:a + m - 4], 5)), a) for a in range(0, max(1, len(e) - m + 1), st)]; v, a = min(W); Y.append((max(0, v - 6) * .02 + (.22 if L < 5 and want > 6 else .1 if L < 6 else .03 if L < want else 0), v, a, L))
            _, v, a, L = min(Y); y = x[a * SR // 10:a * SR // 10 + int(L * SR)]; v = round(v, 1)
            s = float((ears.ear([y[:, 0] / (np.abs(y).max() + 1e-9)]) @ ears.text([r['say']]).T)[0, 0]); sc = s - .02 * i - min(Y)[0]
            if B is None or sc > B[0]: B = (sc, y, dict(file=p.name, at=a / 10 + (at[0] if at else 0), ear=round(s, 2), moves=round(v, 1)))
    if B is None: return []
    _, y, d = B; k = int(min(2, len(y) / SR / 4) * SR); w = np.linspace(0, 1, k)[:, None]; y = y.copy(); y[:k] = y[:k] * np.sqrt(w) + y[-k:] * np.sqrt(1 - w); y = y[:-k]; y = band(np.concatenate([y, y, y]), 30, 0)[len(y):2 * len(y)]
    rms = np.sqrt((y**2).mean()); y = soft(y * min(.06 / rms, 1.0 / np.abs(y).max())); d |= dict(long=round(len(y) / SR, 1), seam=round(float(np.abs(y[0] - y[-1]).max() / np.sqrt((y**2).mean())), 2)); return [(y, d)]
def piece(k, a, d, v=1.0, at=0.0, rate=1.0, lo=0, hi=0, tail=.35, far=0):
    """a piece of a recording for a mix: from second a, d seconds long, laid at `at`; or a function's own sound"""
    if k == 'boom': t = np.arange(int(d * SR)) / SR; f = np.maximum(34, a * (34 / a)**(t / (d * .7))); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d * 5.5)      # a deep drum with a falling note
    elif callable(k): x = k(d)
    elif k.startswith('note '): x = note(k.split()[1], k.split()[2], d)[:, 0]
    else:
        p = pick(k); assert p, k; SRC.add(p[0].name); x = raw(p[0])[int(a * SR):int((a + d) * SR), 0]
    if rate != 1: i = np.arange(0, len(x) - 1, rate); x = np.interp(i, np.arange(len(x)), x)
    x = x[:, None]; x = band(x, lo, hi) if lo or hi else x; x = room(x, far) if far else x; x = x / level(x) * v; q = max(48, int(len(x) * tail)); x = x.copy(); x[-q:] *= (np.linspace(1, 0, q)**1.6)[:, None]; x[:96] *= np.linspace(0, 1, 96)[:, None]; return int(at * SR), x
def mixed(r):
    """takes laid together from pieces; a loop when r['loop'] says how long it is (what hangs over the end is laid over the start)"""
    o = []
    for T in r['mix']:
        S = [piece(*p) if isinstance(p, tuple) else piece(**p) for p in T]; n = max(a + len(x) for a, x in S); y = np.zeros((n, 1))
        for a, x in S: y[a:a + len(x)] += x
        d = dict(file=' + '.join(dict.fromkeys(str(getattr(q, '__name__', q))[:24] for q in (p['k'] if isinstance(p, dict) else p[0] for p in T))), at=0)
        if r.get('loop'): m = int(r['loop'] * SR); z = np.zeros((m, 1)); [z.__iadd__(np.pad(y[i:i + m], ((0, m - len(y[i:i + m])), (0, 0)))) for i in range(0, n, m)]; y = z; y = soft(y * min(.06 / np.sqrt((y**2).mean()), 1.0 / np.abs(y).max()))
        else: y = soft(loud(y))
        o.append((y, d | dict(long=round(len(y) / SR, 2))))
    return o
def room(x, far, secs=1.6):
    """far off: the highs go, a soft hall comes in; far 0 to 1"""
    n = int(secs * SR); g = np.random.default_rng(3); ir = g.standard_normal(n) * np.exp(-np.arange(n) / SR * 6 / secs); y = np.convolve(x[:, 0], [1])[:]; m = len(y) + n; f = np.fft.irfft(np.fft.rfft(y, m) * np.fft.rfft(ir, m), m); f /= np.abs(f).max() + 1e-9; d = np.pad(y, (0, n)) / (np.abs(y).max() + 1e-9); return band((d * (1 - far) + f * far)[:, None], 0, 7000 - 5200 * far)
def built(r):
    """a loop from layers: ('bed', file, volume, {lo, hi, rate}) runs on; ('syn', function, volume) is made with code; ('now', [files], how many each second or [seconds], volume, {most, rate: (low, high), far, lo, hi, each}) are single acts strewn over it; ('notes', instrument, [(second, note, length)], volume)"""
    import synth; D = r['loop']; n = int(D * SR); y = np.zeros((n, 1)); g = np.random.default_rng(len(r['say'])); names = []
    def lay(x, at, v): a = int(at * SR) % n; x = x[:n]; e = min(len(x), n - a); y[a:a + e] += v * x[:e]; y[:len(x) - e] += v * x[e:]
    for kind, what, *o in r['layers']:
        if kind == 'bed':
            v, k = o[0], (o[1] if len(o) > 1 else {}); T = loop(dict(say=r['say'], files=[what] if not isinstance(what, list) else what, most=D, how='loop')); assert T, what; x = T[0][0].mean(1, keepdims=True); names.append(T[0][1]['file']); SRC.add(T[0][1]['file'])
            if k.get('rate'): i = np.arange(0, len(x) - 1, k['rate']); x = np.interp(i, np.arange(len(x)), x[:, 0])[:, None]
            x = band(x, k.get('lo', 0), k.get('hi', 0)) if k.get('lo') or k.get('hi') else x; q = min(len(x) // 4, SR // 2)
            if len(x) < n:                                                                    # repeat it with a soft join until it fills the loop
                w = np.sqrt(np.linspace(0, 1, q))[:, None]; z = x.copy(); z[:q] *= w; z[-q:] *= w[::-1]; x = np.zeros((n, 1)); c = max(1, round(n / (len(z) - q))); [x.__iadd__(np.roll(np.pad(z[:n], ((0, max(0, n - len(z))), (0, 0))), int(j * n / c), 0)) for j in range(c)]
            x = x[:n]; y += v * x / (np.sqrt((x**2).mean()) + 1e-9) * .06
        elif kind == 'syn': x = what(D)[:n, None]; names.append(what.__name__); y[:len(x)] += o[0] * x / np.sqrt((x**2).mean()) * .06
        elif kind == 'now':
            per, v, k = o[0], o[1], (o[2] if len(o) > 2 else {}); A = []
            for f in what:
                f, *at = f if isinstance(f, tuple) else (f,)
                for p in pick(f)[:3]: A += [(p, at[0], at[1])] if at else [(p, a, d) for a, d, _, _ in sorted(acts(p, k.get('most', 1), k.get('whoosh', False)), key=lambda z: -z[2])[:k.get('each', 6)]]
            assert A, what; names += list(dict.fromkeys(p.name for p, *_ in A)); at = per if isinstance(per, list) else np.sort((np.arange(max(1, int(per * D))) + g.uniform(-.38, .38, max(1, int(per * D)))) / max(1, int(per * D)) * D)
            for t in at:
                p, a, d = A[g.integers(len(A))]; SRC.add(p.name); x = raw(p)[int(a * SR):int((a + d) * SR)]; rt = g.uniform(*k.get('rate', (.94, 1.06))); i = np.arange(0, len(x) - 1, rt); x = shape(np.interp(i, np.arange(len(x)), x[:, 0])[:, None]); x = band(x, k.get('lo', 0), k.get('hi', 0)) if k.get('lo') or k.get('hi') else x; x = x / level(x) * .22; x = room(x, k['far']) if k.get('far') else x; x = x / level(x) * .22; lay(x, t % D, v * g.uniform(*k.get('soft', (.6, 1))))
        elif kind == 'notes': names.append(what); [lay(note(what, m, d), t, o[1] * .3) for t, m, d in o[0]]
    if r.get('far'): m = len(y); z = room(np.concatenate([y, y]), r['far'])[m:2 * m]; y = z
    y = y * .06 / np.sqrt((y**2).mean()); y = soft(y * min(1, 1.0 / np.abs(y).max())); return [(y, dict(file=' + '.join(dict.fromkeys(names))[:200], at=0, long=round(D, 1)))]
SEMI = dict(zip('C C# D D# E F F# G G# A A# B'.split(), range(12))); INST = {'harp': r'KSHarp_([A-G]#?)(\d)', 'flute': r'LDFlute_susvib_([A-G]#?)(\d)', 'horn': r'MOHorn_sus_([A-G]#?)(\d)', 'fiddle': r'VlnEns_susVib_([A-G]#?)(\d)', 'pluck': r'pizzT_([A-G]#?)(\d)'}
def note(inst, m, d):
    """one note of a recorded instrument, from the nearest one recorded"""
    import re, synth
    if inst == 'organ': f = 440 * 2**((MID(m) - 69) / 12); x = synth.tone([f, f * 2, f * 3, f * 4, f * 6], d, amps=[1, .7, .3, .35, .12])[:, None]; q = int(.06 * SR); x[:q] *= np.linspace(0, 1, q)[:, None]; x[-q:] *= np.linspace(1, 0, q)[:, None]; return x / level(x) * .22
    C = [(abs(int(a[2]) * 12 + 12 + SEMI[a[1]] - MID(m)), int(a[2]) * 12 + 12 + SEMI[a[1]], p) for p in allf() for a in [re.match(INST[inst], p.name)] if a]; _, b, p = min(C); SRC.add(p.name); x = raw(p); e = env(x); x = x[int((e > e.max() * .08).argmax() * 240):]; r = 2**((MID(m) - b) / 12); i = np.arange(0, min(len(x) - 1, d * SR * r), r); x = np.interp(i, np.arange(len(x)), x[:, 0])[:, None]; q = int(min(.12, d / 3) * SR); x[-q:] *= np.linspace(1, 0, q)[:, None]; return x / level(x) * .22
def MID(m): return int(m[-1]) * 12 + 12 + SEMI[m[:-1]]
CAL = {}; SRC = set()                                                            # SRC: the recordings that went into the sound being made, for its licence
def spread(say):
    if 'z' not in CAL: CAL['z'] = np.load(ears.R / 'index.npz')['v']
    return float((CAL['z'] @ ears.text([say]).T).std())
def fit(y, say):
    """how far the ear model finds a sound nearer to its text than the library's sounds are on the whole, in their spread: 2 or more is a clear yes"""
    if 'z' not in CAL: CAL['z'] = np.load(ears.R / 'index.npz')['v']
    t = ears.text([say]).T; b = CAL['z'] @ t; s = (ears.ear([y[:, 0] if len(y) > 4800 else np.pad(y[:, 0], (0, 4800))]) @ t)[0, 0]; return round(float((s - b.mean()) / b.std()), 1)
def make(pool, name, r):
    SRC.clear()
    T = built(r) if 'layers' in r else mixed(r) if 'mix' in r else loop(r) if r['how'] == 'loop' else one(r); D = [] ; [d.__setitem__('fit', fit(y, r['say'])) for y, d in T]
    for i, (y, d) in enumerate(T, 1): f = f"{pool}/{name.replace(' ', '-').replace(',', '')}-{i}.ogg"; enc(y, O / f, 4 if r['how'] != 'loop' else 5); D.append(dict(f=f, **d, src=sorted(SRC) if 'layers' in r or 'mix' in r else [d['file']]))
    return D
def again(J):
    """write every single take once more from the place it was cut at, without choosing anew (after a change of the shaping)"""
    for k, v in J.items():
        r = R.get(k, {})
        for d in v:
            if d['loop'] or len(d['src']) != 1 or 'ear' not in d: continue
            p = [p for p in allf() if p.name == d['file']][0]; a = max(0, int((d['at'] - .003) * SR)); y = shape(raw(p)[a:a + int((d['long'] + .003) * SR)], r.get('whoosh', False)); y = band(y, *r['band']) if 'band' in r else y; enc(soft(loud(y)), O / d['f'], 4)
def go(todo, J):
    for k in todo:
        r = R[k]
        if r.get('made'): print(k, 'is made by', r['made']); continue
        try: D = make(*k.split('/', 1), r)
        except Exception as x: D = []; print(f'{k}: {type(x).__name__} {x}'[:200], flush=True)
        J[k] = D; [d.update(say=r['say'], loop=r['how'] == 'loop') for d in D]; print(f"{k:34}{'  NOTHING' if not D else ''}", ' | '.join(f"{d['file'][:38]} @{d['at']} {d['long']}s fit {d['fit']}" for d in D), flush=True)
if __name__ == '__main__':
    import recipes; from recipes import R
    O.mkdir(parents=True, exist_ok=True); f = O / 'cuts.json'; J = json.loads(f.read_text()) if f.exists() else {}; a = sys.argv[1:]
    if a[0] == 'part': W = [k for k in json.loads(open(a[3]).read()) if k in R] if len(a) > 3 else recipes.rest() or list(R); T = {}; go(W[int(a[1])::int(a[2])], T); (O / f'part-{a[1]}.json').write_text(json.dumps(T))
    elif a[0] == 'again': again(J); f.write_text(json.dumps(J, indent=1))
    elif a[0] == 'join': [J.update(json.loads((O / f'part-{i}.json').read_text())) for i in range(int(a[1]))]; J.pop('effect/animal snoring', None); f.write_text(json.dumps(J, indent=1)); print(len(J), 'sounds,', sum(not v for v in J.values()), 'without a recording')
    else:
        if any(x not in R and x not in [k.split('/')[1] for k in R] for x in a): recipes.rest()
        go([k for k in R if k in a or k.split('/')[1] in a], J); f.write_text(json.dumps(J, indent=1))
