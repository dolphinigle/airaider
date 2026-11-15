# E-0291: measure the voice quality grid.   python3 timbre-measure.py  ->  timbre-measure.json
# Per take, over voiced 40 ms frames: median pitch (autocorrelation), brightness (spectral centroid, Hz) and noisiness (spectral
# flatness, 0 = pure tone .. 1 = noise: husky, breathy and raspy voices read higher). Each quality is compared with the same
# voice's neutral take, so the numbers say whether an instruction moved the voice, not how good it sounds.
import json, os, wave
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(here, 'timbre.json')))
SR, F = 24000, 960
def measure(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float); w.close()
    env = np.sqrt(np.convolve(x ** 2, np.ones(F) / F, 'valid')); peak = env.max(); f0, cen, flat = [], [], []
    win = np.hanning(F); freqs = np.fft.rfftfreq(F, 1 / SR)
    for i in range(0, len(x) - F, F // 2):
        fr = x[i:i + F]
        if np.sqrt((fr ** 2).mean()) < 0.12 * peak: continue
        fr = fr - fr.mean(); sp = np.abs(np.fft.rfft(fr * win)) + 1e-9
        band = (freqs > 80) & (freqs < 8000); p = sp[band] ** 2
        cen.append((freqs[band] * p).sum() / p.sum()); flat.append(np.exp(np.log(p).mean()) / p.mean())
        ac = np.correlate(fr, fr, 'full')[F - 1:]; lo, hi = int(SR / 450), int(SR / 65); k = lo + np.argmax(ac[lo:hi])
        if ac[k] > 0.45 * ac[0]: f0.append(SR / k)
    return {'hz': round(float(np.median(f0))) if f0 else None, 'bright': round(float(np.median(cen))), 'noise': round(float(np.median(flat)), 4),
            'secs': round(len(x) / SR, 1)}
out = {}
for t in T:
    p = os.path.join(here, 'raw', 'rt', t['id'] + '.wav')
    if os.path.exists(p): out[t['id']] = measure(p)
json.dump(out, open(os.path.join(here, 'timbre-measure.json'), 'w'), indent=1)
V = sorted({t['voice'] for t in T}, key=[t['voice'] for t in T].index); K = [t['id'].split('-', 2)[2] for t in T if t['voice'] == V[0]]
print('quality'.ljust(10), ' '.join(v[:7].rjust(15) for v in V))
for k in K:
    row = []
    for v in V:
        m, n = out.get(f't-{v}-{k}'), out.get(f't-{v}-neutral')
        row.append('-'.rjust(15) if not m or not n or not m['hz'] else f"{m['hz']:>3}/{m['bright'] - n['bright']:+5d}/{m['noise'] / n['noise']:.1f}x".rjust(15))
    print(k.ljust(10), ' '.join(row))
print('cells: pitch Hz / brightness change vs neutral (Hz) / noisiness vs neutral')
