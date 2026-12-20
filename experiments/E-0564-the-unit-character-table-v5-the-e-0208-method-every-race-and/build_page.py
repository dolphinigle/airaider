"""E-0564: the mix page with the pilot tab. python3 build_page.py OUTDIR -> OUTDIR/index.html and OUTDIR/pilot/*.jpg"""
import glob, json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import pilot as P
out = sys.argv[1]; os.makedirs(out + '/pilot', exist_ok=True)
T = json.load(open(HERE + '/pilot/table.json')); S = {x['id']: x for x in json.load(open(HERE + '/pilot/stage.json'))}; rows = []
for c, (t, kind, job) in zip(T, P.UNITS):
    f = f'{HERE}/raw/pilot/{c["id"]}.png'; pic = ''
    if os.path.exists(f): pic = f'pilot/{c["id"]}.jpg'; Image.open(f).convert('RGB').save(f'{out}/{pic}', quality=88)
    rows.append(c | {'kind': kind, 'gender': t.split('-')[1], 'job': job.split(';')[0].split(' (')[0], 'pic': pic} | {k: S[c['id']][k] for k in ('moment', 'pose', 'setting')})
cnt = {}
for g in ('man', 'woman'):
    us = [r for r in rows if r['gender'] == g]; n = len(us)
    for key, f in (('bodies', 'body'), ('clothing', 'clothingFamily')):
        want = P.counts({x['label']: x['proposed'] for x in P.MIX[key][g]}, n); got = {}
        for r in us: k = r[f] or 'rags (thrall)'; got[k] = got.get(k, 0) + 1
        cnt[f'{g}|{f}'] = [[k, got.get(k, 0), want.get(k, 0)] for k in dict.fromkeys(list(want) + list(got))]
    share = {x['family']: x['proposed'] for x in P.MIX['archetypes'][g]['families']}
    cnt[f'{g}|archetype'] = sorted([[r['archetypeFamily'], share[r['archetypeFamily']]] for r in us], key=lambda x: -x[1])
# tab 4: the wolfkin men table (unit_table.py) and its few drawn rows
sys.argv = ['unit_table.py', '', 'wolfkin-man']; import unit_table as TB; from collections import Counter
R = TB.rows(); p4 = TB.D + '/pics'; pics = []
if os.path.exists(p4 + '/stage.json'):
    S4 = {x['id']: x for x in json.load(open(p4 + '/stage.json'))}; by = {x['id']: x for x in R}
    for i in [x['id'] for x in json.load(open(p4 + '/table.json'))]:
        f = f'{HERE}/raw/wolfkin-man/{i}.png'; pic = ''
        if os.path.exists(f): pic = f'pilot/wolfkin-man-{i}.jpg'; Image.open(f).convert('RGB').save(f'{out}/{pic}', quality=88)
        shots = []; plain = json.load(open(p4 + '/plain-places.json'))[i]
        for key, d, raw, title, note in (('k', 'prompts-bara', 'wolfkin-man-bara', '10. Dynamic pose, full bara body', plain), ('j', 'prompts-dynamic', 'wolfkin-man-dynamic', '9. Dynamic pose' + (', short body words' if i.startswith('two') else ''), plain), ('h', 'prompts-filllines', 'wolfkin-man-filllines', '8. Your wording, with cyan lines', plain), ('g', 'prompts-fill', 'wolfkin-man-fill', '7. Your wording, no lines', plain), ('e', 'prompts-lean2', 'wolfkin-man-lean2', '5. Lean, smaller faces', plain), ('f', 'prompts-lean2lines', 'wolfkin-man-lean2lines', '6. As 5, with cyan lines', plain), ('a', 'prompts', 'wolfkin-man', '1. Detailed location', S4[i]['setting']), ('b', 'prompts-plain', 'wolfkin-man-plain', '2. Plain location', plain),
                                         ('c', 'prompts-lean', 'wolfkin-man-lean', '3. Lean prompt, plain location', plain), ('d', 'prompts-lines', 'wolfkin-man-lines', '4. As 2, with cyan lines between the faces', plain)):
            if not os.path.exists(f'{p4}/{d}/{i}.txt'): continue
            f2 = f'{HERE}/raw/{raw}/{i}.png'; src = ''
            if os.path.exists(f2):
                src = f'pilot/{raw}-{i}.jpg'; Image.open(f2).convert('RGB').save(f'{out}/{src}', quality=86); import faces_check as FC; r = FC.look(f2)
                face = f'{sum(x == "clean" for x in r[3])} of 4 faces clean' if r[1] == 4 else f'{r[1]} faces found'
            pr = open(f'{p4}/{d}/{i}.txt').read(); shots.append({'title': title, 'place': note, 'src': src, 'prompt': pr, 'words': len(pr.split()), 'faces': '' if key in 'ghjk' else face if src else '', 'cuts': []})
            if key == 'h':
                for n in range(1, 5): Image.open(f'{HERE}/raw/cuts/{i}-{n}.png').resize((256, 256), Image.LANCZOS).save(f'{out}/pilot/cut-{i}-{n}.jpg', quality=90); shots[-1]['cuts'].append(f'pilot/cut-{i}-{n}.jpg')
        dyn = json.load(open(p4 + '/dynamic-poses.json')).get(i); pics.append(by[i] | {'dyn': dyn or '', 'shots': shots, 'pic': pic, 'job': by[i]['job'].split(' (')[0]} | {k: S4[i][k] for k in ('pose',)})
def table(folders):  # one finished table (TB): its rows, drawn samples and counts
    redone = set(''.join(open(f).read() for f in glob.glob(TB.D + '/redo-*.txt')).replace('\n', ' | ').split(' | ')) if TB.T == 'wolfkin-man' else set(); R = [x | ({'isNew': 1} if x['id'] in redone else {}) for x in TB.rows()]
    def samples(folder):  # a drawn set: its lean.json, prompts and pictures
        ps = f'{TB.D}/{folder}'; res = []; pre = '' if TB.T == 'wolfkin-man' else TB.T + '-'
        for x in json.load(open(ps + '/lean.json')) if os.path.exists(ps + '/lean.json') else []:
            i = x['id']; u = next(r for r in R if r['id'] == i); f = f'{HERE}/raw/{TB.T}-{folder}/{i}.png'; src = ''; pr = open(f'{ps}/prompts/{i}.txt').read()
            if os.path.exists(f): src = f'pilot/{pre}{folder}-{i}.jpg'; Image.open(f).convert('RGB').save(f'{out}/{src}', quality=90)
            res.append(u | {'job': u['job'].split(' (')[0], 'shot': {'title': 'Splash and faces', 'place': x['pose'] + ' ' + x['place'], 'src': src, 'prompt': pr, 'words': len(pr.split()), 'faces': '', 'cuts': []}})
        return res
    def against(R, f, want, rest=True):
        c = Counter(f(x) for x in R); return [[k, c.get(k, 0), want.get(k, 0)] for k in dict.fromkeys(list(want) + (list(c) if rest else []))]
    man = TB.GEN == 'man'; M, TH = [x for x in R if x['kind'] == 'merc'], [x for x in R if x['kind'] == 'thrall']; q = TB.Q[TB.T]; cw = {k: v for k, v in q['clothing'].items() if v}; fam = TB.MIX['archetypes'][TB.GEN]['families']
    MK = {'eye': 'damaged eye', 'face scar': 'big face scar', 'body scar': 'big body scar', 'tattoo': 'tattoos', 'fang or ear': 'gold fang or half ear'}; mk = lambda x: MK.get((x.get('mark') or '').split(':')[0], '')
    cnt = [['Scars and marks (305)', against([x for x in R if mk(x)], mk, {MK[k]: v[1] if man else 1 for k, v in TB.MARK.items()})], [f'Mercs: archetypes ({len(M)})', against(M, lambda x: x['archetypeFamily'], {x['family']: round(x['proposed'] * len(M) / 100) for x in sorted(fam, key=lambda x: -x['proposed'])})],
           ['Mercs: bodies', against(M, lambda x: x['body'], P.counts(q['body'], len(M)))], ['Mercs: clothing', against(M, lambda x: x['clothingFamily'], P.counts(cw, len(M)))],
           [f'Thralls: dispositions ({len(TH)})', against(TH, lambda x: x['disposition'], {x['name']: round(x['share'] * len(TH) / 100) for x in TB.MIX['thralls'][TB.GEN]['dispositions']})],
           ['Thralls: restraint weight', against(TH, lambda x: x['restraintWeight'], P.counts({'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20 if man else 12}, len(TH)))],
           ['Thralls: clothes', against(TH, lambda x: x['clothesKind'], P.counts({'rags': 50, 'worn-out': 50}, len(TH)))], ['Thralls: bodies', against(TH, lambda x: x['body'], P.counts(q['body'], len(TH)))]]
    return {'rows': R, 'counts': cnt, 'groups': [[g[1], ('Thrall: ' if g[0] == 'thrall' else '') + g[2].split(' (')[0] + (f' ({g[2].split("(")[1].split()[0]})' if g[4] == 'style' and 'Unorthodox' in g[2] else '')] for g in TB.groups()]} | {k: samples(f) for k, f in folders.items()}
T4 = table({'samples': 'sample5', 'marked': 'sample-marks'}) | {'pics': pics}
import importlib; sys.argv = ['unit_table.py', '', 'elf-woman']; importlib.reload(TB); T5 = table({'samples': 'sample5'}) | {'pics': [], 'marked': []}
LIST = []; os.makedirs(out + '/data', exist_ok=True)
for g in ('man', 'woman'):  # tab 6: every other finished table, one data file each
    for rc in TB.B.RACES:
        t = f'{rc}-{g}'
        if t in ('wolfkin-man', 'elf-woman') or not os.path.exists(f'{HERE}/tables/{t}/finish.done'): continue
        sys.argv = ['unit_table.py', '', t]; importlib.reload(TB); d = table({}); json.dump(d, open(f'{out}/data/{t}.json', 'w'), ensure_ascii=False, separators=(',', ':')); LIST.append([t, f'{TB.RW.capitalize() if t[0].islower() and rc in TB.B.KIN + ["elf", "orc"] else TB.RW} {"men" if g == "man" else "women"}', len(d['rows'])])
os.makedirs(out + '/demo', exist_ok=True); CHK = json.load(open(HERE + '/demo20-checks.json'))
def demo(folder):  # tab 7 (demo20) and tab 8 (splash5): drawn looks from the finished tables, lean prompts
    D_ = []
    for t in sorted(glob.glob(f'{HERE}/tables/*/{folder}/lean.json')):
        t = t.split('/')[-3]; R = {x['id']: x for f2 in glob.glob(f'{HERE}/tables/{t}/rows/*.json') for x in json.load(open(f2))}
        for x in json.load(open(f'{HERE}/tables/{t}/{folder}/lean.json')):
            i = x['id']; u = R[i]; f2 = f'{HERE}/raw/{t}-{folder}/{i}.png'; pic = ''; pr = open(f'{HERE}/tables/{t}/{folder}/prompts/{i}.txt').read(); rc, g = t.split('-')
            if os.path.exists(f2): pic = f'demo/{t}-{i}.webp' if folder == 'demo20' else f'demo/{t}-{folder}-{i}.webp'; Image.open(f2).save(f'{out}/{pic}', quality=90)
            D_.append(u | {'who': f'{rc.capitalize()} {g}', 'job': u['job'].split(' (')[0], 'pic': pic, 'prompt': pr, 'words': len(pr.split()), 'pose': x['pose'], 'place': x['place'], 'g': g, 'check': CHK.get(f'{t}/{i}' if folder == 'demo20' else f'{t}/{folder}/{i}', '')})
    return sorted(D_, key=lambda u: (u['g'], u['kind'], u['who']))
DEMO, SPL = demo('demo20'), demo('splash5')
js = lambda d: json.dumps(d, ensure_ascii=False).replace('</', '<\\/')
h = open(HERE + '/page-template.html').read()
open(out + '/index.html', 'w').write(h.replace('__CHANGED__', str(sum('isNew' in x for x in T4['rows']))).replace('__DATA__', js(json.load(open(HERE + '/distribution-proposal.json')))).replace('__PILOT__', js({'rows': rows, 'counts': cnt})).replace('__TABLE__', js(T4)).replace('__ELF__', js(T5)).replace('__LIST__', js(LIST)).replace('__DEMO__', js(DEMO)).replace('__SPLASH__', js(SPL)))
print(len(rows), 'units', sum(bool(r['pic']) for r in rows), 'pictures')
