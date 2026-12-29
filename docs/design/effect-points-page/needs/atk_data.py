"""The fighters of the Attacks tab, on E-0737's cut-outs, with the columns of the new list and one look -> i/a-*.webp, atk.json. python3 -B atk_data.py"""
import os, sys, glob, json; os.environ['CUT'] = 'cut2'; os.environ['COLUMNS'] = 'columns-final'
X = glob.glob('/mnt/work/airaider/4/experiments/E-0738-*')[0]; P = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [X, P + '/../effect-points']; os.chdir(X)
from fxlib import *; import cuts, read, columns; from read import *; from pairs import *; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor as TX
WHO = {'beam': 'elf-woman--holy-2', 'wave': 'westerner-man--animal-companion-1', 'stream': 'southerner-man--fire-4', 'ring': 'wolfkin-man--fire-2', 'cloud': 'catkin-woman--negotiation-2', 'splash': 'easterner-man--lore-3', 'whip': 'easterner-woman--blood-1', 'hand': 'dragonkin-man--dark-5', 'eagle': 'catkin-man--animal-companion-2', 'spikes': 'southerner-woman--dark-2', 'net': 'wolfkin-man--survival-1', 'bottle': 'elf-man--blood-3', 'lightning': 'elf-woman--lightning-2', 'pillar': 'dragonkin-man--holy-2', 'smith': 'dragonkin-woman--smithing-1'}
S = glob.glob('/mnt/work/airaider/airaider-data/experiments/E-0737-*/raw')[0]; os.makedirs(cuts.C, exist_ok=True); h0 = read.hint; read.hint = lambda u, g: h0(u, g) + columns.told(u, g); r = lambda p: [round(float(v), 1) for v in p]
def go(z):
    k, u, row = z
    for e in ('png', 'json'):
        q = f'{cuts.C}/{u}.{e}'
        if os.path.exists(f'{S}/cut2/{u}.{e}') and not os.path.lexists(q): os.symlink(f'{S}/cut2/{u}.{e}', q)
    if row is None: load(u); return 1
    try: columns.columns(u); ask(u, row, load(u)[0], '-f'); return 1
    except Exception as e: print('ERR', z, repr(e)[:200], flush=True); return 0
if __name__ == '__main__':
    for u in WHO.values(): go((0, u, 99)) if 0 else None
    print('cut'); [go((k, u, None)) for k, u in WHO.items()]
    with TX(6) as ex: print('read', sum(ex.map(go, [(k, u, w) for k, u in WHO.items() for w in ((0, 1, 2) if k == 'smith' else (0, 2))])), flush=True)
    O = {}
    for k, u in WHO.items():
        try:
            fr = load(u)[0]; D = json.loads(json.dumps(build(u, '-f', fr), default=float)); fs = D['frames']; Q = pair(u, fr, fs, '-f'); T = columns.columns(u); a = fs['attack']; o = {'who': u, 'name': PEOPLE[u.replace('--', '/', 1)]['name'], 'told': {q: T.get(q) for q in ('attack', 'flies', 'sheds', 'weapon')}, 'how': a.get('attack') or T['attack'], 'shift': Q['windup']['shift'], 'workshift': Q['work']['shift'] if 'work' in Q else None, 'leaves': [{'at': r(l['at']), 'what': l['what']} for l in a.get('leaves') or [] if l.get('at')]}
        except Exception as e: print('BUILD', k, u, repr(e)[:200]); continue
        for n in ('idle', 'windup', 'attack') + (('work', 'work-b') if k == 'smith' else ()):
            im = fr[n]['im']; im.save(f'{P}/i/a-{k}-{n}.webp', quality=86); f = fs.get(n); low = float(np.where((np.asarray(im)[..., 3] > 40).any(1))[0].max())
            o[n] = {'size': list(im.size), 'low': low, 'ground': r(f['points']['ground']) if f and f['points'].get('ground') else [im.width / 2, low], 'points': {q: r(b) for q, b in f['points'].items()} if f else {}, 'contact': f and f.get('contact'), 'air': [b['box'] for b in (f or {}).get('air') or []], 'items': [{'slot': i['slot'], 'shape': i['shape'], 'ok': i['ok'], **{q: r(i[q]) for q in ('grip', 'base') if i.get(q)}, **({'end': r(i[F.END[i['shape']]])} if i.get(F.END[i['shape']]) else {})} for i in f['items']] if f else []}
        O[k] = o; print(k, '|', o['name'], '|', o['how'], o['told'], '| leaves', o['leaves'], '| contact', o.get('work-b', {}).get('contact') if k == 'smith' else '', '| air', len(o['attack']['air']))
    json.dump(O, open(P + '/atk.json', 'w'), separators=(',', ':')); print('done', len(O))
