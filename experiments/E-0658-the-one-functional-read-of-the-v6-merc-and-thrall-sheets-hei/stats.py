"""E-0658: the finished data in numbers, and FX/failed.json: sheets whose height fell back or whose points failed.  python3 -B stats.py"""
import glob, collections; from fxlib import *; import read as R
D = json.load(open(FX + '/points.json')); C = collections.Counter; S = lambda c: '  '.join(f'{k} {v}' for k, v in c.most_common()); print(len(D), 'sheets,', sum(not d['missing'] for d in D.values()), 'with all 14 pictures; missing', {u: d['missing'] for u, d in D.items() if d['missing']})
print('height from', S(C(d['height']['source'] if d['height'] else 'none' for d in D.values())), '| why the plain read was not taken as it stood', S(C(d['height'].get('why_alpha') for d in D.values() if d['height'])))
p = [d['px_per_cm'] for d in D.values() if d['px_per_cm']]; t = [d['px_per_cm'] * d['height']['height_cm'] for d in D.values() if d['px_per_cm']]; q = [d['height']['idle_to_standing'] for d in D.values() if d['height'] and d['height'].get('idle_to_standing')]
for n, v in (('px per cm', p), ('figure px, head to sole', t), ('idle to standing pictures', q)): print(n, [round(float(np.percentile(v, x)), 2) for x in (0, 1, 10, 50, 90, 99, 100)])
B = {}; I = C(); IT = C(); g = lambda u: u.split('--')
for u, d in D.items():
    for n, f in d['frames'].items():
        for k in R.F.BODY + R.EXTRA: w = f['how'].get(k, 'hidden'); B.setdefault(k, C())[w] += 1; B.setdefault('* ' + n, C())[w] += 1
        for i in f['items']: IT['ok' if i['ok'] else 'failed'] += 1; IT[i['shape'] + ('' if i['ok'] else ' failed')] += 1; [I.update([w]) for w in i['from'].values()]
for k, v in B.items(): print(f'  {k:12}', S(v))
print('items', S(IT)); print('item points', S(I)); print('arcs', sum(len(d['arcs']) for d in D.values()), 'through a read point', sum('via' in a for d in D.values() for a in d['arcs'].values()), '| loose', sum(len(f['loose']) for d in D.values() for f in d['frames'].values()), 'still', sum(bool(f['still']) for d in D.values() for f in d['frames'].values()), 'sources', S(C(s['type'] for d in D.values() for f in d['frames'].values() for s in f['sources'])))
print('flags', S(C(re.sub(r'^[\w-]+: ', '', x) if 'lines' not in x else 'sheet lines' for d in D.values() for x in d['flags']).__class__(dict(C(re.sub(r'^[\w-]+: ', '', re.sub(r'length [\d.]+x', 'length', x)) if 'lines' not in x else 'sheet lines' for d in D.values() for x in d['flags']).most_common(28)))))
bad = {}
for u, d in D.items():
    w = {}; h = d['height']
    if not h or h['source'] in ('alpha', 'crown', 'standing'): w['height'] = h['source'] if h else 'none'
    if h and h.get('idle_to_standing') and h['source'] != 'standing' and not .84 <= h['idle_to_standing'] <= 1.2: w['height odd'] = h['idle_to_standing']
    if d['missing']: w['not read'] = d['missing']
    b = [f'{n}:{k}' for n, f in d['frames'].items() for k, v in f['how'].items() if v in ('failed', 'fallback')]; i = [f'{n}:{i["shape"]}' for n, f in d['frames'].items() for i in f['items'] if not i['ok']]
    if b: w['points'] = b
    if i: w['items'] = i
    if w: bad[u] = w
json.dump(bad, open(FX + '/failed.json', 'w'), indent=0); print('failed.json:', len(bad), 'sheets | height', sum('height' in w for w in bad.values()), 'height odd', sum('height odd' in w for w in bad.values()), 'not read', sum('not read' in w for w in bad.values()), 'a body point', sum('points' in w for w in bad.values()), 'a held thing', sum('items' in w for w in bad.values()))
K = collections.defaultdict(lambda: [0, 0])
for u, d in D.items():
    x = len(bad.get(u, {}).get('points', [])) + len(bad.get(u, {}).get('items', []))
    for k in (g(u)[0], g(u)[1].rsplit('-', 1)[0], 'thrall' if '--thrall' in u else 'merc'): K[k][0] += x; K[k][1] += 1
print('failed or fallback points a sheet, worst kinds', [(k, round(a / b, 2)) for k, (a, b) in sorted(K.items(), key=lambda z: -z[1][0] / z[1][1])[:14]], 'best', [(k, round(a / b, 2)) for k, (a, b) in sorted(K.items(), key=lambda z: z[1][0] / z[1][1])[:6]])
