"""The check of every cut: is there one for each name of the list, is it loud enough, long enough, clean at its ends, does a loop close, does the ear model know it.
   raw/ears/venv/bin/python measure.py  ->  raw/cut/measure.json and the names that need a look"""
import json, pathlib, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; O = H / 'raw/cut'; J = json.loads((O / 'cuts.json').read_text()); L = json.loads((H / 'list.json').read_text())
db = lambda v: round(float(20 * np.log10(max(v, 1e-6))), 1)
def one(a):
    k, i, d = a; pool, name = k.split('/', 1); f = O / d['f']; bad = []
    if not f.is_file(): return k, i, dict(bad=['no file'])
    sr = 44100; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True).stdout, '<f4'); n = len(x); w = max(1, int(.05 * sr)); e = np.sqrt(np.convolve(x**2, np.ones(w) / w, 'same') + 1e-12)[::w]; peak = np.abs(x).max(); loop = d.get('loop')
    if peak < .05: bad.append('too quiet')
    if (np.abs(x) > .999).mean() > .0005: bad.append('clipped')
    if n / sr < .07: bad.append('very short')
    if loop:
        if abs(x[0] - x[-1]) > 3 * np.percentile(np.abs(np.diff(x)), 99.9) and abs(x[0] - x[-1]) > .02: bad.append('click at the seam')
        r = np.sqrt((x[:sr // 5]**2).mean()), np.sqrt((x[-sr // 5:]**2).mean())
        if abs(db(r[0]) - db(r[1])) > 12: bad.append('uneven at the seam')
        if n / sr < 4: bad.append('short loop')
    else:
        if e.argmax() * .05 > .6 * n / sr and n / sr > .5: bad.append('peak comes late')
        if np.abs(x[-int(.004 * sr):]).max() > .15 * peak: bad.append('cut off at the end')
        if np.argmax(np.abs(x) > .1 * peak) / sr > .25: bad.append('silence at the start')
    return k, i, dict(long=round(n / sr, 2), peak=db(peak), rms=db(np.sqrt((x**2).mean())), fit=d.get('fit', 0), bad=bad)
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: M = list(ex.map(one, [(k, i, d) for k, v in J.items() for i, d in enumerate(v)]))
    W = {}
    for k, i, m in M: W.setdefault(k, []).append(m)
    (O / 'measure.json').write_text(json.dumps(W, indent=1)); need = [f'effect/{x["name"]}' for x in L['effects']] + [f'ambience/{x["name"]}' for x in L['ambience']]
    print('no recording:', [k for k in dict.fromkeys(need + list(J)) if not J.get(k)])
    for k, v in sorted(W.items(), key=lambda a: max(m.get('fit', -9) for m in a[1])):
        f = max(m.get('fit', -9) for m in v); b = sorted({x for m in v for x in m['bad']})
        if f < 1.2 or b: print(f'{k:36} fit {f:4} long {[m.get("long") for m in v]} {b} | {" | ".join(d["file"][:34] for d in J[k])}')
    print(len(W), 'measured')
