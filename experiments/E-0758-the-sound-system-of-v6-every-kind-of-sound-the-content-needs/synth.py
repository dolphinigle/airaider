"""Sounds made with code or played on recorded instruments, for cut.py mixes: each a function of its length in seconds -> mono 48 kHz."""
import numpy as np
SR = 48000; G = np.random.default_rng(7); T = lambda d: np.arange(int(d * SR)) / SR
def noise(d, lo, hi, tilt=0): n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(G.standard_normal(n)); g = 1 / (1 + (lo / np.maximum(f, 1))**6) / (1 + (f / hi)**6) * np.maximum(f, 20)**tilt; x = np.fft.irfft(s * g, n); return x / np.abs(x).max()
def slow(d, rate, depth):                                     # a slow, never quite even swell, 1-depth to 1, its ends alike
    n = max(2, int(d * rate)); k = G.random(n); k = np.append(k, k[0]); t = np.linspace(0, n, int(d * SR), endpoint=False); i = t.astype(int); w = (1 - np.cos((t - i) * np.pi)) / 2; return 1 - depth * (k[i] * (1 - w) + k[i + 1] * w)
def rumble(d): return noise(d, 25, 90, -.5) * slow(d, .7, .7)
def hiss(d): return noise(d, 2500, 9000, -.2) * slow(d, 3, .25)
def draught(d): x = noise(d, 180, 520, -.3) * slow(d, .5, .8); return x + .25 * noise(d, 600, 1100) * slow(d, .6, .95)
def hall(d): return noise(d, 60, 420, -.9) * slow(d, .3, .4)
def tone(fs, d, dec=0, wob=0, amps=None):
    t = T(d); y = np.zeros(len(t))
    for i, f in enumerate(fs): y += (amps[i] if amps else 1 / (i + 1)) * np.sin(2 * np.pi * f * t + wob * np.sin(2 * np.pi * (.11 + .07 * i) * t) + i) * np.exp(-dec * (1 + .5 * i) * t)
    return y
def hum(d): r = lambda f: round(f * d) / d; return tone([r(74), r(111), r(148), r(222.5), r(297)], d, amps=[1, .6, .35, .18, .1]) * slow(d, .4, .45)
def pulse(d):                                                  # a dark throb, one beat every 2 s
    t = T(d); r = lambda f: round(f * d) / d; e = np.exp(-((t % 2) - .35)**2 / .045) + .25; return (tone([r(48), r(72), r(96.5)], d, amps=[1, .55, .3]) + .12 * noise(d, 80, 300)) * e
def shimmer(d):                                                # tiny high bells, thinly strewn, on a soft high tone
    n = int(d * SR); y = np.zeros(n + 2 * SR)
    for _ in range(int(d * 5)): a = int(G.random() * n); f = G.choice([2093, 2637, 3136, 3520, 4186, 5274, 6272]); y[a:a + SR] += tone([f, f * 2.76], 1, 5, amps=[1, .25]) * G.uniform(.15, 1)
    y[:2 * SR] += y[n:]; return y[:n]
def glassring(d): r = lambda f: round(f * d) / d; return tone([r(1046), r(1050), r(2093), r(3140)], d, amps=[1, .7, .22, .08]) * slow(d, .8, .7)
def heart(d):
    n = int(d * SR); y = np.zeros(n)
    for b in np.arange(.1, d - .6, 1.2):
        for o, v in ((0, 1), (.27, .65)): x = tone([52, 78], .22, 16) * np.hanning(int(.22 * SR) * 2)[int(.22 * SR):] * v; a = int((b + o) * SR); y[a:a + len(x)] += x
    return y
def down(d): t = T(d); f = 420 * (60 / 420)**(t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * (.6 + .4 * np.sign(np.sin(2 * np.pi * np.cumsum(f / 14) / SR))) * np.linspace(1, .2, len(t))
def ticks(d): y = np.zeros(int(d * SR)); [y.__setitem__(slice(a, a + 240), y[a:a + 240] + noise(.005, 1500, 9000)[:240] * G.uniform(.2, 1)) for a in (G.random(int(d * 22)) * (d - .02) * SR).astype(int)]; return y
def _pluck(f, d, A, dec): t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * dec * k) for h, a, k in A)
def _lay(n, at, x, y): a = int(at * SR) % n; e = min(len(x), n - a); y[a:a + e] += x[:e]; y[:len(x) - e] += x[e:]
def musicbox(d):
    """a slow waltz on the teeth of a music box"""
    n = int(d * SR); y = np.zeros(n); b = d / 24; M = [76, 0, 72, 74, 76, 77, 79, 0, 76, 72, 0, 0, 74, 0, 71, 72, 74, 76, 77, 0, 74, 72, 0, 0]
    for i, m in enumerate(M): m and _lay(n, i * b, _pluck(440 * 2**((m + 12 - 69) / 12), 1.6, [(1, 1, 1), (2.76, .3, 2.5), (5.4, .12, 5)], 2.8), y); i % 3 == 0 and _lay(n, i * b, .4 * _pluck(440 * 2**(((60, 60, 67, 60, 55, 60, 55, 60)[i // 3] - 57) / 12), 1.6, [(1, 1, 1), (2.76, .2, 2.5)], 2.5), y)
    return y
def jawharp(d):
    """a steel tongue on D, the mouth's hollow moving over its overtones"""
    n = int(d * SR); y = np.zeros(n); b = d / 16; W = [3, 0, 5, 3, 7, 0, 5, 3, 9, 7, 5, 0, 3, 5, 3, 0]
    for i, w in enumerate(W):
        if w: t = np.arange(int(.9 * SR)) / SR; _lay(n, i * b, sum(np.exp(-((h - w * 2 * (1 + .5 * np.exp(-t * 6))) / 1.6)**2) * np.sin(2 * np.pi * 73.4 * h * t) + .12 * np.sin(2 * np.pi * 73.4 * h * t) / h for h in range(1, 26)) * np.exp(-t * 4), y)
    return y
def choir(d):
    """many voices on 'ah', four slow chords"""
    g = np.random.default_rng(7); n = int(d * SR); y = np.zeros(n); q = d / 4; F = [(700, 110, 1), (1150, 130, .5), (2700, 220, .16)]
    for i, C in enumerate([(50, 57, 62, 65), (48, 55, 64, 67), (46, 53, 62, 65), (45, 57, 61, 64)]):
        for m in C:
            for _ in range(5):
                L = q + 1.4; t = np.arange(int(L * SR)) / SR; f = 440 * 2**((m - 69) / 12) * 2**(g.normal(0, 7) / 1200); ph = 2 * np.pi * np.cumsum(f * (1 + .005 * np.sin(2 * np.pi * g.uniform(4.6, 5.8) * t + g.uniform(0, 6)))) / SR
                x = sum(sum(a * np.exp(-((f * h - c) / w)**2) for c, w, a in F) * np.sin(h * ph + g.uniform(0, 6)) + .25 * np.sin(h * ph) / h**2 for h in range(1, int(3300 / f) + 1)); _lay(n, i * q + g.uniform(0, .15), x * np.minimum(1, t / .9) * np.minimum(1, (L - t) / 1.3), y)
    return y
def coo(d):
    """pigeons: a throaty 'oo-ROO-coo-coo', a few of them, near and further"""
    g = np.random.default_rng(11); n = int(d * SR); y = np.zeros(n)
    for at in np.arange(.4, d - 1.6, 2.3) + g.uniform(-.3, .3, len(np.arange(.4, d - 1.6, 2.3))):
        f0, v = g.uniform(.92, 1.08), g.uniform(.35, 1); p = 0
        for L, f, a in ((.22, 290, .5), (.62, 345, 1), (.24, 300, .7), (.30, 285, .6)):
            t = np.arange(int(L * SR)) / SR; h = f * f0 * (1 + .10 * np.sin(np.pi * t / L)); ph = 2 * np.pi * np.cumsum(h) / SR; roll = 1 - .55 * (.5 + .5 * np.sin(2 * np.pi * 27 * t)) if L > .5 else 1
            _lay(n, at + p, v * a * np.sin(np.pi * t / L)**.7 * roll * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph) + .05 * g.standard_normal(len(t))), y); p += L + .05
    return y
def sung(d):
    """a small choir of real voices: six long notes sung by one man (BigSoundBank 3033 to 3038), his whistled overtones taken off, many of him a little apart, on four slow chords of our own"""
    import cut
    g = np.random.default_rng(5); n = int(d * SR); y = np.zeros(n); q = d / 4; V = {}; P = {48: ('3033', 129.7), 50: ('3034', 149.1), 52: ('3035', 166.7), 53: ('3036', 173.3), 55: ('3037', 192.0), 57: ('3038', 216.2)}
    for m, (k, f) in P.items(): x = cut.raw(cut.pick('by-hand/' + k)[0]); x = cut.band(x, 90, 1000)[:, 0]; V[m] = (x / np.sqrt((x**2).mean()), f)
    for i, C in enumerate([(50, 53, 57, 62), (48, 52, 55, 60), (46, 53, 57, 58), (45, 52, 57, 60)]):
        for m in C:
            b = min(V, key=lambda z: abs(z - m) if abs(z - m) < 6 else 99); x, f = V[b]
            for _ in range(4):
                L = q + 1.5; r = 440 * 2**((m - 69) / 12) / f * 2**(g.normal(0, 9) / 1200); k = int(L * SR); a = g.uniform(2, max(2.1, len(x) / SR - L * r - 1)); p = a * SR + np.arange(k) * r; p = p[p < len(x) - 1]; t = np.arange(len(p)) / SR
                z = np.interp(p, np.arange(len(x)), x); z /= np.sqrt(np.convolve(z**2, np.ones(4800) / 4800, 'same')) + .15; _lay(n, i * q + g.uniform(0, .2), z * np.minimum(1, t / 1.0) * np.minimum(1, (t[-1] - t) / 1.4) * (.7 if m > 57 else 1), y)
    return y
