"""E-0564 Stage 1 proposal: the archetype family mix (E-0048 ideal + the 16 archetypes added after the original table),
bodies and clothing (the original quotas v3/v4), for the designer's read. Writes distribution-proposal.json.
  python3 distribution.py"""
import csv, glob, json, collections, os
HERE = os.path.dirname(os.path.abspath(__file__))
E48 = glob.glob(os.path.join(HERE, '../E-0048-*/samples'))[0]
E354 = glob.glob(os.path.join(HERE, '../E-0354-*'))[0]
MERCS, THRALLS = 4599, 1890          # E-0563 counts (unit-art section 2)
# Claude's weights (% of a gender's looks) for archetypes added after the table (D-1103 pts 1145, 1203, 1290, 1386): no census
# behind them, so about a tenth of each gender in all; over 1% only where the look is clear and the genre loves it.
NEW = {  # name: (men %, women %, near look today (LOOK_AS), why)
 'berserker':          (1.5, 1.0, 'wild barbarian', 'clear look (red frenzy, scars, big weapon); hot on heavy men'),
 'scary softie':       (1.5, 1.0, 'gentle giant twist', 'gap moe: glare and scars, melts over small things; very popular'),
 'born leader':        (1.0, 0.8, 'proud warrior', 'commanding captain look'),
 'haunted veteran':    (1.0, 0.6, 'tough survivor', 'grim, scarred, old kit; close to stoic warrior'),
 'rival':              (0.8, 1.2, 'hot-blooded', 'the anime rival girl is a staple'),
 'joker':              (0.7, 0.7, 'genki', 'grin and clowning; near genki'),
 'old hand':           (0.7, 0.4, 'consummate professional', 'seasoned teacher; mature men are liked'),
 'free spirit':        (0.4, 1.0, 'thrill-seeker', 'wind-blown traveller; fits women well'),
 'ruthless pragmatist':(0.4, 0.6, 'mercenary professional', 'cold and plain; near heartless sellsword'),
 'reluctant hero':     (0.4, 0.5, 'jaded', 'tired, unwilling look'),
 'ambitious':          (0.4, 0.6, 'schemer', 'sharp, climbing; near schemer'),
 'hero worshipper':    (0.4, 0.6, 'earnest rookie', 'copies an idol; near earnest rookie'),
 'aesthete':           (0.4, 0.6, 'snob', 'fine, beautiful things'),
 'blind loyalist':     (0.4, 0.5, 'loyal retainer', 'solemn, obedient'),
 'penitent':           (0.4, 0.4, 'silent protector', 'quiet amends; a hard look to read'),
 'brainwashed':        (0.2, 0.3, 'stepford smiler', 'fixed bright smile; mostly a thrall disposition'),
}
LUSTY = 2.2   # women: E-0208 lusty pass, one lusty woman per race in each 45 (1/45)
CAP = 6 / 45
# The designer's adjustments (D-1103 pt 1744). Numbers are % of the gender; 'as:X' ties a row to family X's final share.
# "lower" / "slightly lower" set by Claude: lower = about half, slightly lower = about 12% off.
ADJUST = {
 'man': {'genius scientist': 2.2, 'stoic warrior': 7.0, 'gentle giant': 6.0, 'daddy': 2.7, 'innocent sweetheart': 3.2,
         'berserker': 'as:wild barbarian', 'scary softie': 'as:wild barbarian', 'haunted veteran': 'as:wild barbarian',
         'ruthless pragmatist': 'as:golden himbo', 'reluctant hero': 'as:golden himbo'},
 'woman': {'genki': 'as:onee-san', 'kuudere': 'as:onee-san',
           'free spirit': 'as:brat', 'haunted veteran': 'as:brat', 'ruthless pragmatist': 'as:brat'},
}  # at most 6 of one family in a 45-row table (E-0208 rule 7)

ideal = list(csv.DictReader(open(f'{E48}/ideal-archetypes.csv')))
orig = collections.defaultdict(collections.Counter)
for f in glob.glob(f'{E354}/table/*.json'):
    g = 'woman' if f.endswith('woman.json') else 'man'
    for r in json.load(open(f)):
        orig[g][r['archetype_family']] += 1
out = {'archetypes': {}, 'bodies': {}, 'clothing': {}}
for g in ('man', 'woman'):
    rows = [r for r in ideal if r['gender'] == g]
    tot = sum(float(r['ideal']) for r in rows)
    new_tot = sum(v[0 if g == 'man' else 1] for v in NEW.values()) + (LUSTY if g == 'woman' else 0)
    scale = (100 - new_tot) / 100
    on = sum(orig[g].values())
    fam = []
    for r in rows:
        share = 100 * float(r['ideal']) / tot
        fam.append({'family': r['family'], 'ideal': round(share, 1), 'proposed': round(min(share * scale, 100 * CAP), 1),
                    'original': round(100 * orig[g][r['family']] / on, 1), 'twists': r['twists'], 'note': r['change'], 'kind': 'ideal'})
    if g == 'woman':
        fam.append({'family': 'lusty', 'ideal': 0, 'proposed': LUSTY, 'original': round(100 * orig[g]['lusty'] / on, 1),
                    'twists': '', 'note': 'E-0208 lusty pass: one lusty woman per race in each 45', 'kind': 'rule'})
    for n, v in NEW.items():
        fam.append({'family': n, 'ideal': 0, 'proposed': v[0 if g == 'man' else 1], 'original': 0, 'twists': '',
                    'note': f'new since the table; today borrows {v[2]}\'s looks. {v[3]}', 'kind': 'new'})
    # adjustments: fixed rows keep their value, tied rows take their reference's share, the other ideal rows rescale to fill 100
    adj = ADJUST[g]; by = {x['family']: x for x in fam}
    for _ in range(50):
        for n, v in adj.items():
            by[n]['proposed'] = by[v[3:]]['proposed'] if isinstance(v, str) else v
        fixed = sum(x['proposed'] for x in fam if x['family'] in adj or x['kind'] != 'ideal')
        free = [x for x in fam if x['family'] not in adj and x['kind'] == 'ideal']
        base = sum(x['ideal'] for x in free)
        for x in free: x['proposed'] = x['ideal'] * (100 - fixed) / base
    for x in fam:
        x['proposed'] = round(x['proposed'], 1)
        if x['family'] in adj: x['adjusted'] = True
    new_tot = sum(x['proposed'] for x in fam if x['kind'] != 'ideal')
    per_gender = MERCS / 2
    for x in fam: x['mercs'] = round(per_gender * x['proposed'] / 100)
    extra = sorted(set(orig[g]) - {x['family'] for x in fam})
    out['archetypes'][g] = {'families': fam, 'original_only': {k: round(100 * orig[g][k] / on, 1) for k in extra},
                            'new_share': round(new_tot, 1), 'sum': round(sum(x['proposed'] for x in fam), 1)}
# bodies and clothing: the original quotas v4 (E-0208 v3 + the human races), against E-0048's ideal
q = json.load(open(f'{E354}/quotas-v4.json'))['tables']
mix = list(csv.DictReader(open(f'{E48}/ideal-mix.csv')))
for sec, key in (('bodies', 'body'), ('clothing', 'clothing')):
    for g in ('man', 'woman'):
        c = collections.Counter(); n = 0
        for t, v in q.items():
            if t.endswith('-' + g): c.update(v[key]); n += 45
        idl = {r['label']: round(100 * float(r['share']), 1) for r in mix if r['section'] == key and r['gender'] == g}
        out[sec][g] = [{'label': k, 'proposed': round(100 * c[k] / n, 1), 'ideal': idl.get(k, 0)} for k, _ in c.most_common()]
out['dragonkin_mature'] = {'mercs': 3, 'thralls': 1, 'of_mercs': 255, 'of_thralls': 105,
                           'note': 'D-1103 pt 1743: the ban lifted, very very few; catkin and wolfkin men keep the ban'}
# thralls (E-0359 method): the merc mix mapped to temperaments (v5 deal.ts FAMILY_TEMP, else archetypes.json), every temperament at
# least FLOOR (E-0359: 8 of 378 rows), taken from the largest; then the captivity dispositions (pt 1383), Claude's shares: they come
# only from the player's pick (Brainwashed also from its archetype), so each gets a small share of looks of its own. The two gagged ones
# draw no gag (pt 1383: "ignore the gagged arts"), so they take Defiant's and Docile's looks.
import re
src = open(os.path.join(HERE, '../../v5/src/unitart/deal.ts')).read()
FT = dict(re.findall(r"'([^']+)': '([^']+)'", src[src.index('FAMILY_TEMP'):src.index('const temperament')]))
AT = {}
for a in json.load(open(os.path.join(HERE, '../../v5/src/engine/data/archetypes.json')))['archetypes']:
    AT[a['name']] = a['temperament']
    for w in (a.get('words') or {}).values(): AT[w] = a['temperament']
NEAR = {'masked mystery': 'mysterious', 'dojikko / anxious klutz': 'klutz', 'otaku / NEET': 'recluse', 'brat': 'smug tease'}  # Claude's
temp_of = lambda f: FT.get(f) or AT.get(f) or AT.get(f.split(' / ')[0]) or AT[NEAR[f]]
TEMPS = [k for k in json.load(open(glob.glob(os.path.join(HERE, '../E-0358-*/temperaments.json'))[0])) if not k.startswith('_')]
FLOOR = 2.1
CAPTIVITY = {'Broken will': 1.5, 'Perfectly trained': 1.5, 'Content in slavery': 1.5, 'Longing': 1.5, 'Brainwashed': 1.5,
             'Willing': 1.5, 'Blind loyalty': 1.5, 'Violent': 1.5}
CAPT_AS_SERENE = ('Perfectly trained', 'Content in slavery', 'Blind loyalty', 'Violent')  # pt 1745: "around serene level"
CLOTHES = {'rags': 50, 'worn-out clothes': 50}  # pts 1745, 1746 (the designer's split)
CAPT_SHARED = {'Gagged defiant': 'Defiant', 'Gagged obedient': 'Docile'}
cut_of = {'revealing': 'open', 'skimpy': 'bare', 'skintight': 'fitted', 'non-revealing, body-hugging': 'fitted', 'uniform, body-hugging': 'fitted'}
out['thralls'] = {'looks': THRALLS, 'per_table': 105, 'floor': FLOOR, 'captivity_shared': CAPT_SHARED, 'near': NEAR}
for g in ('man', 'woman'):
    m = collections.Counter()
    for x in out['archetypes'][g]['families']: m[temp_of(x['family'])] += x['proposed']
    tot = sum(m.values()); m = {k: 100 * m.get(k, 0) / tot for k in TEMPS}
    for _ in range(50):
        low = [k for k in TEMPS if m[k] < FLOOR]
        if not low: break
        need = sum(FLOOR - m[k] for k in low)
        for k in low: m[k] = FLOOR
        big = sorted(TEMPS, key=lambda k: -m[k])[:5]; bt = sum(m[k] for k in big)
        for k in big: m[k] -= need * m[k] / bt
    cap = dict(CAPTIVITY)
    for _ in range(50):  # the four take Serene's final share; everything else rescales
        room = 100 - sum(cap.values())
        for k in CAPT_AS_SERENE: cap[k] = m['Serene'] * room / 100
    CAPTIVITY_G = cap
    rows = [{'name': k, 'share': round(m[k] * room / 100, 1), 'kind': 'temperament',
             'from': sorted({x['family'] for x in out['archetypes'][g]['families'] if temp_of(x['family']) == k})} for k in TEMPS]
    rows += [{'name': k, 'share': round(v, 1), 'kind': 'captivity', 'from': []} for k, v in CAPTIVITY_G.items()]
    for r in rows: r['looks'] = round(THRALLS / 2 * r['share'] / 100)
    c = collections.Counter(); n = 0
    for t, v in q.items():
        if t.endswith('-' + g):
            for k, c2 in v['clothing'].items(): c[cut_of.get(k, 'covered')] += c2
            n += 45
    out['thralls'][g] = {'dispositions': sorted(rows, key=lambda r: -r['share']),
                         'rags': {k: round(100 * v / n, 1) for k, v in c.most_common()}, 'clothes': CLOTHES,
                         'worn': out['clothing'][g]}  # pt 1746: the worn-out half takes its family from the merc clothing table
json.dump(out, open(os.path.join(HERE, 'distribution-proposal.json'), 'w'), indent=1)
for g in ('man', 'woman'):
    a = out['archetypes'][g]; print(g, 'sum', a['sum'], 'new', a['new_share'], 'original-only', a['original_only'])
    for x in sorted(a['families'], key=lambda x: -x['proposed'])[:12]: print(f"  {x['proposed']:5.1f} ideal {x['ideal']:5.1f} orig {x['original']:5.1f} {x['family']}")
