"""mix.json + ideas.json -> page/out/ (index.html, ideas.json, pictures)."""
import json, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); M = json.load(open(H + '/../mix.json')); I = json.load(open(H + '/../ideas.json')); D = json.load(open(H + '/../../../docs/design/enemy-concepts-data.json'))
n = {t['name']: t['id'] for t in D['types']}; M['ids'] = [[n[t['name']], t['name']] for t in M['types']]; M['types'] = [dict(name=t['name'], people=t['people'], wear=t['wear'], feel=t['feel']) for t in M['types']]
os.makedirs(H + '/out', exist_ok=True); open(H + '/out/index.html', 'w').write(open(H + '/template.html').read().replace('/*MIX*/', json.dumps(M, ensure_ascii=False))); shutil.copy(H + '/../ideas.json', H + '/out/ideas.json')
for i in (3, 4, 6): shutil.copy(f'{H}/s{i}.webp', H + '/out/')
print(sum(map(len, I.values())), 'ideas,', len(I), 'factions')
