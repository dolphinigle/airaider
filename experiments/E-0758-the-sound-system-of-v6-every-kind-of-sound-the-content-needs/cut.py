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
def pick(k): return [p for p in allf() if k.lower() in str(p).lower().split('/raw/')[-1].split('/audio/')[-1]]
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
def soft(y): return np.where(np.abs(y) > .7, np.sign(y) * (.7 + .28 * np.tanh((np.abs(y) - .7) / .28)), y)
def enc(y, f, q=5): f.parent.mkdir(parents=True, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(y.shape[1]), '-i', '-', '-c:a', 'libvorbis', '-q:a', str(q), '-ar', '44100', str(f)], input=y.astype('<f4').tobytes(), check=True)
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
    sc = [float(s) + (.5 if set_ else 0) + min(c[4], 40) / 400 - .02 * c[3] for s, c, set_ in zip(S, C, [c[5] for c in C])]; o = []; used = {}
    for j in sorted(range(len(C)), key=lambda j: -sc[j]):
        p = C[j][0]
        if used.get(p, 0) >= r.get('each', 2): continue
        used[p] = used.get(p, 0) + 1; y = shape(X[j], whoosh); y = band(y, *r['band']) if 'band' in r else y; y = y / level(y) * .22; pk = np.abs(y).max(); y = soft(y)
        o.append((y, dict(file=p.name, at=round(C[j][1], 2), long=round(C[j][2], 2), ear=round(float(S[j]), 2), clean=round(C[j][4]), peak=round(float(pk), 1))))
        if len(o) == r.get('n', 3): break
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
                m = int(L * 10); sm = np.convolve(e, np.ones(5) / 5, 'valid'); st = max(1, len(e) // 60); W = [(float(np.percentile(sm[a:a + m - 4], 95) - np.percentile(sm[a:a + m - 4], 5)), a) for a in range(0, max(1, len(e) - m + 1), st)]; v, a = min(W); Y.append((max(0, v - 6) * .02 + (.1 if L < 6 else .03 if L < want else 0), v, a, L))
            _, v, a, L = min(Y); y = x[a * SR // 10:a * SR // 10 + int(L * SR)]; v = round(v, 1)
            s = float((ears.ear([y[:, 0] / (np.abs(y).max() + 1e-9)]) @ ears.text([r['say']]).T)[0, 0]); sc = s - .02 * i - min(Y)[0]
            if B is None or sc > B[0]: B = (sc, y, dict(file=p.name, at=a / 10 + (at[0] if at else 0), ear=round(s, 2), moves=round(v, 1)))
    if B is None: return []
    _, y, d = B; k = int(min(2, len(y) / SR / 4) * SR); w = np.linspace(0, 1, k)[:, None]; y = y.copy(); y[:k] = y[:k] * np.sqrt(w) + y[-k:] * np.sqrt(1 - w); y = y[:-k]; y = band(np.concatenate([y, y, y]), 30, 0)[len(y):2 * len(y)]
    rms = np.sqrt((y**2).mean()); y = soft(y * min(.06 / rms, 1.4 / np.abs(y).max())); d |= dict(long=round(len(y) / SR, 1), seam=round(float(np.abs(y[0] - y[-1]).max() / np.sqrt((y**2).mean())), 2)); return [(y, d)]
def piece(k, a, d, v=1.0, at=0.0, rate=1.0, lo=0, hi=0, tail=.35):
    """a piece of a recording for a mix: from second a, d seconds long, laid at `at`; or a function's own sound"""
    if callable(k): x = k(d)
    else:
        p = pick(k); assert p, k; x = raw(p[0])[int(a * SR):int((a + d) * SR), 0]
    if rate != 1: i = np.arange(0, len(x) - 1, rate); x = np.interp(i, np.arange(len(x)), x)
    x = x[:, None]; x = band(x, lo, hi) if lo or hi else x; x = x / level(x) * v; q = max(48, int(len(x) * tail)); x = x.copy(); x[-q:] *= (np.linspace(1, 0, q)**1.6)[:, None]; x[:96] *= np.linspace(0, 1, 96)[:, None]; return int(at * SR), x
def mixed(r):
    """takes laid together from pieces; a loop when r['loop'] says how long it is (what hangs over the end is laid over the start)"""
    o = []
    for T in r['mix']:
        S = [piece(*p) if isinstance(p, tuple) else piece(**p) for p in T]; n = max(a + len(x) for a, x in S); y = np.zeros((n, 1))
        for a, x in S: y[a:a + len(x)] += x
        d = dict(file=' + '.join(dict.fromkeys(str(getattr(p[0], '__name__', p[0]))[:24] for p in T)), at=0)
        if r.get('loop'): m = int(r['loop'] * SR); z = np.zeros((m, 1)); [z.__iadd__(np.pad(y[i:i + m], ((0, m - len(y[i:i + m])), (0, 0)))) for i in range(0, n, m)]; y = z; y = soft(y * min(.06 / np.sqrt((y**2).mean()), 1.4 / np.abs(y).max()))
        else: y = soft(y / level(y) * .22)
        o.append((y, d | dict(long=round(len(y) / SR, 2))))
    return o
CAL = {}
def fit(y, say):
    """how far the ear model finds a sound nearer to its text than the library's sounds are on the whole, in their spread: 2 or more is a clear yes"""
    if 'z' not in CAL: CAL['z'] = np.load(ears.R / 'index.npz')['v']
    t = ears.text([say]).T; b = CAL['z'] @ t; s = (ears.ear([y[:, 0] if len(y) > 4800 else np.pad(y[:, 0], (0, 4800))]) @ t)[0, 0]; return round(float((s - b.mean()) / b.std()), 1)
def make(pool, name, r):
    T = mixed(r) if 'mix' in r else loop(r) if r['how'] == 'loop' else one(r); D = [] ; [d.__setitem__('fit', fit(y, r['say'])) for y, d in T]
    for i, (y, d) in enumerate(T, 1): f = f"{pool}/{name.replace(' ', '-').replace(',', '')}-{i}.ogg"; enc(y, O / f, 4 if r['how'] != 'loop' else 5); D.append(dict(f=f, **d))
    return D
if __name__ == '__main__':
    from recipes import R
    O.mkdir(parents=True, exist_ok=True); f = O / 'cuts.json'; J = json.loads(f.read_text()) if f.exists() else {}; ask = sys.argv[1:]; todo = [k for k in R if ask == ['all'] or k in ask or k.split('/')[1] in ask]
    for k in todo:
        r = R[k]; D = make(*k.split('/', 1), r); J[k] = D; J[k] and J[k][0].__setitem__('say', r['say']); print(f"{k:34}{'  NOTHING' if not D else ''}", ' | '.join(f"{d['file'][:38]} @{d['at']} {d['long']}s" + f" fit {d['fit']}" for d in D), flush=True)
    f.write_text(json.dumps(J, indent=1))
