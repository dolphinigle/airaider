"""What a file holds, by measurement: length, how bright (centroid kHz), and its takes (start-end s, loudest point, dB under the file's loudest, crest). python3 look.py [text]"""
import subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R = Path(__file__).resolve().parent / 'raw'; SR = 44100
def load(f, sec=40):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(sec), '-i', str(f), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True); return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float)
def show(f):
    x = load(f).mean(1); h = 441
    if len(x) < h * 3: return f'{f.name}: empty'
    e = np.sqrt((x[:len(x) // h * h].reshape(-1, h)**2).mean(1)); e = np.convolve(e, np.ones(3) / 3, 'same'); top = e.max(); on = e > top * 10**(-30 / 20); t, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j:j + 15].any(): j += 1
            p = i + e[i:j].argmax(); t.append((i / 100, j / 100, p / 100, 20 * np.log10(e[p] / top))); i = j
        i += 1
    s = np.abs(np.fft.rfft(x[:SR * 20]))**2; k = np.fft.rfftfreq(min(len(x), SR * 20), 1 / SR); t = [q for q in t if q[3] > -14]
    return f"{str(f.relative_to(R))[-95:]} | {len(x) / SR:.1f}s {(s * k).sum() / s.sum() / 1000:.1f}k | " + ' '.join(f'{a:.2f}-{b:.2f}@{p:.2f}({d:.0f})' for a, b, p, d in t[:9]) + (f' +{len(t) - 9}' if len(t) > 9 else '')
if __name__ == '__main__':
    w = sys.argv[1].lower() if len(sys.argv) > 1 else ''; F = sorted(f for f in R.rglob('*') if f.suffix.lower() in ('.wav', '.ogg', '.flac') and w in str(f).lower() and 'cut' not in f.parts)
    with ThreadPoolExecutor(3) as ex: print('\n'.join(ex.map(show, F)))
