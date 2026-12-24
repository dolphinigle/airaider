"""mix.json + archetypes.py -> page/out/ (index.html, pictures)."""
import json, os, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); M = json.load(open(H + '/../mix.json')); D = json.load(open(H + '/../../../docs/design/enemy-concepts-data.json'))
sys.path.insert(0, H + '/..'); import archetypes as A; M['arch'] = A.ARCH
n = {t['name']: t['id'] for t in D['types']}; M['ids'] = [[n[t['name']], t['name']] for t in M['types']]; M['types'] = [dict(name=t['name'], people=t['people'], wear=t['wear'], feel=t['feel'], out=A.OUT[t['name']]) for t in M['types']]
os.makedirs(H + '/out', exist_ok=True); open(H + '/out/index.html', 'w').write(open(H + '/template.html').read().replace('/*MIX*/', json.dumps(M, ensure_ascii=False)))
for i in (3, 4, 6): shutil.copy(f'{H}/s{i}.webp', H + '/out/')
print('built')
