"""A sample of mercs and thralls from folder 1's read (E-0737 raw2 and cut2, read only; E-0738's build): python3 -B mercs.py [N] [SEED] -> raw/merc-units.json and pictures in the page's folder, in units.py's form"""
import os, sys, glob, json, random; H0 = os.path.dirname(os.path.abspath(__file__)); W = '/mnt/work/airaider/4/'; Y = glob.glob(W + 'experiments/E-0737-*')[0]; os.environ['SET'] = 'merc'; sys.path.insert(0, H0)
import units as Un; from PIL import Image; C = os.path.realpath(Y + '/raw/cut2'); D2 = H0 + '/raw/units/merc-data'; os.makedirs(D2, exist_ok=True)
def load(u): m = json.load(open(f'{C}/{u}.json')); S = Image.open(f'{C}/{u}.png').convert('RGBA'); return {n: {'im': S.crop(tuple(f['box'])), 'at': f['at'], 'cell': f['cell']} for n, f in m['frames'].items()}, m['size'], m['notes']     # as in E-0737 cutter.py
for m in (Un.read, Un.pairs): m.RAW, m.DATA, m.load = os.path.realpath(Y + '/raw/raw2'), D2, load
Un.load = load; Un.columns.OUT = glob.glob(W + 'experiments/E-0738-*')[0] + '/raw/columns'
for k, v in json.load(open(Y + '/raw/people.json')).items(): r = k.split('/')[0].replace('-', ' '); p = {**v, 'name': f"{v['name']} ({r}{', thrall' if 'thrall' in k else ''})", 'who': '', 'kit': str(v.get('kit') or ''), 'heightCm': float(v.get('heightCm') or 180)}; Un.PEOPLE[k] = Un.PEOPLE[k.replace('/', '--', 1)] = p
if __name__ == '__main__':
    n, seed = int((sys.argv + [12])[1]) if len(sys.argv) > 1 else 12, int(sys.argv[2]) if len(sys.argv) > 2 else 17
    R = set(os.listdir(Un.read.RAW)); U = sorted({f[:-7] for f in R if f.endswith('-2.json')}); U = [u for u in U if all(f'{u}-{k}.json' in R for k in range(3)) and os.path.exists(f'{Un.columns.OUT}/{u}.json')]; print(len(U), 'read so far'); random.seed(seed); random.shuffle(U); O = []; seen = set(); bad = 0
    for u in U:
        if len(O) == n or bad > 3: break
        if (r := u.split('--')[0]) in seen: continue
        try: O.append(Un.data(u)); seen.add(r)
        except Exception as e: import traceback; bad += 1; print('BUILD', u, traceback.format_exc()[-400:])
    json.dump(O, open(f'{H0}/raw/merc-units.json', 'w'), ensure_ascii=False)
    for o in O: print(o['k'], '|', o['name'], '|', o['how'], '/', o['told']['attack'], o['kind'], 'sheds', o['told']['sheds'], o['el'], '| fx', {a: [e['kind'] for e in f['fx']] for a, f in o['f'].items() if f['fx']}, '| wrong', o['wrong'], o['missing'])
