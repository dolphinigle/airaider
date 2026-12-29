"""What each word changed, against the same person without it: pitch, roughness, brightness, length -> raw/qualities/measure.json"""
import json, numpy as np, qualities as Q, check
def m(p):
    a, r = check.pcm(p); a, _ = check.trim(a, r); x = np.array(a, float); n = int(.04*r); f0 = []; h = []; cen = []
    if len(x) < n: return None
    top = max(np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0, len(x)-n+1, n//2))
    for i in range(0, len(x)-n+1, n//2):
        w = x[i:i+n]; w = w-w.mean()
        if np.sqrt(np.mean(w**2)) < .15*top: continue
        s = np.abs(np.fft.rfft(w*np.hanning(n)))**2; fr = np.fft.rfftfreq(n, 1/r); cen.append((s*fr).sum()/s.sum())
        ac = np.fft.irfft(np.abs(np.fft.rfft(w*np.hanning(n), 4*n))**2)[:n]; win = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(n), 4*n))**2)[:n]
        ac = ac/ac[0]/np.maximum(win/win[0], .05); lo, hi = int(r/450), int(r/65); k = lo+int(ac[lo:hi].argmax()); v = min(ac[k], .999)
        if v > .45: f0.append(r/k); h.append(10*np.log10(v/(1-v)))
    return dict(secs=len(x)/r, f0=float(np.median(f0)) if f0 else 0, clean=float(np.median(h)) if h else -9, voiced=len(f0)/max(1, len(cen)), bright=float(np.median(cen)))
if __name__ == '__main__':
    M = {k: m(Q.O/'clips'/f'{k}.wav') for k in Q.J if (Q.O/'clips'/f'{k}.wav').exists()}; out = {}
    for v, (w, g, *_ ) in Q.V.items():
        a, b = ([M.get(f'{x}_{i}') for i in (1, 2)] for x in (v, f'plain-{g}'))
        if not all(a) or not all(b): continue
        A, B = ({k: float(np.mean([y[k] for y in z])) for k in z[0]} for z in (a, b))
        out[v] = dict(pitch=round(12*np.log2(A['f0']/B['f0']), 1) if A['f0'] and B['f0'] else None, hz=round(A['f0']), clean=round(A['clean']-B['clean'], 1), voiced=round(A['voiced']-B['voiced'], 2), bright=round(A['bright']/B['bright'], 2), length=round(A['secs']/B['secs'], 2)); print(f'{v:24}', out[v])
    (Q.O/'measure.json').write_text(json.dumps(out, indent=1))
