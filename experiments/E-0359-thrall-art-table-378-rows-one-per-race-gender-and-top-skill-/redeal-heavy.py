# E-0359 heavy re-deal (D-0913): python3 redeal-heavy.py  ->  table/*.json, deal.json, specs/*.json (clothes, body, weight, _sheet), redo-heavy.json
# Heavy on about 16% of rows, weighted to men: 38 men (20%), 22 women (12%). The three approved tests (t1 wolf, t2 catkin, t6 rye farmer) stay.
# Each heavy row gets ONE signature piece (the silhouette), then a collar on most and one or two small pieces on another body zone.
# Middle, light and none rows are not touched (the designer: "dont fix the medium ones, just fix the heavy ones"), except the 10 men moved up to heavy.
import json, glob, os, random, collections
here = os.path.dirname(os.path.abspath(__file__)); rnd = random.Random(9131)
TESTS = {'wolfkin-man/magic', 'catkin-man/cooking', 'northerner-man/nature'}
tables = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(os.path.join(here, 'table', '*.json')))}
deal = json.load(open(os.path.join(here, 'deal.json')))
rows = {r['id']: r for t in tables.values() for r in t}
TEMP_B = ['archetype_family', 'temperament', 'weight', 'pieces', 'collar', 'persona_word', 'moved_from']
old_bundle = {i: json.dumps([r.get(x) for x in TEMP_B], sort_keys=True) for i, r in rows.items()}

# 1. ten men move up from middle: the struggling kinds first, at most two a race
PREF = ['Defiant', 'Menacing', 'Resentful', 'Proud']
mid_men = [r for r in rows.values() if r['gender'] == 'man' and r['weight'] == 'middle' and r['id'] not in TESTS]
rnd.shuffle(mid_men); mid_men.sort(key=lambda r: PREF.index(r['temperament']) if r['temperament'] in PREF else 9)
up, per_race = [], collections.Counter()
for r in mid_men:
    if len(up) == 10: break
    if per_race[r['race']] < 2: up.append(r); per_race[r['race']] += 1
for r in up: r['weight'] = 'heavy'; r['moved_up'] = 'middle'

heavy = [r for r in rows.values() if r['weight'] == 'heavy' and r['id'] not in TESTS]
men = [r for r in heavy if r['gender'] == 'man']; women = [r for r in heavy if r['gender'] == 'woman']
print('heavy to redo:', len(heavy), 'men', len(men), 'women', len(women), '| with tests, men', len(men) + 3)

# 2. signature pieces, dealt as a bag per gender
MAIN_M = ['harness-x'] * 4 + ['harness-diag'] * 5 + ['harness-shoulder'] * 4 + ['collar-to-wrists'] * 5 + ['wrist-stock'] * 3 + ['pillory'] * 3 + ['torso-chain'] * 3 + ['yoke'] * 3 + ['bracers'] * 3 + ['bar'] * 2
MAIN_W = ['harness-diag', 'harness-shoulder'] + ['collar-to-wrists'] * 6 + ['wrist-stock'] * 4 + ['pillory'] * 3 + ['torso-chain'] * 3 + ['yoke'] + ['bracers'] * 2 + ['bar']
assert len(MAIN_M) >= len(men) and len(MAIN_W) >= len(women), (len(MAIN_M), len(men), len(MAIN_W), len(women))
rnd.shuffle(MAIN_M); rnd.shuffle(MAIN_W)
for r, m in zip(men, MAIN_M): r['_main'] = m
for r, m in zip(women, MAIN_W): r['_main'] = m

# 3. clothes extras: 4 men in a snug loincloth (bare/open rags first, harness rows first), 3 men with the harness over a fitted or covered shirt; scars on 10 men, 1 woman
harn_m = [r for r in men if r['_main'].startswith('harness')]
lo = sorted([r for r in men if r['rags_cut'] in ('bare', 'open')], key=lambda r: (not r['_main'].startswith('harness'), rnd.random()))[:4]
for r in lo: r['_loincloth'] = True
over = [r for r in harn_m if r['rags_cut'] in ('fitted', 'covered') and not r.get('_loincloth')]
rnd.shuffle(over)
for r in over[:3]: r['_over_shirt'] = True
sc = sorted(men, key=lambda r: (r['temperament'] not in PREF + ['Enduring', 'Masochistic'], rnd.random()))[:10] + rnd.sample(women, 1)
for r in sc: r['_scars'] = True

def words(r):
    P = 'his' if r['gender'] == 'man' else 'her'; m = r['_main']
    mat = rnd.choice(['chain', 'hide'])
    over = r.get('_over_shirt'); chest = f'over {P} shirt' if over else f'{P} bare chest' if r['gender'] == 'man' else f'over {P} top'
    strap = 'thick rawhide straps' if mat == 'hide' else 'plain iron links'
    pieces, parts = [m], []
    wrists_bound = m in ('collar-to-wrists', 'wrist-stock', 'pillory', 'yoke', 'bracers', 'bar')
    collar = None
    if m != 'pillory' and (m == 'collar-to-wrists' or rnd.random() < .8):
        collar = {'material': 'iron' if m == 'collar-to-wrists' else rnd.choices(['iron', 'hide'], [65, 35])[0], 'chain': 'none', 'front': 'plain'}
        if m == 'collar-to-wrists': collar['front'] = 'ring'
        elif collar['material'] == 'iron' and rnd.random() < .25: collar['chain'] = 'broken'; collar['front'] = 'ring'
    if collar:
        c = 'a broad flat iron collar' if collar['material'] == 'iron' else 'a rough rawhide collar stitched with cord'
        c += ' with a plain iron ring at its front' if collar['front'] == 'ring' else ', its front smooth and plain all the way round'
        c += f', hanging loose and low on {P} collarbones with clear space at {P} throat'
        if collar['chain'] == 'broken': c += f', a snapped length of heavy chain hanging from its front ring down {P} chest like a broken leash'
        parts.append(c)
    S = {
        'harness-x': f"a gladiator's harness of {strap} crossing {chest} in an X from both shoulders, joined at a plain iron ring on {P} breastbone and running round {P} back",
        'harness-diag': f"a single gladiator's strap of {'thick rawhide' if mat == 'hide' else 'heavy iron chain'} slung diagonally across {chest} from the left shoulder to the right hip, with a plain iron ring at the shoulder",
        'harness-shoulder': f"a gladiator's shoulder harness of {strap} over both shoulders like a short open mantle across {chest}, its straps running down to plain iron bands round both upper arms, joined at a plain iron ring on {P} breastbone",
        'collar-to-wrists': f"iron manacles at the wrists joined by a short chain, and a second chain running from the collar's front ring down to the middle of the wrist chain, so the hands cannot rise above {P} chest",
        'wrist-stock': f"both wrists locked inside a heavy wooden stock: a thick plank of plain dark wood in two hinged halves, closed round {P} wrists through two round holes side by side, the hands sticking out on the near side",
        'pillory': f"a heavy wooden neck-and-wrist stock: one thick plank of plain dark wood in two hinged halves resting on {P} shoulders, locked round {P} neck through a wide hole with clear space at {P} throat and round both wrists through two smaller holes either side of {P} head",
        'torso-chain': f"a heavy iron chain wound three times round {P} upper arms and {'chest' if r['gender'] == 'man' else 'waist, below the bust'}, pinning the upper arms to {P} sides with the forearms free, its ends locked by a plain iron lock at the front",
        'yoke': f"a short heavy wooden yoke, no wider than {P} shoulders, resting across them behind {P} neck, each wrist cuffed in iron to one end by a short chain long enough for the hands to reach {P} chest",
        'bracers': f"wide iron bracers from wrist to mid-forearm on both arms, joined by a short heavy chain",
        'bar': f"iron manacles at both wrists locked to the two ends of a rigid iron bar, holding the wrists a forearm apart",
    }
    parts.append(S[m])
    if not wrists_bound:
        w = rnd.choices(['manacles', 'hide', 'none'], [60, 20, 20])[0]
        if w == 'manacles': parts.append('iron manacles at the wrists joined by a short chain'); pieces.append('manacles-chained')
        elif w == 'hide': parts.append('rough hide cuffs at the wrists tied together with cord'); pieces.append('hide-cuffs-tied')
    legs = rnd.choices(['fetters', 'fetters-ball', 'block', 'hobble', 'trailing', 'none'], [30, 10, 5, 8, 8 if r['temperament'] in PREF else 2, 39])[0]
    L = {'fetters': 'iron fetters at both ankles joined by a short chain',
         'fetters-ball': f'iron fetters at both ankles joined by a short chain, and an iron ball on a chain at {P} right ankle',
         'block': 'a heavy wooden block locked round one ankle',
         'hobble': f'a hobble rope tied between {P} ankles, a short pace long',
         'trailing': 'one iron cuff at the left ankle with a long broken chain trailing behind on the ground'}
    if legs != 'none': parts.append(L[legs]); pieces.append(legs)
    rs = ', '.join(parts[:-1]) + (', and ' if len(parts) > 1 else '') + parts[-1]
    return rs, pieces, collar or 'none'

LOIN = "a snug, form-fitting undyed {cloth} loincloth worn like a jockstrap, a close pouch in front and cut high over the hips, tied at the hips with twine, nothing hanging in front, {P} chest bare, {feet}"
out = {}
for r in men + women:
    P = 'his' if r['gender'] == 'man' else 'her'
    rs, pieces, collar = words(r)
    r['restraints'] = rs; r['pieces'] = pieces; r['collar'] = collar
    if r.get('_loincloth'):
        feet = 'bare feet' if 'bare feet' in r['rags'] else 'bare paws' if 'paws' in r['rags'] else 'bare feet'
        r['rags'] = LOIN.format(cloth=rnd.choice(['sackcloth', 'linen', 'homespun']), P=P, feet=feet)
        r['_bulge_note'] = r.get('bulge') == 'large'
    out[r['id']] = {'main': r['_main'], 'pieces': pieces, 'loincloth': bool(r.get('_loincloth')), 'over_shirt': bool(r.get('_over_shirt')), 'scars': bool(r.get('_scars')), 'moved_up': r.get('moved_up')}

# 4. the deal follows the table: find the deal entry holding each row's old bundle (bundles may have been swapped within a table)
for i, r in rows.items():
    if i not in out: continue
    t = i.split('/')[0]
    cands = [d for j, d in deal.items() if j.startswith(t + '/') and json.dumps([d.get(x) for x in TEMP_B], sort_keys=True) == old_bundle[i] and not d.get('_taken')]
    d = cands[0]; d['_taken'] = True
    d['weight'] = 'heavy'; d['pieces'] = r['pieces']; d['collar'] = r['collar']
    if r.get('moved_up'): d['moved_up'] = 'middle'
    if r.get('moved_up'): r['moved_up'] = 'middle'
for d in deal.values(): d.pop('_taken', None)
for r in rows.values():
    for k in [k for k in r if k.startswith('_')]: r.pop(k)
for t, rs_ in tables.items(): json.dump(rs_, open(os.path.join(here, 'table', t + '.json'), 'w'), indent=1, ensure_ascii=False)
json.dump(deal, open(os.path.join(here, 'deal.json'), 'w'), indent=1, ensure_ascii=False)

# 5. specs: clothes = rags + restraints, weight, _sheet pieces/collar; scars into body; the poses wait for the writers
for t in tables:
    sf = os.path.join(here, 'specs', t + '.json'); S = json.load(open(sf)); ch = False
    for k, s in S.items():
        i = f'{t}/{k}'
        if i not in out: continue
        r = rows[i]; o = out[i]; ch = True
        rg = r['rags']
        if o['loincloth'] and r.get('bulge') == 'large': rg = rg.replace(', tied at the hips with twine,', ', tied at the hips with twine, whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape,')
        s['clothes'] = rg + '; restraints: ' + r['restraints']
        s['weight'] = 'heavy'; s['_sheet']['pieces'] = r['pieces']; s['_sheet']['collar'] = r['collar']
        if o['loincloth']: s['_sheet']['rags_cut'] = 'bare'
        if o['scars'] and 'whip scars' not in s['body']:
            s['body'] += f", old pale whip scars, long healed, criss-crossing {'his' if r['gender'] == 'man' else 'her'} shoulders and upper arms"
        s['_redo'] = o
    if ch: json.dump(S, open(sf, 'w'), indent=1, ensure_ascii=False)
json.dump(out, open(os.path.join(here, 'redo-heavy.json'), 'w'), indent=1, ensure_ascii=False)
print('moved up:', [r['id'] for r in up])
print('main:', collections.Counter((v['main'], rows[i]['gender']) for i, v in out.items()))
print('legs:', collections.Counter(p for v in out.values() for p in v['pieces'][1:]))
print('loincloth', sum(v['loincloth'] for v in out.values()), 'over shirt', sum(v['over_shirt'] for v in out.values()), 'scars', sum(v['scars'] for v in out.values()))
print('collars', collections.Counter(json.dumps(rows[i]['collar']) if rows[i]['collar'] == 'none' else rows[i]['collar']['chain'] for i in out))
