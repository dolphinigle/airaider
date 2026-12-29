"""The tab "Weapons": the fighters of E-0738 weapons.py with their real points -> i/w-*.webp, weapons.json. python3 -B weapons_data.py"""
import sys, glob, json, os, re
X = glob.glob('/mnt/work/airaider/4/experiments/E-0738-*')[0]; OUT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, X); os.chdir(X)
from pairs import *; from weapons import W as WHO; from scipy import ndimage as N
def flying(im, x):
    """loose pieces of the attack picture in front of the chest: what already flies in the drawing"""
    a = np.asarray(im)[..., 3] > 40; l, n = N.label(a, np.ones((3, 3))); z = np.bincount(l.ravel()); z[0] = 0; return sorted([[float(q[1]), float(q[0])] for i in range(1, n + 1) if i != z.argmax() and 60 < z[i] and (q := N.center_of_mass(l == i))[1] > x], key=lambda p: -p[0])[:4]
if __name__ == '__main__':
    B = 'raw/raw/%s-2-w.json'; O = {}; r = lambda p: [round(float(v), 1) for v in p]
    for k, u in WHO.items():
        if not os.path.exists(B % u): print('missing', k); continue
        fr = load(u)[0]; D = build(u, '-w', fr); D = json.loads(json.dumps(D, default=float)); fs = D['frames']; s = pair(u, fr, fs, '-w')['windup']; o = {'who': u, 'shift': s['shift'], 'how': fs['attack']['attack'], 'leaves': [{'at': r(l['at']), 'what': l['what']} for l in fs['attack']['leaves']], 'same': D['sameHand'].get('windup')}
        ch = (fs['attack']['points'].get('chest') or fs['attack']['points']['ground'])[0]; back = o['leaves'] and o['leaves'][0]['at'][0] < ch; box = [[(b['box'][0] + b['box'][2]) / 2, (b['box'][1] + b['box'][3]) / 2] for b in fs['attack']['air'] if b['box'][0] > ch]; fly = flying(fr['attack']['im'], ch)
        if o['how'] == 'throw' or back: o['leaves'] = [{'at': r(p), 'what': o['leaves'][0]['what'] if o['leaves'] else 'ball'} for p in (fly if len(fly) >= len(box) else box)] or o['leaves']; print('   air', fs['attack']['air'], fly)
        for n in ('idle', 'windup', 'attack'):
            fr[n]['im'].save(f'{OUT}/i/w-{k}-{n}.webp', quality=90); g = np.where((np.asarray(fr[n]['im'])[..., 3] > 40).any(1))[0].max(); f = fs.get(n)
            o[n] = {'size': list(fr[n]['im'].size), 'low': float(g), 'ground': r(f['points']['ground']) if f else [torso_x(np.asarray(fr[n]['im'])[..., 3] > 40), float(g)], 'points': {a: r(b) for a, b in f['points'].items()} if f else {}, 'items': [{'slot': i['slot'], 'shape': i['shape'], 'ok': i['ok'], **{a: r(i[a]) for a in ('grip', 'base') if a in i}, **({'end': r(i[F.END[i['shape']]])} if F.END[i['shape']] in i else {})} for i in f['items']] if f else []}
        O[k] = o; print(k, o['how'], o['same'], s['how'], s['part'], o['shift'], [(l['what'], l['at']) for l in o['leaves']]); [print('    ', n, [(i['slot'], i['shape'], i['ok'], i.get('grip'), i.get('end')) for i in o[n]['items']]) for n in ('windup', 'attack')]
    json.dump(O, open(OUT + '/weapons.json', 'w'), separators=(',', ':'))
