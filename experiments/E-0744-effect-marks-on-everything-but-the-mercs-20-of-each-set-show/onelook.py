"""One prompt for everything: the live sprite question (E-0738 question.py, row 0, the one with the standing picture) with its lines for what sways, against the look of its own (swaylook.py)
  python3 -B onelook.py ID..  -> raw/a/one-<id>.json (the whole answer), raw/a/loose1-<id>.json (as swaylook gives it)"""
import sys, os, glob, json, re; H = os.path.dirname(os.path.abspath(__file__)); V = glob.glob(H + '/../E-0738-*')[0]; Y = glob.glob(H + '/../E-0737-*')[0]; EN = glob.glob(H + '/../E-0654-*')[0]; A = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path[:0] = [V]; os.chdir(V)
import fxlib as F, question as Qm; from concurrent.futures import ThreadPoolExecutor as X; from PIL import Image; from fxlib import montage, call, js
CUT = H + '/raw/units/cut/'; ROW = {'enemy': ['idle', 'hurt', 'debuffed', 'cry']}
GEN = '/mnt/work/airaider/1/v5/public/img/gen/'
def frames(u):
    if u.startswith('gen_'):
        o = {}
        for p in [q for q in ('idle', 'talk', 'sad', 'rest', 'leisure', 'hurt', 'work', 'victory') if os.path.exists(f'{GEN}{u[4:]}/u-{q}.webp')][:5]: S = Image.open(f'{GEN}{u[4:]}/u-{p}.webp').convert('RGBA'); o[p] = S.crop(S.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox())
        return o
    if '--' not in u: return {p: Image.open(f'{CUT}{u}-{p}.png').convert('RGBA') for p in ROW['enemy']}
    m = json.load(open(f'{Y}/raw/cut2/{u}.json'))['frames']; S = Image.open(f'{Y}/raw/cut2/{u}.png').convert('RGBA'); return {p: S.crop(tuple(m[p]['box'])) for p in list(m)[:5]}
PL = json.load(open(Y + '/raw/people.json'))
def who(u):
    if u.startswith('gen_'): j = json.load(open(f'{GEN}{u[4:]}/look.json')); j = j.get('input') or {}
    if u.startswith('gen_'): return 'A person of a mercenary company.' if not j else f"{j['race']} {j['gender']}, {j.get('background')}. Gear: {j.get('weapon')}."
    if '--' in u: p = PL[u.replace('--', '/', 1)]; return f"{p['name']}. Gear: {p.get('kit')}."
    for f in glob.glob(EN + '/drawn/*.json'):
        d = json.load(open(f))
        if u in d: c = d[u]['concept']; return f"{c['archetype']} of the {c['faction']}. Gear: {c.get('weapon')}."
def one(u):
    f = f'{H}/raw/a/one-{u}.json'
    if not os.path.exists(f):
        fr = frames(u); g = list(fr); assert 'idle' in g, g; j = f'{H}/raw/a/one-{u}.jpg'; at = montage([(n, fr[n]) for n in g], j); q = Qm.question(0, g, Image.open(j).size, F.TYPES if hasattr(F, 'TYPES') else {}, who(u)); assert '"outline"' in q; d = None
        for _ in range(3):
            m = {}; d = js(call([(j, '')], q, m))
            if d and d.get('cells'): break
        json.dump(dict(answer=d, at=at, meta=m), open(f, 'w')); os.remove(j)
    r = json.load(open(f)); x0, y0, s = r['at']['idle']; c = next(c for c in r['answer']['cells'] if c['cell'] == 'idle'); O = []; p = lambda L: [[(v[0] - x0) / s, (v[1] - y0) / s] for v in L]
    for l in c.get('loose') or []:
        if len(l.get('curve') or []) < 3 or len(l.get('outline') or []) < 4: print('short', u, l.get('name')); continue
        O.append(dict(name=l['name'], side=l.get('side'), first=p(l['curve']), curve=p(l['curve']), outline=p(l['outline'])))
    json.dump(O, open(f'{H}/raw/a/loose1-{u}.json', 'w')); return u, [(o['name'], o['side'], len(o['curve']), len(o['outline'])) for o in O], 'cells', len(r['answer']['cells'])
def safe(u):
    try: return one(u)
    except Exception as e: return u, 'FAILED', repr(e)[:200]
if __name__ == '__main__':
    with X(8) as ex:
        for t in ex.map(safe, A): print(*t, flush=True)
