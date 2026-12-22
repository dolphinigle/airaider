"""E-0611 step 5: the shares. python3 count.py -> raw/count.json and a printed table. Each unit counts once per kind of art, a unit's costumes apart. Skins with the base's silhouette take its answer (raw/same.json)."""
import json, re, os, csv, glob, collections
C = collections.Counter; R = {}
for f in ('raw/read-rest.jsonl', 'raw/read-main.jsonl'):
    if os.path.exists(f): R.update({j['id']: j for j in map(json.loads, open(f))})
same = json.load(open('raw/same.json')) if os.path.exists('raw/same.json') else {}
L = json.load(open('raw/list.json')); old = {}
for r in csv.DictReader(open(glob.glob('../E-0048*/samples/census.csv')[0])): old[(r['game'], re.sub(r'\W', '', r['name'].lower()))] = r
def kind(x):
    if x['game'] == 'NIKKE': return 'NIKKE, unit' if x['base'] else 'NIKKE, costume'
    if x['game'] == 'FGO': return {'ascension 1': 'FGO, stage 1', 'ascension 2': 'FGO, stage 2', 'ascension 3': 'FGO, stage 3', 'ascension 4': 'FGO, final art'}.get(x['art'], 'FGO, costume')
    if 'ADV' in x['art']: return 'LAH, dialogue'
    if '_skin' in x['art']: return 'LAH, skin'
    return 'LAH, sidekick' if re.search(r'_s\d+$', x['art']) else 'LAH, hero' if x['art'].endswith('h01') else 'LAH, hero evolved'
rows = []; no = C()
for x in L:
    k = kind(x); r = R.get(x['id']) or R.get(same.get(x['id'], ''))
    if not r: no[k] += 1; continue
    o = old.get((x['game'], re.sub(r'\W', '', x['name'].lower()))) or {}
    rows.append({**x, **{a: r[a] for a in ('body', 'energy', 'doing', 'eyes', 'scene', 'who', 'pose')}, 'kind': k, 'gender': x.get('gender') or o.get('gender') or ('female' if x['game'] == 'NIKKE' else ''), 'build': o.get('body', ''), 'arch': o.get('archetype_family', '')})
json.dump(rows, open('raw/count.json', 'w'), ensure_ascii=False)
def sh(v, key, order=None):
    c = C(x[key] for x in v); n = len(v) or 1; return ' '.join(f'{k} {100 * c[k] / n:.0f}' for k in (order or [k for k, _ in c.most_common()]) if c[k])
if __name__ == '__main__':
    one = [x for x in rows if x['who'] != 'not a person']; print('pictures', len(rows), 'not a person', len(rows) - len(one), 'not read', dict(no))
    ks = ['LAH, hero', 'LAH, hero evolved', 'LAH, sidekick', 'LAH, skin', 'NIKKE, unit', 'NIKKE, costume', 'FGO, stage 1', 'FGO, stage 2', 'FGO, stage 3', 'FGO, final art', 'FGO, costume']
    for k in ks:
        v = [x for x in one if x['kind'] == k]; print(f'\n{k}: {len(v)} pictures, {len({x["unit"] for x in v})} units')
        for a in ('energy', 'body', 'eyes', 'doing', 'scene'): print('  ', a, '|', sh(v, a, ['action', 'attitude', 'still'] if a == 'energy' else None))
    M = [x for x in one if x['kind'] in ('LAH, hero', 'LAH, hero evolved', 'LAH, sidekick', 'NIKKE, unit', 'FGO, final art')]
    for key, least in (('build', 12), ('arch', 14), ('gender', 20)):
        print('\nby', key); c = C(x[key] for x in M if x[key])
        for b, n in c.most_common():
            if n >= least: print(f'   {b} ({n}):', sh([x for x in M if x[key] == b], 'energy', ['action', 'attitude', 'still']))
    f = 'raw/read-again.jsonl'
    if os.path.exists(f):
        A = [json.loads(l) for l in open(f)]; A = [(a, R[a['id']]) for a in A if a['id'] in R]
        print('\nsecond read, same answer of', len(A), {k: f'{100 * sum(a[k] == b[k] for a, b in A) / len(A):.0f}%' for k in ('energy', 'body', 'eyes', 'doing', 'scene')}, C((b['energy'], a['energy']) for a, b in A if a['energy'] != b['energy']))
