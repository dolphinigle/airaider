"""Prompts 2 and 3 joined, against each alone, with a stricter rule for what sways (the designer: "needs to be relatively strict anyways"): python3 -B joined.py
26 people (12 drawn by the game, 14 mercs and thralls), the row with the standing picture. ways: both (effects + sway, five pictures), fx (effects alone, five pictures), sway (the standing picture alone, large). Read twice -> raw/joined/<way>-<n>-<id>.json"""
import os, sys, json, glob, time, re; H = os.path.dirname(os.path.abspath(__file__)); G = glob.glob(H + '/../E-0744-*')[0]; T = f'{G}/raw/sway-tmp'; os.environ['CLAUDE_JOB_DIR'] = T; O = H + '/raw/joined'; os.makedirs(O, exist_ok=True); sys.path[:0] = [G, H]
import onelook as L, parts as P, question as Q; from fxlib import montage, call, js; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as X
STRICT = """imagine a light breeze over the standing figure: what would a player expect to see swing by itself, and find odd if it hung still? Be strict: most people have nothing or one such thing. A thing counts only when all of this is true: it is light and soft; it is held at one end or along one edge; nearly all of it hangs free in the air, away from the body or loosely before or behind it; and it is big, at least a fifth of the figure's height. For example a long tail, a cape, a long ponytail, a big loincloth, but anything that fits counts. What is worn on the body moves with the body: coats and their linings, skirts, robes, sleeves, belts and short sash ends, a mane or fur on the shoulders. What is heavy hangs still: metal, chains, pouches. Name what passes, the biggest first, at most two; [] when nothing does."""
def ids(): return open(G + '/raw/sway-gen.txt').read().split() + open(G + '/raw/sway-pilot2.txt').read().split()
def words(way, roles, size, hint):
    if way == 'sway': return 'A game character, standing still. "loose": ' + STRICT + '\nThe grid counts pixels of the picture. For each thing: "name"; "side": "behind" when the body covers its beginning, else "front"; "curve": five points down its middle, the first where it leaves the body, the last at its tip.\nAnswer with only JSON: {"loose": [{"name": "tail", "side": "behind", "curve": [[770, 610], [752, 622], [736, 640], [710, 664], [690, 660]]}]}'
    q = P.text(['life'], 0, roles, size, {}, hint)
    if way == 'fx': return q
    a, b = q.split('\nAnswer with only JSON: '); return a + '\nAt the top level, beside "cells", also give "loose", for the cell idle only: ' + STRICT + ' For each: "name"; "side": "behind" when the body covers its beginning, else "front"; "curve": five points down its middle, the first where it leaves the body, the last at its tip.\n\nAnswer with only JSON: ' + b.replace(']}, written', '], "loose": [{"name": "tail", "side": "behind", "curve": [[770, 610], [752, 622], [736, 640], [710, 664], [690, 660]]}]}, written')
def one(z):
    way, n, u = z; f = f'{O}/{way}-{n}-{u}.json'
    if os.path.exists(f): return json.load(open(f))
    fr = L.frames(u); fr = {'idle': fr['idle']} if way == 'sway' else fr; j = f[:-5] + '.jpg'; at = montage([(k, fr[k]) for k in fr], j, big=2.6 if way == 'sway' else 1.7); q = words(way, list(fr), Image.open(j).size, L.who(u))
    for t in range(4):
        m = {}
        try: d = js(call([(j, '')], q, m))
        except Exception: time.sleep(8); continue
        if d and (way == 'fx' or isinstance(d.get('loose'), list)): break
    r = dict(answer=d, at=at, meta=m); json.dump(r, open(f, 'w')); os.remove(j); return r
if __name__ == '__main__':
    U = ids(); t0 = time.time(); Z = [(w, n, u) for w in ('both', 'fx', 'sway') for n in (1, 2) for u in U]
    with X(14) as ex: R = dict(zip(Z, ex.map(one, Z)))
    print(len(Z), round(time.time() - t0), 's')
    for u in U: print(u[:34].ljust(35), *[('both' if w == 'both' else 'alone') + str([l['name'] for l in R[w, n, u]['answer']['loose']]) for w in ('both', 'sway') for n in (1, 2)])
    for w in ('both', 'fx'): print(w, 'effects', [sum(len(c.get('effects') or []) for u in U for c in R[w, n, u]['answer']['cells']) for n in (1, 2)])
