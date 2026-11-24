# E-0405 round 4: bomb and cast-storm measured on the cut the player would hear (from just before the loudest moment):
# crack = the first 120 ms (centroid, flatness), body = 0.15-1.2 s (low share), tail = energy after 0.5 s within a 1.2 s cut,
# buzz = spectral peakiness of the first 300 ms (max bin / mean over 100 Hz-8 kHz; a narrow tonal buzz scores high).
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
FF = '/home/irvan/.local/bin/ffmpeg'; SR = 44100
def cut_measure(path, pre=0.03, length=1.2):
    r = subprocess.run([FF, '-v', 'error', '-t', '40', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    x = np.frombuffer(r.stdout, dtype=np.float32)
    w = int(0.05 * SR); n = len(x) // w
    if n < 2: return None
    rms = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1))
    first = int(np.where(rms > rms.max() * 0.5)[0][0])
    a = max(0, first * w - int(pre * SR) - w)  # a little before the loud block
    env = np.abs(x[a:a + int(0.5 * SR)])
    on = a + int(np.argmax(env > env.max() * 0.05))
    y = x[on:on + int(length * SR)]
    def spec(z):
        F = 4096; z = np.pad(z, (0, max(0, F - len(z))))[:max(F, len(z))]
        P = np.abs(np.fft.rfft(z * np.hanning(len(z)))) ** 2 + 1e-12; f = np.fft.rfftfreq(len(z), 1 / SR); return P, f
    P, f = spec(y[:int(0.12 * SR)])
    band = (f > 50) & (f < 16000)
    crack_c = float((P * f).sum() / P.sum()); crack_flat = float(np.exp(np.mean(np.log(P[band]))) / np.mean(P[band]))
    Pb, fb = spec(y[int(0.15 * SR):])
    low = float(Pb[fb < 200].sum() / Pb.sum())
    P3, f3 = spec(y[:int(0.3 * SR)]); b3 = (f3 > 100) & (f3 < 8000)
    buzz = float(P3[b3].max() / P3[b3].mean())
    tot = float((y ** 2).sum()) or 1
    return {'crack_centroid': int(crack_c), 'crack_flat': round(crack_flat, 3), 'body_low': round(low, 2),
            'tail_after_0.5': round(float((y[int(0.5 * SR):] ** 2).sum()) / tot, 2), 'buzz': int(buzz),
            'attack_ms': round(float(np.argmax(np.abs(y)) / SR * 1000), 0)}
if __name__ == '__main__':
    M = json.load(open(os.path.join(HERE, 'r4_metrics.json')))
    out = {}
    for cat in ('bomb', 'cast-storm'):
        out[cat] = []
        for r in M[cat]:
            m = cut_measure(r['path'], length=1.2 if cat == 'bomb' else 1.8)
            if m: out[cat].append({'label': r['label'], 'path': r['path'], **m})
    json.dump(out, open(os.path.join(HERE, 'r4_peak.json'), 'w'), indent=1)
    for cat, rows in out.items():
        print('==', cat)
        for r in sorted(rows, key=lambda r: r['buzz']):
            print(f"crack c{r['crack_centroid']:5d} fl{r['crack_flat']:.3f} low{r['body_low']:.2f} tail{r['tail_after_0.5']:.2f} buzz{r['buzz']:6d} atk{r['attack_ms']:5.0f} | {r['label'][:95]}")
