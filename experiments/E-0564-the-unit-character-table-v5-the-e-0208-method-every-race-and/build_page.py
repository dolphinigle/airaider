"""E-0564: the mix page with the pilot tab. python3 build_page.py OUTDIR -> OUTDIR/index.html and OUTDIR/pilot/*.jpg"""
import glob, json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import pilot as P
out = sys.argv[1]; os.makedirs(out + '/pilot', exist_ok=True)
T = json.load(open(HERE + '/pilot/table.json')); S = {x['id']: x for x in json.load(open(HERE + '/pilot/stage.json'))}; rows = []
for c, (t, kind, job) in zip(T, P.UNITS):
    f = f'{HERE}/raw/pilot/{c["id"]}.png'; pic = ''
    if os.path.exists(f): pic = f'pilot/{c["id"]}.jpg'; Image.open(f).convert('RGB').save(f'{out}/{pic}', quality=88)
    rows.append(c | {'kind': kind, 'gender': t.split('-')[1], 'job': job.split(';')[0].split(' (')[0], 'pic': pic} | {k: S[c['id']][k] for k in ('moment', 'why', 'pose', 'setting')})
cnt = {}
for g in ('man', 'woman'):
    us = [r for r in rows if r['gender'] == g]; n = len(us)
    for key, f in (('bodies', 'body'), ('clothing', 'clothingFamily')):
        want = P.counts({x['label']: x['proposed'] for x in P.MIX[key][g]}, n); got = {}
        for r in us: k = r[f] or 'rags (thrall)'; got[k] = got.get(k, 0) + 1
        cnt[f'{g}|{f}'] = [[k, got.get(k, 0), want.get(k, 0)] for k in dict.fromkeys(list(want) + list(got))]
    share = {x['family']: x['proposed'] for x in P.MIX['archetypes'][g]['families']}
    cnt[f'{g}|archetype'] = sorted([[r['archetypeFamily'], share[r['archetypeFamily']]] for r in us], key=lambda x: -x[1])
js = lambda d: json.dumps(d, ensure_ascii=False).replace('</', '<\\/')
h = open(HERE + '/page-template.html').read()
open(out + '/index.html', 'w').write(h.replace('__DATA__', js(json.load(open(HERE + '/distribution-proposal.json')))).replace('__PILOT__', js({'rows': rows, 'counts': cnt})))
print(len(rows), 'units', sum(bool(r['pic']) for r in rows), 'pictures')
