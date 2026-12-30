"""What each fetched recording holds: its separate bursts (start, loudest moment, end, level, how bright).  python3 look.py > raw/look.txt"""
import pathlib, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; SR = 24000
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(p), '-t', '40', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4')
def one(p):
    x = load(p); h = 240; n = len(x) // h
    if n < 4: return f'{p.name}: empty'
    e = np.sqrt((x[:n * h].reshape(n, h)**2).mean(1)); db = 20 * np.log10(e / e.max() + 1e-6); on = db > -30; o = []; i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j:j + 12].any(): j += 1
            k = i + int(e[i:j].argmax()); s = x[k * h:min(j, k + 40) * h]; f = np.abs(np.fft.rfft(s * np.hanning(len(s)))); c = (f * np.fft.rfftfreq(len(s), 1 / SR)).sum() / (f.sum() + 1e-9)
            o.append((db[k], f'{i/100:.2f}>{k/100:.2f}-{j/100:.2f}({db[k]:.0f},{c/1000:.1f}k)')); i = j
        i += 1
    return f"{n/100:5.1f}s {p.name[:74]}\n      " + ' '.join(t for _, t in sorted(o, key=lambda z: -z[0])[:7])
F = sorted(p for p in (H / 'raw/lib').rglob('*') if p.suffix.lower() in ('.wav', '.ogg', '.flac'))
with ThreadPoolExecutor(4) as ex: print('\n'.join(ex.map(one, F)))
