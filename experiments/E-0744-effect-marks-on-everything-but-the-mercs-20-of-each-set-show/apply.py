"""What the close-up look (verify.py) calls wrong goes out: raw/<set>.json + raw/v-*.json -> raw/<set>-ok.json"""
import json, glob, os, sys
H = os.path.dirname(os.path.abspath(__file__)); V = {}
for f in glob.glob(H + '/raw/v-*.json'):
    for s, i, k, kind, on, v in json.load(open(f)): V.setdefault((s, i, k), []).append((kind, on, v))
for f in glob.glob(H + '/raw/*.json'):
    s = os.path.basename(f)[:-5]
    if s.startswith('v-') or s.endswith('-ok') or not any(k[0] == s for k in V): continue
    O = json.load(open(f)); out = 0
    for o in O:
        m = o['marks']
        for k, L in ([('pic', [m['effects'], m.get('motion', [])])] if s != 'curio' else [('pic', [m['before']['effects']]), ('pic2', [m['after']['effects']])]):
            r = iter(V.get((s, o['id'], k), []))
            for l in L: v = [next(r)[2] for _ in l]; keep = [e for e, x in zip(l, v) if x != 'no']; out += len(l) - len(keep); l[:] = keep
    json.dump(O, open(f'{H}/raw/{s}-ok.json', 'w'), indent=1, ensure_ascii=False); print(s, 'left out', out)
