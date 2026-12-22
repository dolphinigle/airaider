"""The armour pilot page (pt 1928). python3 build_armour.py OUTDIR -> OUTDIR/index.html and pics/*.webp. Shares come from unit-art.md section 9 (old) and pt 1928 (new)."""
import glob, json, os, re, sys
from collections import Counter
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D = H + '/tables/wolfkin-man'; out = sys.argv[1]; os.makedirs(out + '/pics', exist_ok=True)
load = lambda d: {x['id']: x for f in sorted(glob.glob(f'{D}/{d}/*.json')) for x in json.load(open(f))}
A, B = load('rows-pre-armour'), load('rows'); LOG = [x for k in ('merc', 'thrall') for x in json.load(open(f'{D}/armour-{k}.json'))]
OLD = {'men': {'revealing': 22.2, 'skimpy': 17.3, 'non-revealing, body-hugging': 14.8, 'armour': 12.8, 'non-revealing, plain': 11.4, 'skintight': 9.9, 'military': 5.4, 'uniform, plain': 3.0, 'uniform, body-hugging': 2.2, 'costume': 1.0},
       'women': {'revealing': 25.2, 'skintight': 21.2, 'skimpy': 15.6, 'uniform, plain': 9.1, 'non-revealing, body-hugging': 7.2, 'armour': 7.2, 'uniform, body-hugging': 6.7, 'military': 5.7, 'non-revealing, plain': 2.0, 'costume': 0.2}}
def mix(g, th):
    o = {k: v * (.5 if th else 1) for k, v in OLD[g].items()}; tot = 50 if th else 100; arm = {('men', 0): 20, ('women', 0): 10, ('men', 1): 10, ('women', 1): 5}[g, th]; f = (tot - arm) / (sum(o.values()) - o['armour']); r = lambda x: round(x + 1e-9, 1)
    return ([['Rags', 50, 50]] if th else []) + [['Armour, all', r(o['armour']), arm, 'a'], ['heavy', None, r(arm * 2 / 3), 's'], ['light', None, r(arm / 3), 's']] + [[k[0].upper() + k[1:], r(v), r(v * f)] for k, v in o.items() if k != 'armour']
lab = {x['id']: x['after']['clothingFamily'] for x in LOG}  # the writer's own heavy or light label, used for the old armoured looks too
def fam(x, old): return lab.get(x['id'], x['clothingFamily']) if old and x['clothingFamily'] == 'armored' else x['clothingFamily']
def wolf(kind):
    P = [[fam(x, o) for x in T.values() if x['kind'] == kind] for T, o in ((A, 1), (B, 0))]; a, b = map(Counter, P); ar = lambda c: sum(v for k, v in c.items() if k.startswith('armored'))
    return [['Armour, all', ar(a), ar(b), 'a'], ['heavy', a['armored, heavy'], b['armored, heavy'], 's'], ['light', a['armored, light'], b['armored, light'], 's']] + ([['Rags', a[''], b['']]] if kind == 'thrall' else []) + [[k[0].upper() + k[1:], a[k], b[k]] for k, _ in a.most_common() if k and not k.startswith('armored')]
KIND = [('Full plate', r'full plate'), ('Mail', r'\bmail\b|hauberk|chain ?mail'), ('Scale or lamellar', r'\bscales?\b|lamellar'), ('Brigandine', r'brigandine'), ('Breastplate or half-plate', r'half-plate|breastplate|cuirass of|plate'), ('Padded', r'gambeson|arming|padded|quilted'), ('Leather', r'leather|hide|studded|cuirass')]
def make(x):  # the armour kind by its subtype first, then its clothes
    for s in (x['clothingSubtype'], x['clothes']):
        for n, p in KIND:
            if re.search(p, s, re.I): return n
    return 'Other'
def kinds(kind):
    a, b = (Counter(make(x) for x in T.values() if x['kind'] == kind and x['clothingFamily'].startswith('armored')) for T in (A, B)); return [[n, a[n], b[n]] for n, _ in KIND + [('Other', '')] if a[n] or b[n]]
name = lambda f, i: {'armored': 'armour'}.get(f, f.replace('armored, heavy', 'heavy armour').replace('armored, light', 'light armour'))
EX = {x['id']: x for x in json.load(open(D + '/extra.json'))}; CHK = json.load(open(H + '/armour4-checks.json')) if os.path.exists(H + '/armour4-checks.json') else {}; pics = []
for F, x in [(F, x) for F in ('armour-bara2', 'armour4') for x in json.load(open(f'{D}/{F}/lean.json'))]:
    i = x['id']; u = B.get(i) or EX[i]; Image.open(f'{H}/raw/wolfkin-man-{F}/{i}.png').convert('RGB').save(f'{out}/pics/{i}.webp', quality=90)
    pics.append({'pic': f'pics/{i}.webp', 'name': u['name'], 'note': '' if i in B else 'New, written in the spirit of Brec. Not in the table yet.' if i in EX else '', 'twist': u['twist'], 'fam': name(u['clothingFamily'], i).capitalize(), 'sub': u['clothingSubtype'], 'body': u['body'], 'check': CHK.get(i, ''), 'prompt': open(f'{D}/{F}/prompts/{i}.txt').read()})
side = lambda x: {'fam': name(x['clothingFamily'], x['id']), 'sub': x['clothingSubtype'], 'clothes': x['clothes'], 'pal': x['palette']}
chg = [{'name': B[x['id']]['name'], 'twist': x['twist'], 'job': ('Thrall, ' if B[x['id']]['kind'] == 'thrall' else 'Merc, ') + x['job'].split(' (')[0], 'b': side(A[x['id']]), 'a': side(B[x['id']])} for x in LOG if x['rewritten']]
m, t = wolf('merc'), wolf('thrall'); nm = sum(x['kind'] == 'merc' for x in B.values()); nt = sum(x['kind'] == 'thrall' for x in B.values()); fp = [sum(k[c] for q in ('merc', 'thrall') for k in kinds(q) if k[0] == 'Full plate') for c in (1, 2)]
data = {'figs': [[f'{m[0][1]} → {m[0][2]}', f'armoured mercs, of {nm}'], [f'{t[0][1]} → {t[0][2]}', f'armoured thralls, of {nt}'], [f'{m[2][1] + t[2][1]} → {m[2][2] + t[2][2]}', 'in light armour'], [f'{fp[0]} → {fp[1]}', 'in full plate']],
        'mix': [['Men, mercs', mix('men', 0)], ['Women, mercs', mix('women', 0)], ['Men, thralls', mix('men', 1)], ['Women, thralls', mix('women', 1)]],
        'wolf': [[f'Mercs, clothing ({nm})', m], [f'Thralls, clothing ({nt})', t], ['Mercs, kinds of armour', kinds('merc')], ['Thralls, kinds of armour', kinds('thrall')]], 'pics': pics, 'chg': chg}
NEXT = 'Nothing outside the wolfkin men has changed. If you like these, the other 17 tables get the same pass: about 280 outfits. Tell me what looks wrong first, whether that is a kind of armour, too much or too little skin, or the split of heavy and light.'
h = open(H + '/armour-template.html').read(); W = {3: 'Three', 4: 'Four', 8: 'Eight'}[len(pics)]
for k, v in {'__LEDE__': f'{len(chg)} of {len(B)} outfits were rewritten: {sum(c["b"]["fam"] != "armour" for c in chg)} people put into armour, and {sum(c["b"]["fam"] == "armour" for c in chg)} breastplate looks turned into full plate or mail. One mail-clad dual-wielder also had his wraps recoloured, because his colours came too close to a new outfit. Everyone else is untouched.', '__NPIC__': W, '__NEXT__': NEXT, '__DATA__': json.dumps(data, ensure_ascii=False).replace('</', '<\\/')}.items(): h = h.replace(k, v)
open(out + '/index.html', 'w').write(h)
for k in ('figs', 'mix', 'wolf'): print(json.dumps(data[k], ensure_ascii=False))
bad = [i for i in B if A[i] != B[i] and i not in lab]; print('changed outside the pass:', bad)
for g, th in (('men', 0), ('women', 0), ('men', 1), ('women', 1)): print(g, th, 'old', round(sum(r[1] or 0 for r in mix(g, th)), 1), 'new', round(sum(r[2] for r in mix(g, th) if r[-1] != 's'), 1))
for x in B.values():
    if x['clothingFamily'].startswith('armored'): print(x['id'], make(x), '|', x['clothingFamily'], '|', x['clothingSubtype'], '| was', make(A[x['id']]) if A[x['id']]['clothingFamily'] == 'armored' else '-')
