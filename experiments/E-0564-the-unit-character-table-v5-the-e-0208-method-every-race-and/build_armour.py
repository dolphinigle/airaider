"""The armour pilot page (pt 1928). python3 build_armour.py OUTDIR -> OUTDIR/index.html and pics/*.webp. Shares come from unit-art.md section 9 (old) and pt 1928 (new)."""
import glob, json, os, re, sys
from collections import Counter
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; os.makedirs(out + '/pics', exist_ok=True)
load = lambda D, d: {x['id']: x for f in sorted(glob.glob(f'{D}/{d}/*.json')) for x in json.load(open(f))}
OLD = {'men': {'revealing': 22.2, 'skimpy': 17.3, 'non-revealing, body-hugging': 14.8, 'armour': 12.8, 'non-revealing, plain': 11.4, 'skintight': 9.9, 'military': 5.4, 'uniform, plain': 3.0, 'uniform, body-hugging': 2.2, 'costume': 1.0},
       'women': {'revealing': 25.2, 'skintight': 21.2, 'skimpy': 15.6, 'uniform, plain': 9.1, 'non-revealing, body-hugging': 7.2, 'armour': 7.2, 'uniform, body-hugging': 6.7, 'military': 5.7, 'non-revealing, plain': 2.0, 'costume': 0.2}}
def mix(g, th):
    o = {k: v * (.5 if th else 1) for k, v in OLD[g].items()}; tot = 50 if th else 100; arm = {('men', 0): 20, ('women', 0): 10, ('men', 1): 10, ('women', 1): 5}[g, th]; f = (tot - arm) / (sum(o.values()) - o['armour']); r = lambda x: round(x + 1e-9, 1)
    return ([['Rags', 50, 50]] if th else []) + [['Armour, all', r(o['armour']), arm, 'a'], ['heavy', None, r(arm * 2 / 3), 's'], ['light', None, r(arm / 3), 's']] + [[k[0].upper() + k[1:], r(v), r(v * f)] for k, v in o.items() if k != 'armour']
KIND = [('Full plate', r'full plate'), ('Mail', r'\bmail\b|hauberk|chain ?mail'), ('Scale or lamellar', r'\bscales?\b|lamellar'), ('Brigandine', r'brigandine'), ('Breastplate or half-plate', r'half-plate|breastplate|cuirass of|plate'), ('Padded', r'gambeson|arming|padded|quilted'), ('Leather', r'leather|hide|studded|cuirass')]
def make(x):  # the armour kind by its subtype first, then its clothes
    for s in (x['clothingSubtype'], x['clothes']):
        for n, p in KIND:
            if re.search(p, s, re.I): return n
    return 'Other'
name = lambda f: {'armored': 'armour'}.get(f, f.replace('armored, heavy', 'heavy armour').replace('armored, light', 'light armour')); CHK = json.load(open(H + '/armour4-checks.json'))
def page(T, title, folders, lede):  # one table: figures, before and after, pictures, every rewritten outfit
    D = f'{H}/tables/{T}'; A, B = load(D, 'rows-pre-armour'), load(D, 'rows'); LOG = [x for k in ('merc', 'thrall') for x in json.load(open(f'{D}/armour-{k}.json'))]
    EX = {x['id']: x for x in json.load(open(D + '/extra.json'))} if os.path.exists(D + '/extra.json') else {}
    lab = {x['id']: x['after']['clothingFamily'] for x in LOG}  # the writer's own heavy or light label, used for the old armoured looks too
    fam = lambda x, old: lab.get(x['id'], x['clothingFamily']) if old and x['clothingFamily'] == 'armored' else x['clothingFamily']
    def side(kind):
        a, b = (Counter(fam(x, o) for x in t.values() if x['kind'] == kind) for t, o in ((A, 1), (B, 0))); ar = lambda c: sum(v for k, v in c.items() if k.startswith('armored'))
        return [['Armour, all', ar(a), ar(b), 'a'], ['heavy', a['armored, heavy'], b['armored, heavy'], 's'], ['light', a['armored, light'], b['armored, light'], 's']] + ([['Rags', a[''], b['']]] if kind == 'thrall' else []) + [[k[0].upper() + k[1:], a[k], b[k]] for k, _ in a.most_common() if k and not k.startswith('armored')]
    def kinds(kind):
        a, b = (Counter(make(x) for x in t.values() if x['kind'] == kind and x['clothingFamily'].startswith('armored')) for t in (A, B)); return [[n, a[n], b[n]] for n, _ in KIND + [('Other', '')] if a[n] or b[n]]
    pics = []
    for F in folders:
        for x in json.load(open(f'{D}/{F}/lean.json')):
            i = x['id']; u = B[i]
            if i == 'two-handed-heavy-5' and F != 'brec': continue  # the first try, a cleaver barbarian: replaced
            f = f'{H}/raw/{T}-{F}/{i}.png'; pic = f'pics/{T}-{F}-{i}.webp'
            if not os.path.exists(f): print('no picture', T, F, i); continue
            Image.open(f).convert('RGB').save(f'{out}/{pic}', quality=90)
            pics.append({'pic': pic, 'name': u['name'], 'note': 'Your Brec concept, now in the table.' if F == 'brec' else '', 'twist': u['twist'], 'fam': name(u['clothingFamily']).capitalize(), 'sub': u['clothingSubtype'], 'body': u['body'], 'check': CHK.get(f'{T}/{i}', ''), 'prompt': open(f'{D}/{F}/prompts/{i}.txt').read()})
    cl = lambda x: {'fam': name(x['clothingFamily']), 'sub': x['clothingSubtype'], 'clothes': x['clothes'], 'pal': x['palette']}
    chg = [{'name': B[x['id']]['name'], 'twist': x['twist'], 'job': ('Thrall, ' if B[x['id']]['kind'] == 'thrall' else 'Merc, ') + x['job'].split(' (')[0], 'b': cl(A[x['id']]), 'a': cl(B[x['id']])} for x in LOG if x['rewritten']]
    m, t = side('merc'), side('thrall'); nm = sum(x['kind'] == 'merc' for x in B.values()); nt = len(B) - nm; fp = [sum(k[c] for q in ('merc', 'thrall') for k in kinds(q) if k[0] == 'Full plate') for c in (1, 2)]; own = sum(c['b']['fam'] == 'armour' for c in chg)
    print(T, 'changed outside the pass:', [i for i in B if A.get(i) != B[i] and i not in lab], len(chg), 'rewritten', own, 'were armour')
    return {'id': title.lower().replace(' ', '-'), 'title': title, 'lede': f'{len(chg)} of {len(B)} outfits were rewritten: {len(chg) - own} people put into armour, and {own} armoured looks turned into full plate or mail. ' + lede, 'pics': pics, 'chg': chg,
            'figs': [[f'{m[0][1]} → {m[0][2]}', f'armoured mercs, of {nm}'], [f'{t[0][1]} → {t[0][2]}', f'armoured thralls, of {nt}'], [f'{m[2][1] + t[2][1]} → {m[2][2] + t[2][2]}', 'in light armour'], [f'{fp[0]} → {fp[1]}', 'in full plate']],
            'wolf': [[f'Mercs, clothing ({nm})', m], [f'Thralls, clothing ({nt})', t], ['Mercs, kinds of armour', kinds('merc')], ['Thralls, kinds of armour', kinds('thrall')]]}
data = {'mix': [['Men, mercs', mix('men', 0)], ['Women, mercs', mix('women', 0)], ['Men, thralls', mix('men', 1)], ['Women, thralls', mix('women', 1)]],
        'tabs': [page('elf-woman', 'Elf women', ['armour5'], 'Everyone else is untouched.'), page('wolfkin-man', 'Wolfkin men', ['brec', 'armour-bara2', 'armour4'], 'One dual-wielder also had his wraps recoloured. Everyone else is untouched.')]}
os.makedirs(out + '/data', exist_ok=True); NM = {'northerner': 'Northern', 'westerner': 'Western', 'easterner': 'Eastern', 'southerner': 'Southern', 'orc': 'Orc', 'elf': 'Elf', 'catkin': 'Catkin', 'wolfkin': 'Wolfkin', 'dragonkin': 'Dragonkin'}; data['all'] = []
for g in ('man', 'woman'):  # every table: a line each, its outfits in data/TABLE.json
    for r in NM:
        t = f'{r}-{g}'; d = page(t, f'{NM[r]} {"men" if g == "man" else "women"}', [], ''); json.dump({'wolf': d['wolf'], 'chg': d['chg']}, open(f'{out}/data/{t}.json', 'w'), ensure_ascii=False)
        m, h = d['wolf'][0][1], d['wolf'][1][1]; nm = int(re.search(r'\d+', d['wolf'][0][0]).group()); data['all'].append([t, d['title'], m[0][1], m[0][2], m[1][2], m[2][2], round(100 * m[0][2] / nm), h[0][1], h[0][2], len(d['chg'])])
for g in ('man', 'woman'): L = [x for x in data['all'] if x[0].endswith('-' + g)]; print(g, 'mercs', sum(x[2] for x in L), '->', sum(x[3] for x in L), '| thralls', sum(x[7] for x in L), '->', sum(x[8] for x in L), '| outfits', sum(x[9] for x in L))
# the final table: every look, a file a table
for t in [f'{r}-{g}' for r in NM for g in ('man', 'woman')]:
    G = {}
    for x in load(f'{H}/tables/{t}', 'rows').values(): G.setdefault((x['kind'], x['job'].split(' (')[0]), []).append({'n': x['name'], 't': x['twist'], 'a': x['archetypeFamily'], 'd': x.get('disposition', ''), 'b': x['body'], 'h': x['heightCm'], 'f': name(x['clothingFamily'] or 'rags').capitalize(), 's': x['clothingSubtype'] or x.get('ragsCut', ''), 'c': x['clothes'], 'p': x['palette'], 'k': x['kit'], 'r': x.get('restraint', ''), 'm': x['mark'] or '', 'w': x['face'] + (f"; wings: {x['wings']}" if x.get('wings') else '')})
    json.dump([[k[0], k[1], v] for k, v in sorted(G.items(), key=lambda y: y[0])], open(f'{out}/data/full-{t}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# the random sample (demo_pick.py): a merc from every table, then the thralls; notes in demo24-checks.json
S = json.load(open(H + '/demo24.json')); DC = json.load(open(H + '/demo24-checks.json')) if os.path.exists(H + '/demo24-checks.json') else {}; data['demo'] = {'merc': [], 'thrall': []}
for t in [f'{r}-{g}' for r in NM for g in ('man', 'woman')]:
    B = load(f'{H}/tables/{t}', 'rows')
    for i in S[t]:
        f = f'{H}/raw/{t}-demo24/{i}.png'; u = B[i]; pic = f'pics/demo-{t}-{i}.webp'
        if not os.path.exists(f): print('no picture', t, i); continue
        Image.open(f).convert('RGB').save(f'{out}/{pic}', quality=88)
        data['demo'][u['kind']].append({'pic': pic, 'name': u['name'], 'note': '', 'twist': u['twist'], 'fam': name(u['clothingFamily'] or 'rags').capitalize(), 'sub': u['clothingSubtype'] or 'worn clothes', 'body': u['body'], 'check': DC.get(f'{t}/{i}', ''), 'prompt': open(f'{H}/tables/{t}/demo24/prompts/{i}.txt').read()})
# the splash demo (E-0613): the picked mercs, the writer's lines and the pictures
S13 = glob.glob(H + '/../E-0613-*')[0]; data['splash'] = []
for n, x, l in [(n, x, l) for n in ('2', '') for x, l in zip(json.load(open(f'{S13}/pick{n}.json')), json.load(open(f'{S13}/lines{n}.json')))]:
    k = x['table'] + '-' + x['id']; f = f'{S13}/raw/pics/{k}.png'; pic = f'pics/splash-{k}.webp'
    if not os.path.exists(f): print('no picture', k); continue
    im = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', im.size, (238, 234, 232, 255)); bg.alpha_composite(im); bg.convert('RGB').save(f'{out}/{pic}', quality=90)  # the faces' clear background shown on light grey
    data['splash'].append({'kind': 'first' if not n and l['kind'] == 'movement' else l['kind'], 'pic': pic, 'name': x['row']['name'], 'twist': x['row']['twist'], 'job': x['row']['job'].split(' (')[0], 'pose': l['pose'], 'place': l['place'], 'faces': l['faces'], 'prompt': open(f'{S13}/prompts/{k}.txt').read()})
# the wolfkin men mercs (E-0614): the drawn sample, then every written line
S14 = glob.glob(H + '/../E-0614-*')[0]; R14 = load(f'{H}/tables/wolfkin-man', 'rows'); L14 = {x['id']: x for f in sorted(glob.glob(S14 + '/batches/*.json')) for x in json.load(open(f))}; data['wsplash'] = []
for i in json.load(open(S14 + '/sample.json')):
    new = os.path.exists(f'{S14}/raw/picsb/{i}.png'); f = f'{S14}/raw/{"picsb" if new else "pics"}/{i}.png'; pic = f'pics/splash-wolfkin-man-{i}{"-b" if new else ""}.webp'; u, l = R14[i], L14[i]  # picsb: redrawn with the background said last
    if not os.path.exists(f): print('no picture', i); continue
    Image.open(f).convert('RGBA').save(f'{out}/{pic}', quality=90)  # its own transparency kept: the page shows a checkerboard where it is clear
    data['wsplash'].append({'kind': l['kind'], 'pic': pic, 'name': u['name'], 'twist': u['twist'], 'job': u['job'].split(' (')[0], 'pose': l['pose'], 'place': l['place'], 'faces': l['faces'], 'new': new, 'prompt': open(f'{S14}/{"prompts-2" if new else "prompts-1"}/{i}.txt').read()})
data['wlines'] = [[R14[i]['name'], R14[i]['job'].split(' (')[0], l['kind'], l['pose'], l['place']] for i, l in sorted(L14.items(), key=lambda y: (R14[y[0]]['job'], y[0]))]
data['wcount'] = [[k, sum(l['kind'] == k for l in L14.values())] for k in ('movement', 'attitude', 'quiet')]
# the thrall pilot (E-0618): one thrall a disposition, 16 drawn, 12 as words only
S18 = glob.glob(H + '/../E-0618-*')[0]; data['tsplash'] = []; DG = json.load(open(S18 + '/dispositions.json'))
for x, l in zip(json.load(open(S18 + '/pick.json')), json.load(open(S18 + '/lines.json'))):
    k = l['id']; f = f'{S18}/raw/picsb/{k}.png'; pic = f'pics/splash-{k}.webp' if os.path.exists(f) else ''; r = x['row']
    if x['draw'] and not pic: print('no picture', k)
    if pic: Image.open(f).convert('RGBA').save(f'{out}/{pic}', quality=90)
    data['tsplash'].append({'new': False, 'pic': pic, 'name': r['disposition'], 'gloss': DG[r['disposition']], 'who': r['name'].removesuffix(' thrall'), 'twist': r['twist'], 'job': r['job'].split(' (')[0], 'res': l['res'], 'pose': l['pose'], 'place': l['place'], 'faces': l['faces'], 'prompt': open(f'{S18}/prompts/{k}.txt').read() if pic else ''})
# the wolfkin men thralls (E-0619): all 105 written, ten drawn
S19 = glob.glob(H + '/../E-0619-*')[0]; data['wtsplash'] = []; L19 = {x['id']: x for g in glob.glob(S19 + '/batches/*.json') for x in json.load(open(g))}; W19 = json.load(open(S19 + '/sample.json'))
R19 = {x['id']: x for g in glob.glob(H + '/tables/wolfkin-man/rows/*.json') for x in json.load(open(g)) if x['kind'] == 'thrall'}; assert set(L19) == set(R19), len(L19)
O19 = {x['id']: x for g in glob.glob(S19 + '/batches-3/*.json') for x in json.load(open(g))}  # the first writing, before the thrall-life brief (pt 2010)
def webp(src, name):
    o = f'{out}/pics/{name}.webp'  # an unchanged picture is not saved again (copy the last page with cp -rp)
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(src): Image.open(src).convert('RGBA').save(o, quality=90)
    return f'pics/{name}.webp'
for k in W19 + sorted(i for i in L19 if i not in W19):
    l, r = L19[k], R19[k]; f = f'{S19}/raw/lifek/{k}.png'; pic = webp(f, f'life-wm-{k}') if k in W19 and os.path.exists(f) else ''; old = {}
    if k in W19 and not pic: print('no picture', k)
    if k in W19: old = {'pic': webp(next(g for g in (f'{S19}/raw/magk/{k}.png', f'{S19}/raw/pics/{k}.png') if os.path.exists(g)), f'splash-wm-{k}'), 'pose': O19[k]['pose'], 'place': O19[k]['place']}
    data['wtsplash'].append({'pic': pic, 'old': old, 'name': r['name'].removesuffix(' thrall'), 'disp': r['disposition'], 'twist': r['twist'], 'job': r['job'].split(' (')[0], 'kind': l['kind'], 'res': l['res'], 'pose': l['pose'], 'place': l['place'], 'faces': l['faces'], 'prompt': open(f'{S19}/prompts-life/{k}.txt').read() if pic else ''})
# the elf women (E-0620), mercs and thralls: every line, the drawn sample first
S20 = glob.glob(H + '/../E-0620-*')[0]; R20 = {x['id']: x for g in glob.glob(H + '/tables/elf-woman/rows/*.json') for x in json.load(open(g))}; data['ew'] = {}
for K in ('merc', 'thrall'):
    B20 = f'{S20}/elf-woman-{K}'; W20 = json.load(open(B20 + '/sample.json')); L20 = {x['id']: x for g in sorted(glob.glob(B20 + '/batches/*.json')) for x in json.load(open(g))}; data['ew'][K] = []; assert len(L20) == sum(r['kind'] == K for r in R20.values())
    for k in W20 + [k for k in L20 if k not in W20]:
        l, r = L20[k], R20[k]; f = f'{S20}/raw/elf-woman-{K}/keyed/{k}.png'; pic = webp(f, f'ew-{k}') if k in W20 and os.path.exists(f) else ''
        if k in W20 and not pic: print('no picture', k)
        data['ew'][K].append({'pic': pic, 'name': r['name'].removesuffix(' thrall'), 'disp': r.get('disposition', ''), 'twist': r['twist'], 'job': r['job'].split(' (')[0], 'kind': l['kind'], 'res': l.get('res', ''), 'pose': l['pose'], 'place': l['place'], 'faces': l['faces'], 'prompt': open(f'{B20}/prompts/{k}.txt').read() if pic else ''})
# the elf ears (E-0620, the designer: "the elf ears are way too long on some lol"): old, then the shorter wordings and ears under the hair
data['ears'] = []
for v, i in [('b', i) for i in ('cooking-5', 'smithing-4', 'tailoring-4', 'thrall-nature-3')] + [('c', i) for i in ('lore-1', 'thrall-melee-1', 'weapon-and-shield-1', 'thrall-negotiation-3')]:
    data['ears'].append({'name': R20[i]['name'].removesuffix(' thrall'), 'set': v, 'pics': [['Before', f'pics/ew-{i}.webp']] + [[t, webp(f'{S20}/raw/ears/k{q}/{i}.png', f'ear{q}-{i}')] for q, t in ([('a', 'A: "pointed ears"'), ('b', 'B: "only a little longer than human ears"')] if v == 'b' else [('c', 'First try: ' + ('hidden altogether' if i in ('thrall-melee-1', 'weapon-and-shield-1') else 'only a part shows'))] + ([('d', 'Now: the tips peek out')] if i in ('thrall-melee-1', 'weapon-and-shield-1') else []))]})
# every race (E-0621): two mercs and two thralls drawn for each race and gender
S21 = glob.glob(H + '/../E-0621-*')[0]; sys.path.insert(0, S21); import cross as X21; P21 = json.load(open(S21 + '/sample.json')); data['races'] = []
for q in X21.RACES:
    for g in ('man', 'woman'):
        t = f'{q}-{g}'; R21 = X21.rows(t)
        for K in ('merc', 'thrall'):
            L21 = X21.lines(t, K); assert len(L21) == sum(r['kind'] == K for r in R21.values()), t
            c21 = lambda i: dict(id=i, name=R21[i]['name'].removesuffix(' thrall'), disp=R21[i].get('disposition', ''), twist=R21[i]['twist'], job=R21[i]['job'].split(' (')[0], kind=L21[i]['kind'], res=L21[i].get('res', ''), pose=L21[i]['pose'], place=L21[i]['place'], faces=L21[i]['faces'])
            for i in P21[t][K]:
                B = X21.where(t, K); f = next((f for f in (f'{S20}/raw/{t}-{K}/keyed/{i}.png', f'{B}/raw/lifek/{i}.png', f'{B}/raw/picsb/{i}.png', f'{B}/raw/pics/{i}.png') if os.path.exists(f)), None); pr = next((p for p in (f'{B}/prompts-life/{i}.txt', f'{B}/prompts-2/{i}.txt', f'{B}/prompts-1/{i}.txt', f'{B}/prompts/{i}.txt') if os.path.exists(p)), None)
                again = glob.glob(f'{H}/../E-0625-*/raw/pilot/keyed/{t}-{i}.png'); f = again[0] if again else f  # drawn again after the designer's look (D-1103 point 2060)
                if not f: print('no picture', t, i)
                o = c21(i); m = re.search(r'1 neutral: (.*?); 2 happy: (.*?); 3 serious and angry: (.*?); 4 shocked: (.*?)\.\n', open(pr).read()) if pr else None; o['faces'] = list(m.groups()) if m else o['faces']  # as drawn: some angry faces were rewritten later
                data['races'].append(o | dict(race=q, gen=g, th=K == 'thrall', pic=webp(f, f'r-{t}-{i}') if f else '', prompt=open(pr).read() if pr else ''))
# the dragonkin men with their own heads (E-0625), two winged women, and the four pictures drawn again
S25 = glob.glob(H + '/../E-0625-*')[0]; data['drag'] = []; E25 = {(k, x['id']): x for k in ('merc', 'thrall') for x in json.load(open(f'{S25}/extras-{k}.json'))}
N25 = json.load(open(S25 + '/pilot-5.json')); O25 = []
for z in json.load(open(S25 + '/pilot-4.json')) + json.load(open(S25 + '/pilot-3.json')) + json.load(open(S25 + '/pilot-2.json')) + json.load(open(S25 + '/pilot.json')):
    if z not in N25 + O25 and z[2] != 'firearm-2': O25.append(z)  # the artilleryman's new picture was refused by the image filter: held
for t, K, i in N25 + O25:
    r, l = X21.rows(t)[i], X21.lines(t, K)[i]; k = f'{S25}/raw/pilot/keyed/{t}-{i}.png'; e_ = E25.get((K, i), {}) if t == 'dragonkin-man' else {}
    data['drag'].append(dict(name=r['name'].removesuffix(' thrall'), g='new' if [t, K, i] in N25 else 'men' if t == 'dragonkin-man' else 'women' if t == 'dragonkin-woman' else 'again', th=K == 'thrall', tag=' · '.join(z for z in (e_.get('dino', ''), 'wings' if r.get('wings') else '', 'pillory' if 'plank' in l.get('res', '') else '') if z), look=(lambda m: m.group(1) if m and t == 'dragonkin-man' else l['look'])(re.search(r'(?:a dinosaur man|anthro dragon): (.*?); an? ', open(f'{S25}/raw/pilot/prompts/{t}-{i}.txt').read())), pose=l['pose'], faces=l['faces'], pic=webp(k, f'd-{t}-{i}') if os.path.exists(k) else '', prompt=open(f'{S25}/raw/pilot/prompts/{t}-{i}.txt').read()))
# the women's boldest outfits (the designer, 2026-12-23: "whats the sexiest one we have?", "can you pilot them"), from the big run E-0626
data['bold'] = []; D26 = '/mnt/work/airaider-splash'
for g26, t, i in ((g, *z.split('/')) for g in ('women', 'leotards', 'bikinis', 'newbikinis', 'newleotards') for z in open(glob.glob(H + '/../E-0626-*')[0] + f'/bold-{g}.txt').read().split()):
    r, l = X21.rows(t)[i], X21.lines(t, 'merc')[i]; f = f'{D26}/keyed/{t}/{i}.png'
    if not os.path.exists(f): print('no picture', t, i)
    data['bold'].append(dict(g=g26, name=r['name'], pic=webp(f, f'b-{t}-{i}') if os.path.exists(f) else '', fam=r['clothingFamily'], body=r['body'], clothes=r['clothes'], pose=l['pose'], prompt=open(f'{D26}/prompts/{t}/{i}.txt').read()))
# the v5 in-game redraw on the new rules (E-0622): its five test pictures
S22 = glob.glob(H + '/../E-0622-*')[0]; data['v5'] = []
for i, n in (('02-westerner-woman', 'Westerner woman, merc'), ('05-elf-woman', 'Elf woman, merc'), ('08-dragonkin-man', 'Dragonkin man, merc'), ('09-wolfkin-man-thrall', 'Wolfkin man, thrall, first try'), ('r5-09-wolfkin-man-thrall', 'Wolfkin man, thrall, after the thrall-life fix')):
    k = f'{S22}/raw/keyed/{i}.png'; data['v5'].append({'name': n, 'pic': webp(k, f'v5-{i}') if os.path.exists(k) else '', 'prompt': open(f'{S22}/prompts/{i}.txt').read()})
open(out + '/index.html', 'w').write(open(H + '/armour-template.html').read().replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/')))
for t in []: print(t['title'], t['lede'], json.dumps(t['figs'], ensure_ascii=False), json.dumps(t['wolf'][2:], ensure_ascii=False))
