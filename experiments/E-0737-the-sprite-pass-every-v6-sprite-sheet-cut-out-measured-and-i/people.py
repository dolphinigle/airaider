"""Who is on each sheet and where the sheet is -> people.json: id -> name, kit, heightCm, art lines, sheet, old (its E-0658 answers still hold).  ROUND=x python3 -B people.py"""
import sys, os, re, glob, json
ME = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(ME); g = lambda p: glob.glob(X + '/' + p)[0]; E10 = g('E-0710-*'); P10 = '/mnt/work/airaider-splash/pages/pose10/out/'; FX = '/mnt/work/airaider-splash/pages/fx/raw/'
S = {os.path.basename(f)[:-4].replace('--', '/'): f for f in glob.glob(P10 + '*.png')}
for e in ('E-0707-*', 'E-0710-*'): S.update({os.path.basename(f)[6:-4].replace('~', '/'): f for f in glob.glob(g(e) + '/raw/pics/sheet-*.png') if '~' in f})
sys.argv = ['x']; sys.path.insert(0, E10); os.environ['ROUND'] = 'x'
from work_all import R, A
r = {k[1]: v for k, v in R.items()}; a = {k[1]: v for k, v in A.items()}; L5 = {x['id']: x for x in json.load(open(g('E-0705-*') + '/sheet-lines.json'))}; key = lambda i: 'sheet-' + ('thrall-' if '/thrall-' in i else '') + i.split('/')[0] + '-' + i.rsplit('-', 1)[1]; B = {i: dict(z.split(': ', 1) for z in re.split(r' \| ', L5[key(i)]['artConcept']) if ': ' in z) for i in S if 'natural-or-beast' in i and key(i) in L5}; O = {}; bad = []
for i in sorted(S):
    q = a.get(i) or B.get(i) or {}; q = q.get('art', q)
    if i not in r or not r[i].get('heightCm') or not q.get('idle'): bad.append((i, i in r, sorted(q)[:4])); continue
    f = S[i]; m = os.path.getmtime(f); u = i.replace('/', '--'); old = P10 in f and all(os.path.exists(f'{FX}{u}-{k}.json') and os.path.getmtime(f'{FX}{u}-{k}.json') > m for k in range(3))
    O[i] = dict(name=r[i]['name'], kit=r[i]['kit'], heightCm=float(r[i]['heightCm']), art={k: q[k] for k in ('idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'a', 'b', 'windup', 'attack', 'carry', 'other') if q.get(k)}, sheet=os.path.realpath(f), old=old)
json.dump(O, open(ME + '/raw/people.json', 'w')); print(len(S), 'sheets', len(O), 'people', sum(x['old'] for x in O.values()), 'read before; left out', len(bad), bad[:6])
