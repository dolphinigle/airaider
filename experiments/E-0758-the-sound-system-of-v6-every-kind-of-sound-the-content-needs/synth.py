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
