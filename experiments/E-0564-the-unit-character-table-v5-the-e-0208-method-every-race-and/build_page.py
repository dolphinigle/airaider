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
# tab 4: the wolfkin men table (table.py) and its few drawn rows
sys.argv = ['table.py', '', 'wolfkin-man']; import table as TB; from collections import Counter
R = TB.rows(); p4 = TB.D + '/pics'; pics = []
if os.path.exists(p4 + '/stage.json'):
    S4 = {x['id']: x for x in json.load(open(p4 + '/stage.json'))}; by = {x['id']: x for x in R}
    for i in [x['id'] for x in json.load(open(p4 + '/table.json'))]:
        f = f'{HERE}/raw/wolfkin-man/{i}.png'; pic = ''
        if os.path.exists(f): pic = f'pilot/wolfkin-man-{i}.jpg'; Image.open(f).convert('RGB').save(f'{out}/{pic}', quality=88)
        pics.append(by[i] | {'pic': pic, 'job': by[i]['job'].split(' (')[0]} | {k: S4[i][k] for k in ('why', 'pose')})
def against(R, f, want, rest=True):
    c = Counter(f(x) for x in R); return [[k, c.get(k, 0), want.get(k, 0)] for k in dict.fromkeys(list(want) + (list(c) if rest else []))]
M, TH = [x for x in R if x['kind'] == 'merc'], [x for x in R if x['kind'] == 'thrall']; q = TB.Q[TB.T]; cw = {k: v for k, v in q['clothing'].items() if v}; fam = TB.MIX['archetypes'][TB.GEN]['families']; worn = [x for x in TH if x['clothesKind'] == 'worn-out']
counts4 = [[f'Mercs: archetypes ({len(M)})', against(M, lambda x: x['archetypeFamily'], {x['family']: round(x['proposed'] * len(M) / 100) for x in sorted(fam, key=lambda x: -x['proposed'])})],
           ['Mercs: bodies', against(M, lambda x: x['body'], P.counts(q['body'], len(M)))], ['Mercs: clothing', against(M, lambda x: x['clothingFamily'], P.counts(cw, len(M)))],
           [f'Thralls: dispositions ({len(TH)})', against(TH, lambda x: x['disposition'], {x['name']: round(x['share'] * len(TH) / 100) for x in TB.MIX['thralls'][TB.GEN]['dispositions']})],
           ['Thralls: restraint weight', against(TH, lambda x: x['restraintWeight'], P.counts({'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20}, len(TH)))],
           ['Thralls: clothes', against(TH, lambda x: x['clothesKind'], P.counts({'rags': 50, 'worn-out': 50}, len(TH)))], ['Thralls: bodies', against(TH, lambda x: x['body'], P.counts(q['body'], len(TH)))]]
T4 = {'rows': R, 'pics': pics, 'counts': counts4, 'groups': [[g[1], ('Thrall: ' if g[0] == 'thrall' else '') + g[2].split(' (')[0] + (f' ({g[2].split("(")[1].split()[0]})' if g[4] == 'style' and 'Unorthodox' in g[2] else '')] for g in TB.groups()]}
js = lambda d: json.dumps(d, ensure_ascii=False).replace('</', '<\\/')
h = open(HERE + '/page-template.html').read()
open(out + '/index.html', 'w').write(h.replace('__DATA__', js(json.load(open(HERE + '/distribution-proposal.json')))).replace('__PILOT__', js({'rows': rows, 'counts': cnt})).replace('__TABLE__', js(T4)))
print(len(rows), 'units', sum(bool(r['pic']) for r in rows), 'pictures')
