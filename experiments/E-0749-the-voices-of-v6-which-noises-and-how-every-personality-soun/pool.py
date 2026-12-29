"""Checks pool.txt: every kind of noises.py is there; with the script's boxes (awakening boxes.json) as argument, which entries it does not hold."""
import re, sys, json, pathlib, noises
H = pathlib.Path(__file__).resolve().parent; P = {}
for l in (H/'pool.txt').read_text().splitlines():
    if l and l[0] != '#': k, *m = [x.strip() for x in l.split(' | ')]; P[k] = {a.split(':', 1)[0]: [w.strip() for w in a.split(':', 1)[1].split(' / ')] for a in m}
KINDS = [r[0] for g in noises.N for r in g[2]]; COUNT = sum(len(w) for m in P.values() for w in m.values())
if __name__ == '__main__':
    print('missing', set(KINDS)-set(P), 'unknown', set(P)-set(KINDS), COUNT, 'entries')
    if len(sys.argv) > 1:
        n = lambda s: ' '+' '.join(re.sub(r"[^a-z' -]", ' ', s.lower().replace('―', ' ')).split())+' '; T = '\n'.join({n(b[2]) for b in json.load(open(sys.argv[1]))})
        print('not in the script:', ' / '.join(f'{k}: {w}' for k, m in P.items() for L in m.values() for w in L if not w.endswith('+') and n(w) not in T))
        print('marked + but there:', [w for m in P.values() for L in m.values() for w in L if w.endswith('+') and n(w) in T])
