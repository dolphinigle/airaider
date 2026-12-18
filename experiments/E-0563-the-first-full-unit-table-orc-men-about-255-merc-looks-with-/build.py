# E-0563: the whole unit table (D-1103 points 1717-1720, 1728), every race and gender, mercs and thralls, on unit-art.md's rules.
#   python3 build.py deal                 -> deal.json (code deals every look's inputs for all 18 tables at once: section 2 rule 3, section 9)
#   python3 build.py write [N] [--only G] -> rows/<group>.json (Opus medium, one call per group; lanes by job, each lane through the 18 tables)
#   python3 build.py check                -> check.json + report (section 9's count targets at group, table, gender and whole-table level)
#   python3 build.py render               -> prompts/<look>.txt (the E-0559 splash format, as the pilot)
import json, os, sys, glob, random, math, re, time, threading, concurrent.futures as cf
from collections import Counter, defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
P562 = glob.glob(ROOT + '/experiments/E-0562-*')[0]
sys.path.insert(0, P562)
from pilot2 import SIG, VLIGHT, LIGHT, MIDDLE, GAGGED, collar  # the restraint variety table's pieces (unit-art.md section 5)
from pilot import SHARES, section  # RESTRAINT_SHARES of v5/src/unitart/deal.ts, the 30 dispositions
sys.path.insert(0, glob.glob(ROOT + '/experiments/E-0553-*')[0]); from llm import ask
sys.path.insert(0, glob.glob(ROOT + '/experiments/E-0559-*')[0]); from write2 import prompt

# ---- the game's own lists (pt 1719: the table never keeps its own copy) ----
PLACES = json.load(open(ROOT + '/docs/design/places.json'))['places']
ARCH = json.load(open(ROOT + '/v5/src/engine/data/archetypes.json'))['archetypes']
ART = json.load(open(ROOT + '/v5/src/engine/data/art-deal.json'))           # bodies, heights, fur share per race and gender (E-0354 as data)
Q = json.load(open(glob.glob(ROOT + '/experiments/E-0354-*/quotas-v4.json')[0]))['tables']  # the clothing mix
def ts_list(path, name):
    s = open(ROOT + path).read(); m = re.search(name + r'[^=]*=\s*\[(.*?)\]', s, re.S); return re.findall(r"'([^']+)'", m.group(1))
WORK = ts_list('/v5/src/engine/data/content.ts', 'COMMON_SKILLS') + ts_list('/v5/src/engine/data/content.ts', 'SPECIFIC_SKILLS')
_c = open(ROOT + '/v5/src/engine/data/content.ts').read()
STYLES = {k: re.findall(r"'([^']+)'", v) for k, v in re.findall(r"(Melee|Ranged|Magic|Spirit): \[([^\]]*)\]", _c[_c.index('export const FIGHT_STYLES'):])[:4]}
BODY_TYPES = {'man': ['hunk', 'bara', 'musclegut', 'bear', 'chubby', 'lean', 'mature', 'slender'], 'woman': ['curvy', 'slender', 'voluptuous', 'athletic', 'thick']}  # roster/body.ts
BODY_FLOOR = 1; BULGE_BODIES = ['bara', 'musclegut', 'bear', 'chubby']
assert len(WORK) == 17 and sum(len(v) for v in STYLES.values()) == 29 and len(SHARES) == 30, (WORK, STYLES)

RACES = ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc', 'wolfkin', 'catkin', 'dragonkin']
HUMAN = RACES[:4]; KIN = ['wolfkin', 'catkin', 'dragonkin']
# the lanes walk the tables in this order: men and women alternate, races spread
TABLES = [f'{r}-{g}' for i, r in enumerate(['orc', 'easterner', 'wolfkin', 'westerner', 'elf', 'southerner', 'catkin', 'northerner', 'dragonkin']) for g in (('man', 'woman') if i % 2 == 0 else ('woman', 'man'))]
assert sorted(TABLES) == sorted(f'{r}-{g}' for r in RACES for g in ('man', 'woman'))
CULTURES = ['northern', 'western', 'eastern', 'southern', 'elven', 'orcish', 'wolfkin', 'catkin', 'dragonkin']
OWN = dict(zip(RACES, CULTURES))
HOURS = ['at dawn', 'in the morning', 'at noon', 'in the afternoon', 'at dusk', 'at night by lamp or fire']
SHAPES = ['overhead', 'side swing', 'thrust or lunge', 'leap', 'draw or aim', 'cast or channel', 'throw or toss', 'brace or block', 'haul carry or drag',
          'power stance', 'turn', 'lean', 'sit', 'kneel or crouch', 'recline or lie', 'walk or stride']
WHERE_W = {'merc': {'battle': 40, 'fort': 25, 'around': 15, 'town': 15, 'world': 5}, 'thrall': {'battle': 10, 'fort': 50, 'around': 25, 'town': 15}}  # pt 1703
W = ['none', 'very light', 'light', 'middle', 'heavy']
WSH = {'man': [20, 18, 20, 22, 20], 'woman': [20, 18, 24, 26, 12]}  # section 5 (D-0913)
CUT = {'revealing': 'open', 'skimpy': 'bare', 'skintight': 'fitted', 'non-revealing, body-hugging': 'fitted', 'uniform, body-hugging': 'fitted'}  # E-0359
HERITAGE = {'northerner': {'Nordic': 1, 'Slavic': 1}, 'westerner': {'European': 2, 'Roman': 1}, 'easterner': {'Japanese': 1, 'Chinese': 1, 'Korean': 1},
            'southerner': {'Desert': 1, 'Beach': 1, 'Tribal': 1, 'Indian': 1, 'Mediterranean': 1}}
HAIR = {'wolfkin': .65, 'catkin': .5, 'dragonkin': .2}  # furry men with hair apart from the fur (E-0213, E-0354)

def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
def jobs(race, gender):
    """Every group of a race and gender table (unit-art.md section 2 "Groups and counts")."""
    out = []
    for s in WORK:  # mercs, work: 5; Intimidation 5 more per race, split men and women (D-1265)
        n = 5 + ((3 if (RACES.index(race) % 2 == 0) == (gender == 'man') else 2) if s == 'Intimidation' else 0)
        out.append(('merc', slug(s), f'{s} (work skill)', n, 'work'))
    for cls, ss in STYLES.items():  # mercs, combat: 6 (D-1250); natural weapons for the kin, beast form for humans, elves, orcs (D-0580)
        for s in ss:
            if s == 'Natural weapons' and race not in KIN or s == 'Beast form' and race in KIN: continue
            key = 'melee-natural-or-beast' if s in ('Natural weapons', 'Beast form') else (f'{slug(cls)}-{slug(s)}' if s == 'Unorthodox' or s in WORK else slug(s))
            what = f'{s} ({cls} fighting style' + (': a strange weapon or school' if s == 'Unorthodox' else '') + ')'
            out.append(('merc', key, what, 6, 'style'))
    for s in WORK: out.append(('thrall', 'thrall-' + slug(s), f'{s} (top skill of a thrall)', 5, 'twork'))  # thralls: 5 (D-1253)
    for cls in STYLES: out.append(('thrall', 'thrall-' + slug(cls), f'{cls} (top skill of a combat thrall: a gladiator; its work is gladiator drills)', 5, 'tcombat'))
    return out
LEAN = {'style': {'combat': 3, 'work': 1, 'quiet': 2}, 'work': {'work': 3, 'combat': 1, 'quiet': 2}, 'twork': {'work': 3, 'quiet': 2}, 'tcombat': {'combat': 2, 'work': 2, 'quiet': 1}}  # D-1254
KEEP = {'wolfkin-man/thrall-mining': 'wolfkin-man-thrall-mining-5'}  # the designer: "wolfkin fallen tollmaster coal hauler is great" (pt 1718)

# ---- the spread: a table-level quota dealt into groups under a per-group cap (variety from dealt inputs, E-0552) ----
def quotas(shares, total):
    t = sum(shares.values()); q = {k: int(v * total / t) for k, v in shares.items()}
    for k in sorted(shares, key=lambda k: -(shares[k] * total / t - q[k]))[:total - sum(q.values())]: q[k] += 1
    return q
def spread(r, sizes, shares, cap, pred=None):
    rem = quotas(shares, sum(sizes)); out = [None] * len(sizes); order = list(range(len(sizes))); r.shuffle(order)
    for gi in order:
        n = sizes[gi]
        for attempt in range(80):
            picks = []
            for _ in range(n):
                cand = [k for k in shares if picks.count(k) < cap(k, n)] or list(shares)
                picks.append(max(cand, key=lambda k: (rem[k] if rem[k] > 0 else -3 + rem[k]) + r.random() * (1.5 + attempt / 4)))
            if pred is None or pred(picks): break
        else:  # repair: swap one of the commonest pick for the most-remaining item the group lacks, until the group rule holds
            for k in sorted([k for k in shares if k not in picks], key=lambda k: -rem[k]):
                if pred(picks): break
                c = Counter(picks).most_common(1)[0][0]; picks[picks.index(c)] = k
        for k in picks: rem[k] -= 1
        r.shuffle(picks); out[gi] = picks
    return out
def pick_leads(r, n, pool, rem, temp_of, cross_ok):
    """2n distinct leads, no temperament twice in the group, the most-remaining first."""
    got, temps = [], set()
    for _ in range(2 * n):
        cand = [a for a in pool if a not in got and temp_of(a) not in temps and cross_ok(a)] or [a for a in pool if a not in got and temp_of(a) not in temps] or [a for a in pool if a not in got]
        a = max(cand, key=lambda a: rem[a] + r.random() * 1.2); got.append(a); temps.add(temp_of(a)); rem[a] -= 1
    return [got[2 * i:2 * i + 2] for i in range(n)]

def deal():
    old562 = json.load(open(P562 + '/deal.json'))
    out = {'groups': {}, 'order': TABLES}; place_used_global = Counter(); cross = Counter()  # (job, gender, archetype) -> races leading
    for ti, table in enumerate(TABLES):
        race, gender = table.split('-'); r = random.Random(5630 + ti); A = ART[table]
        G = [(table + '/' + key, kind, what, n, lean) for kind, key, what, n, lean in jobs(race, gender)]
        looks = {gid: [{'id': f'{gid.replace("/", "--")}-{i + 1}'} for i in range(n)] for gid, kind, what, n, lean in G}
        byk = {k: [g for g in G if g[1] == k] for k in ('merc', 'thrall')}
        def put(gs, field, vals):
            for g, vs in zip(gs, vals):
                for l, v in zip(looks[g[0]], vs): l[field] = v
        # body: the table's quota, a body it has none of at BODY_FLOOR (pt 1342), at most 2 alike in a group
        bw = {b: A['body'].get(b) or BODY_FLOOR for b in dict.fromkeys(BODY_TYPES[gender] + list(A['body']))}
        for k, gs in byk.items(): put(gs, 'body', spread(r, [g[3] for g in gs], bw, lambda b, n: 2 if n <= 6 else 3))
        # the moment (D-1254): the leaning, rounded per group, at least two kinds
        for lean in LEAN:
            gs = [g for g in G if g[4] == lean]; L = LEAN[lean]; tot = sum(L.values())
            put(gs, 'moment', spread(r, [g[3] for g in gs], L, lambda k, n: math.ceil(n * L[k] / tot - 1e-9), lambda p: len(set(p)) >= 2))
        # clothing family (mercs): the quota-v4 mix, no two alike in a group; rags cut (thralls): at least 3 cuts in a group
        cl = {k: v for k, v in Q[table]['clothing'].items() if v}
        put(byk['merc'], 'clothingFamily', spread(r, [g[3] for g in byk['merc']], cl, lambda k, n: 1))
        cuts = Counter(); [cuts.update({CUT.get(k, 'covered'): v}) for k, v in cl.items()]
        put(byk['thrall'], 'ragsCut', spread(r, [g[3] for g in byk['thrall']], dict(cuts), lambda k, n: 2, lambda p: len(set(p)) >= 3))
        # the place kind (pt 1703), at least 3 kinds in a group; the hour, no hour twice in a group of 5 or 6
        for k, gs in byk.items():
            put(gs, 'where', spread(r, [g[3] for g in gs], WHERE_W[k], lambda w, n: math.ceil(n / 2) if w == ('battle' if k == 'merc' else 'fort') else (2 if n <= 6 else 3), lambda p: len(set(p)) >= 3))
            put(gs, 'hour', spread(r, [g[3] for g in gs], {h: 1 for h in HOURS}, lambda h, n: 1 if n <= 6 else 2))
        # places: one place a look, never twice in a race and gender table, different families in a group, the least used across tables
        used, famc = set(), Counter(); wc = Counter()
        for gid, *_ in G:
            fams = set(); kinds = [l['where'] for l in looks[gid]]
            for l in looks[gid]:
                wh = l.pop('where'); pool = []
                # a kind with no place left (9 world places for a 5% share) falls to a kind the group lacks, so it keeps 3 kinds
                for w2 in [wh] + [k for k in ('town', 'around', 'fort', 'battle') if k not in kinds] + ['battle', 'fort', 'around']:
                    pool = [p for p in PLACES if (p['where'] in ('battle', 'battle-type') if w2 == 'battle' else p['where'] == w2) and p['id'] not in used and p['family'] not in fams and famc[p['family']] < 4]
                    if pool: break
                p = min(pool, key=lambda p: place_used_global[p['id']] + r.random())
                used.add(p['id']); fams.add(p['family']); famc[p['family']] += 1; place_used_global[p['id']] += 1
                l['place'] = {k: p[k] for k in ('id', 'name', 'where', 'family', 'words') if k in p} | ({'lettering': p['lettering']} if p.get('lettering') else {})
                wx = [w for w in p.get('weather', ['clear', 'rain', 'fog', 'cold', 'storm']) if w not in ('smoky', 'sandstorm')] or ['clear']
                l['weather'] = min(wx, key=lambda w: wc[w] + r.random() * 2); wc[l['weather']] += 1
        # height: near the table's rows with that body (roster dealBody), the least used 2 cm band (no band over 15%)
        band = Counter()
        for gid, *_ in G:
            for l in looks[gid]:
                rows = [h for h, b in A['heights'] if b == l['body']] or [h for h, b in A['heights']]
                span = range(max(A['minCm'], min(rows) - 4), min(A['maxCm'], max(rows) + 4) + 1)  # the body's rows, widened 4 cm, inside the race range
                h = min(span, key=lambda h: band[h // 2] + r.random()); band[h // 2] += 1; l['heightCm'] = h
        # lead archetypes (mercs): the gender's archetypes, every one leading about equally; a job's lead in at most 3 of the 9 races (E-0208 rule 7)
        arch = {a['name']: a for a in ARCH if a['gender'] in ('any', gender)}; need = 2 * sum(g[3] for g in byk['merc'])
        names = list(arch); r.shuffle(names); rem = {a: need // len(names) + (1 if i < need % len(names) else 0) for i, a in enumerate(names)}
        for gid, kind, what, n, lean in sorted(byk['merc'], key=lambda g: r.random()):
            job = gid.split('/')[1]
            for l, pair in zip(looks[gid], pick_leads(r, n, names, rem, lambda a: arch[a]['temperament'], lambda a: cross[(job, gender, a)] < 3)):
                l['leadArchetypes'] = [{'name': a, 'what': arch[a]['what'], 'temperament': arch[a]['temperament']} for a in pair]
                for a in pair: cross[(job, gender, a)] += 1
        # lead dispositions (thralls): all 30 equally, 10 different in a group
        need = 2 * sum(g[3] for g in byk['thrall']); rem = {d: need // 30 + (1 if i < need % 30 else 0) for i, d in enumerate(r.sample(list(SHARES), 30))}
        for gid, kind, what, n, lean in sorted(byk['thrall'], key=lambda g: r.random()):
            for l, pair in zip(looks[gid], pick_leads(r, n, list(SHARES), rem, lambda d: d, lambda d: True)): l['leadDispositions'] = pair
        # restraints (thralls, section 5): weights by the table's shares, the group's heaviest to its heaviest-leaning dispositions
        ws = spread(r, [g[3] for g in byk['thrall']], dict(zip(W, WSH[gender])), lambda w, n: 2,
                    lambda p: len(set(p)) >= 3 and set(p) & {'none', 'very light'} and set(p) & {'middle', 'heavy'})
        sigc = Counter(); harness_w = 0
        for (gid, *_), wl in zip(byk['thrall'], ws):
            ls = looks[gid]; wl = sorted(wl, key=W.index)
            heav = sorted(range(len(ls)), key=lambda i: sum(sum(SHARES[d][k] * k for k in range(4)) for d in ls[i]['leadDispositions']) + r.random())
            gsig = set()
            for j, i in enumerate(heav):
                l = ls[i]; w = wl[j]; disp = l['leadDispositions']; cut = l['ragsCut']
                res = {'weight': w, 'pieces': [], 'signature': ''}
                if w == 'very light': res['pieces'] = [r.choice(VLIGHT)]
                elif w == 'light':
                    p = r.choice(LIGHT); res['pieces'] = [collar(r, disp, cut) if p == 'a loose collar' else p]
                elif w == 'middle':
                    res['pieces'].append(r.choice(MIDDLE))
                    if r.random() < .5: res['pieces'].append(collar(r, disp, cut))
                elif w == 'heavy':
                    opts = [(s, wt) for s, wt, who in SIG if s not in gsig and not (who == 'men' and (gender != 'man' or cut not in ('open', 'bare'))) and not (who == 'harness' and gender == 'woman' and harness_w >= 2)]
                    s = min(opts, key=lambda o: (sigc[o[0]] + 1) / o[1] + r.random() * .05)[0]
                    sigc[s] += 1; gsig.add(s); harness_w += s.startswith('a harness') and gender == 'woman'
                    res['signature'] = s; res['pieces'].append(s)
                    if r.random() < .8: res['pieces'].append(collar(r, disp, cut))
                    if r.random() < .4: res['pieces'].append('iron ankle fetters joined by a chain')
                    elif r.random() < .1: res['pieces'].append('an iron ball on a chain at one ankle')
                if w != 'none' and set(disp) & set(GAGGED): res['pieces'].append(r.choice(['a cloth gag', 'a rawhide bit gag']))
                if w in ('middle', 'heavy') and r.random() < .15: res['pieces'].append(r.choice(['old lash marks across the back', 'faint rope burns on the wrists', 'welts on the upper arms']))
                l['restraints'] = res
        # the people's own parts (section 9 targets), dealt over the whole table
        allL = [l for g in G for l in looks[g[0]]]; mercL = [l for g in byk['merc'] for l in looks[g[0]]]
        def deal_share(ls, field, shares):
            vals = [k for k, c in quotas(shares, len(ls)).items() for _ in range(c)]; r.shuffle(vals)
            for l, v in zip(ls, vals): l[field] = v
        if race in HUMAN:
            deal_share(allL, 'heritage', HERITAGE[race])
            if race == 'southerner':
                for l in allL: l['skin'] = 'olive' if l['heritage'] == 'Mediterranean' else None
                deal_share([l for l in allL if not l['skin']], 'skin', {'brown': 40, 'tanned': 29, 'fair': 11})
            deal_share(mercL, 'dress', {c: (55 if c == OWN[race] else 45 / 8) for c in CULTURES})
            if race == 'northerner' and gender == 'man': deal_share(allL, 'bodyHair', {'standard': 25, 'light': 25, 'none': 50})
        if gender == 'man':
            if race == 'dragonkin':
                for l in allL: l['fur'] = 'scales'
            elif race in ('wolfkin', 'catkin'):
                for l in allL: l['fur'] = 'furry'
                for l in [l for l in allL if l['body'] == 'mature']: l['fur'] = 'ears'  # no mature furry men (E-0354)
                extra = round(len(allL) * (1 - A['furry'])) - sum(l['fur'] == 'ears' for l in allL)
                for l in r.sample([l for l in allL if l['fur'] == 'furry'], max(0, extra)): l['fur'] = 'ears'
            if race in KIN:
                fl = [l for l in allL if l['fur'] in ('furry', 'scales')]
                deal_share(fl, 'hair', {'hair in a colour apart from the fur' if race != 'dragonkin' else 'hair (a mane or long hair) apart from the scales': HAIR[race], 'no hair': 1 - HAIR[race]})
            for l in allL: l['bulge'] = 'none'
            heavy = [l for l in allL if l['body'] in BULGE_BODIES]
            for l in r.sample(heavy, round(len(heavy) / 3)): l['bulge'] = 'large'
            hunks = [l for l in allL if l['body'] == 'hunk']
            for l in r.sample(hunks, min(len(hunks), round(len(allL) * 2 / 45))): l['bulge'] = 'large'
        elif race in KIN:
            for l in allL: l['fur'] = 'horns' if race == 'dragonkin' else 'ears'
        # appeal staples: a lusty woman about one per 45 women, a deliberately ragged outfit about one per 45 (E-0208, D-0586)
        if gender == 'woman':
            for l in r.sample(mercL, round(len(mercL) / 45)): l['lusty'] = True
        for l in r.sample([l for l in mercL if not l.get('lusty')], round(len(mercL) / 45)): l['ragged'] = True
        # a fighter's camp trade (no trade over 7%), different in a group
        fg = [g for g in byk['merc'] if g[4] == 'style']
        put(fg, 'workTrade', spread(r, [g[3] for g in fg], {s: 1 for s in WORK}, lambda k, n: 1))
        for gid, kind, what, n, lean in G:
            g = {'table': table, 'race': race, 'gender': gender, 'kind': kind, 'job': what, 'lean': lean, 'height': [A['minCm'], A['maxCm']], 'looks': looks[gid]}
            if gid in KEEP:  # the kept pilot look takes the last slot, as it was dealt and written
                k = [l for l in old562['wolfkin-man-thrall-mining']['looks'] if l['id'] == KEEP[gid]][0]
                g['looks'][-1] = {'id': k['id'], 'kept': True, 'body': k['body'], 'moment': k['moment'], 'hour': k['hour'], 'weather': k['weather'], 'place': k['place'],
                                  'leadDispositions': k['leadDispositions'], 'restraints': {'weight': k['restraintWeight'], 'pieces': [], 'signature': ''}, 'bulge': k['bulge'], 'fur': 'furry'}
            out['groups'][gid] = g
    json.dump(out, open(HERE + '/deal.json', 'w'), indent=0, ensure_ascii=False)
    n = sum(len(g['looks']) for g in out['groups'].values()); print(len(out['groups']), 'groups', n, 'looks')
    return out

# ---- write: one Opus call per group (medium, pt 1707), the system prompt unit-art.md sections 2 to 7 and 9 word for word ----
def system():
    ua = open(ROOT + '/docs/design/unit-art.md').read(); ph = open(glob.glob(ROOT + '/experiments/E-0561-*/places-head.txt')[0]).read()
    return ('You write rows of the unit art table for airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern). '
            'Each row is one look: a character concept, drawn later by an image model as a painted full-body splash in a real place, plus four face portraits. '
            'You write one whole group at once: the looks that share a race, gender and job, so plan them against each other. Variety is the core rule. The rules follow; they are the designer\'s.\n\n'
            + section(ua, '### How the table is written', '## 3. Who is drawn') + section(ua, '## 3. Who is drawn', '## 8. The sprite sheet')
            + section(ua, '## 9. Variety: the core rule', '## 10. Making the set') + section(ph, '## How a picture uses a place', '## Adding a place'))
FIELDS = """First write one line "PLAN:" with a few words per look: its picture and its pose shape; check that no two shapes repeat in the group, that the shapes the table already has many of are avoided, and that hiding the scenery the looks still tell different stories.
Then reply with one JSON object per look to write, each on ONE line. Fields:
{"id": as dealt, "name": a short descriptive name (human races: it opens with the heritage word), "twist": the person in one line, "personality": one line,
 "archetypes": the lead archetypes or dispositions you kept, "changed": "" or which dealt input you traded and why,
 "face": the face as drawn (human races: opens with the heritage, e.g. "a Korean face", names skin and two or three concrete features; a lusty look: always flushed), "bodyText": the build in words and what shows (the dealt body type named; human races: the skin again; furry men: "<build> furry build", a named lighter chest colour), "heightCm": the dealt height unless traded,
 "clothes": concrete garments, fit and what shows (a dealt large bulge: section 3's fixed phrase right after the lower garment, and nothing over its front), "clothingSubtype": the theme,
 "kit": only what is carried, no pose words, "variant": the weapon or tool variant in two or three words, "work": the camp trade (fighters: the dealt workTrade unless traded) and its two motion beats,
 "palette": [["name", "#rrggbb"], x3],
 thralls only: "before": the old life, "keepsake": one thing from it in its old colour, "jobPiece": one light touch of the job, "restraint": the dealt pieces as worn, each named, on the body ("none" when none),
 "pose": the splash moment, 30-60 words: one instant, the person mid-moment, weight, both hands, gear, face; no scenery, no sound, no purpose,
 "shape": one of """ + ', '.join(SHAPES) + """,
 "setting": AT MOST 30 WORDS (pt 1736: long settings lower the picture): "At {hour}, {weather}, in {place name}: {three to six of the place's words that read as a fantasy RPG}." then at most the one or two props the moment needs; no story, no foe's action, no second person, no light clause,
 "faces": [neutral, happy confident grin, serious angry, shocked flustered comic]: four short lines inside a chest-up crop, eyes on the viewer}"""
RACE_W = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human', 'elf': 'elf', 'orc': 'orc', 'wolfkin': 'wolfkin', 'catkin': 'catkin', 'dragonkin': 'dragonkin'}
def gfile(gid): return f'{HERE}/rows/{gid.replace("/", "--")}.json'
def rows_of(gid):
    f = gfile(gid); return json.load(open(f))['rows'] if os.path.exists(f) else []
def kept_rows(gid):
    if gid not in KEEP: return []
    u = [x for x in json.load(open(P562 + '/rows2/wolfkin-man-thrall-mining.json'))['rows'] if x['id'] == KEEP[gid]][0]
    return [u | {'shape': u.get('shape', 'sit'), 'variant': u.get('variant', 'coal shovel'), 'kept': True}]
def user(gid, g, D):
    table, job = gid.split('/'); lines = []
    mine = [(o, u) for o in D['groups'] if o.startswith(table + '/') and o != gid for u in rows_of(o)]
    if mine:
        lines.append(f"Already written in this race and gender table ({len(mine)} looks; never repeat their person, picture or outfit):")
        lines += [f"- {u['name']}: {u['twist']} [{u.get('shape', '')}; {u.get('variant', '')}]" for o, u in mine]
        sc = Counter(u.get('shape') for o, u in mine); n = len(mine)
        lines.append('Pose shapes so far in this table: ' + ', '.join(f'{k} {v}' for k, v in sc.most_common()) + f'. Caps over the whole table: no shape over 12% ({int(.12 * 360)} of about 360 looks), overhead at most 8% ({int(.08 * 360)}).')
    other = [(o, u) for o in D['groups'] if o.split('/')[1] == job and not o.startswith(table + '/') for u in rows_of(o)]
    if other:
        lines.append(f"\nThe same job already written in the other race and gender tables (never repeat their picture: pose, shape, weapon or tool variant, outfit):")
        lines += [f"- {o.split('/')[0]}: {u['name']}: {u['twist']} | {u.get('shape', '')}; {u.get('variant', '')} | {u['pose'][:110]}" for o, u in other]
    kept = kept_rows(gid)
    if kept: lines.append('\nAlready in this group (kept, do not rewrite):\n' + ''.join(f"- {x['id']}: {x['name']}: {x['twist']} | pose: {x['pose']}\n" for x in kept))
    looks = [l for l in g['looks'] if not l.get('kept')]
    kin = {'ears': 'human-skinned with ears and a tail', 'furry': 'a furry anthro', 'scales': 'a fully scaled anthro dragon', 'horns': 'human-skinned with horns, a few scales and a dragon tail'}
    head = (f"The group: {RACE_W[g['race']]} {g['gender']} ({g['kind']}s), job: {g['job']}. Height range {g['height'][0]}-{g['height'][1]} cm. {len(g['looks'])} looks.\n"
            + ("Fur, per look: " + '; '.join(f"{l['id']}: {kin[l['fur']]}" for l in looks) + '.\n' if any(l.get('fur') for l in looks) else ''))
    return (head + '\n'.join(lines) + "\n\nThe dealt inputs, one per look to write:\n" + '\n'.join(json.dumps(l, ensure_ascii=False) for l in looks) + '\n\n' + FIELDS)

LOG = threading.Lock()
def log(msg):
    with LOG:
        print(time.strftime('%H:%M:%S'), msg, flush=True); open(HERE + '/write.log', 'a').write(time.strftime('%m-%d %H:%M:%S ') + msg + '\n')
def write_group(gid, D, sysm):
    if os.path.exists(gfile(gid)): return 'kept'
    g = D['groups'][gid]; want = [l['id'] for l in g['looks'] if not l.get('kept')]; err = ''
    for attempt in range(5):
        t0 = time.time()
        try:
            txt, toks = ask(sysm, user(gid, g, D) + (f'\n\nYour last reply could not be used: {err}. Reply again in the format above.' if err else ''), effort='medium')
        except Exception as e:
            err = ''; log(f'{gid} call failed ({e}); waiting'); time.sleep(min(1800, 120 * 2 ** attempt)); continue
        plan = [l for l in txt.splitlines() if l.startswith('PLAN')]
        rows = []
        for l in txt.splitlines():
            l = l.strip().rstrip(',')
            if l.startswith('{'):
                try: rows.append(json.loads(l))
                except Exception: pass
        got = [u.get('id') for u in rows]
        miss = [k for k in ('name', 'twist', 'face', 'bodyText', 'clothes', 'kit', 'variant', 'palette', 'pose', 'shape', 'setting', 'faces') for u in rows if k not in u]
        if sorted(got) != sorted(want) or miss:
            err = f'ids {got} for {want}' + (f', missing {sorted(set(miss))}' if miss else ''); log(f'{gid} bad reply: {err}'); continue
        rows = kept_rows(gid) + sorted(rows, key=lambda u: want.index(u['id']))
        json.dump({'plan': plan, 'rows': rows, 'tokens': toks, 'secs': round(time.time() - t0)}, open(gfile(gid), 'w'), indent=1, ensure_ascii=False)
        return f'{len(rows)} rows, {toks} tokens, {round(time.time() - t0)} s'
    return 'FAILED'
def write():
    D = json.load(open(HERE + '/deal.json')); os.makedirs(HERE + '/rows', exist_ok=True); sysm = system()
    args = sys.argv[2:]; maxn = int(args[args.index('--max') + 1]) if '--max' in args else 10 ** 6; workers = int(args[args.index('--workers') + 1]) if '--workers' in args else 6
    if '--only' in args:
        only = args[args.index('--only') + 1].split(',')
        with cf.ThreadPoolExecutor(workers) as ex:
            for gid, msg in zip(only, ex.map(lambda g: write_group(g, D, sysm), only)): log(f'{gid} {msg}')
        return
    lanes = defaultdict(list)
    for t in TABLES:
        for gid in D['groups']:
            if gid.startswith(t + '/'): lanes[gid.split('/')[1]].append(gid)
    budget = [maxn]; lock = threading.Lock()
    def lane(job):
        for gid in lanes[job]:
            if os.path.exists(gfile(gid)): continue
            with lock:
                if budget[0] <= 0: return
                budget[0] -= 1
            log(f'{gid} {write_group(gid, D, sysm)}')
    order = sorted(lanes, key=lambda j: (j.startswith('thrall'), j))
    with cf.ThreadPoolExecutor(workers) as ex: list(ex.map(lane, order))
    done = sum(os.path.exists(gfile(g)) for g in D['groups']); log(f'written {done} of {len(D["groups"])} groups')

# ---- check: section 9's count targets at every level, and the word rules of sections 3 to 5 (code; the readers see the rest) ----
YOUTH = re.compile(r"\b(loli\w*|shota\w*|child(?!hood home)\w*|kids?(?![ -](gloves?|skin|goat|leather|boots?))|teen\w*|schoolgirl\w*|schoolboy\w*|little (girl|boy)|underage|minor|petite)\b", re.I)  # pt 1731: only what reads as a child, and petite
MODERN = re.compile(r"\b(zipper\w*|latex|denim|tank top|t-shirt|sneaker\w*|jeans|bodysuit\w*|catsuit\w*|leggings|gunmetal|tiled(?![ -]roofs?)|chrome|neon|steel table)\b", re.I)  # pt 1736: everything reads as a fantasy RPG
FRONT = re.compile(r"\b(tabard|apron|sash end|front flap|long tunic|knee coat|robe|hakama|kimono|skirt)\b", re.I)
SHOULDER = re.compile(r"\b(slung|resting|rests|propped|balanced|carried|carries|hoisted|laid|lies|braced) (back )?(over|on|across) (his|her|one|the|a) (broad |left |right |bare )?shoulders?\b|\bshouldered\b", re.I)
BULGE = 'bulges, hiding a large genital'
def hexrgb(h):
    h = h.strip().lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)] if re.fullmatch(r'[0-9a-fA-F]{6}', h) else None
def scheme_dist(A_):
    """E-0208 color-check: mean RGB distance after the best matching of the three colours; every pair of schemes."""
    import numpy as np, itertools
    X = np.array(A_, dtype=float)  # n x 3 x 3
    best = None
    for p in itertools.permutations(range(3)):
        d = np.sqrt(((X[:, None, :, :] - X[None, :, list(p), :]) ** 2).sum(-1)).mean(-1)
        best = d if best is None else np.minimum(best, d)
    return best
def check(quiet=False):
    D = json.load(open(HERE + '/deal.json')); G = D['groups']; F = []  # (level, where, problem)
    R = {gid: rows_of(gid) for gid in G}; have = {gid for gid in G if R[gid]}
    def bad(level, where, what): F.append((level, where, what))
    def most(xs):
        c = Counter(xs); return c.most_common(1)[0] if c else ('', 0)
    looks = {l['id']: l for g in G.values() for l in g['looks']}
    for gid in have:
        g = G[gid]; ls = g['looks']; rs = R[gid]; n = len(ls)
        for name, xs, cap in [('body', [l['body'] for l in ls], 2 if n <= 6 else 3), ('pose shape', [u.get('shape') for u in rs], 1 if n <= 6 else 2),
                              ('variant', [u.get('variant', '').lower() for u in rs], 1), ('place family', [l['place']['family'] for l in ls], 1), ('hour', [l['hour'] for l in ls], 1 if n <= 6 else 2)]:
            k, c = most(xs)
            if c > cap: bad('group', gid, f'{name} "{k}" x{c} (max {cap})')
        if sum(u.get('shape') == 'overhead' for u in rs) > 1: bad('group', gid, 'more than one overhead')
        if len({l['moment'] for l in ls}) < 2: bad('group', gid, 'one moment kind')
        if len({l['place']['where'].replace('-type', '') for l in ls}) < 3: bad('group', gid, 'fewer than 3 place kinds')
        if g['kind'] == 'merc':
            if most([l['clothingFamily'] for l in ls])[1] > 1: bad('group', gid, 'clothing family twice')
            leads = [a['temperament'] for l in ls for a in l['leadArchetypes']]
            if len(leads) != len(set(leads)): bad('group', gid, 'a lead temperament twice')
        else:
            if len({l.get('ragsCut') for l in ls if not l.get('kept')}) < min(3, n - 1): bad('group', gid, 'fewer than 3 rags cuts')
            ws = [l['restraints']['weight'] for l in ls]
            if len(set(ws)) < 3 or most(ws)[1] > 2 or not set(ws) & {'none', 'very light'} or not set(ws) & {'middle', 'heavy'}: bad('group', gid, f'restraint weights {ws}')
            sg = [l['restraints']['signature'] for l in ls if l['restraints']['signature']]
            if len(sg) != len(set(sg)): bad('group', gid, 'a signature piece twice')
        P = [[hexrgb(c[1]) for c in u.get('palette', [])] for u in rs]
        if all(len(p) == 3 and all(p) for p in P) and len(P) > 1:
            d = scheme_dist(P)
            for i in range(len(P)):
                for j in range(i + 1, len(P)):
                    if d[i, j] < 35: bad('group', gid, f"palettes {rs[i]['id']} and {rs[j]['id']} {d[i, j]:.0f} apart (min 35)")
        for u in rs:
            if u.get('kept'): continue
            l = looks[u['id']]; txt = ' '.join(str(u.get(k, '')) for k in ('name', 'twist', 'personality', 'face', 'bodyText', 'clothes', 'kit', 'pose', 'setting')) + ' ' + ' '.join(u.get('faces', []))
            if m := YOUTH.search(txt): bad('words', u['id'], f'childlike word "{m.group(0)}"')
            if m := MODERN.search(txt): bad('words', u['id'], f'modern word "{m.group(0)}"')
            if SHOULDER.search(u.get('kit', '') + ' ' + u.get('pose', '')): bad('words', u['id'], 'a shoulder carry?')
            if u.get('shape') not in SHAPES: bad('words', u['id'], f'shape "{u.get("shape")}" not in the list')
            if not (g['height'][0] <= int(u.get('heightCm') or 0) <= g['height'][1]): bad('words', u['id'], f"height {u.get('heightCm')} outside {g['height']}")
            if l['body'] not in u.get('bodyText', '').lower() and not u.get('changed'): bad('deal', u['id'], f"body \"{l['body']}\" not named")
            if g['gender'] == 'man':
                if (l.get('bulge') == 'large') != (BULGE in u.get('clothes', '')): bad('words', u['id'], f"bulge dealt {l.get('bulge')} but the phrase is {'missing' if l.get('bulge') == 'large' else 'there'}")
                if l.get('bulge') == 'large' and (m := FRONT.search(u.get('clothes', ''))): bad('words', u['id'], f'bulge look wears "{m.group(0)}"')
            if g['race'] in HUMAN:
                if not re.match(r"an? [\w-]+( [\w-]+)? face", u.get('face', ''), re.I): bad('words', u['id'], 'face does not open with the heritage ("a Korean face")')  # a people word ("Saxon", "Island") opens the name; the readers judge it
                if re.match(r'western', u.get('name', ''), re.I): bad('words', u['id'], 'name opens "Western"')
            if g['kind'] == 'thrall' and re.search(r'\bleather\b', u.get('restraint', ''), re.I): bad('words', u['id'], '"leather" in the restraints')
            if len(u.get('setting', '').split()) > 32: bad('words', u['id'], f"setting {len(u['setting'].split())} words (max 30, pt 1736)")
            if l['hour'].split(' by ')[0].split()[-1] not in u.get('setting', '').lower()[:40]: bad('words', u['id'], f'setting does not open with the hour "{l["hour"]}"')
    # the race and gender table, the gender, the whole table (only on tables written in full)
    full = [t for t in TABLES if all(gid in have for gid in G if gid.startswith(t + '/'))]
    def share_check(level, where, xs, target, tol, name):
        c = Counter(xs); n = len(xs); t = sum(target.values())
        for k, v in target.items():
            if abs(c[k] / n - v / t) > tol: bad(level, where, f'{name} "{k}" {c[k] / n:.0%} (target {v / t:.0%} ±{tol:.0%})')
    for t in full:
        race, gender = t.split('-'); gs = [gid for gid in G if gid.startswith(t + '/')]; A = ART[t]
        L = [l for gid in gs for l in G[gid]['looks']]; U = [u for gid in gs for u in R[gid]]
        M = [l for gid in gs if G[gid]['kind'] == 'merc' for l in G[gid]['looks']]; T = [l for gid in gs if G[gid]['kind'] == 'thrall' for l in G[gid]['looks']]
        bw = {b: A['body'].get(b) or BODY_FLOOR for b in dict.fromkeys(BODY_TYPES[gender] + list(A['body']))}
        share_check('table', t, [l['body'] for l in M], bw, .02, 'merc body'); share_check('table', t, [l['body'] for l in T], bw, .03, 'thrall body')
        la = Counter(a['name'] for l in M for a in l['leadArchetypes']); arch = [a['name'] for a in ARCH if a['gender'] in ('any', gender)]
        off = [a for a in arch if not 2 <= la[a] <= 5]
        if off: bad('table', t, f'{len(off)} archetypes lead outside 2-5 times: {off[:5]}')
        tc = Counter(a['temperament'] for l in M for a in l['leadArchetypes'])
        if tc and tc.most_common(1)[0][1] / (2 * len(M)) > .13: bad('table', t, f'temperament {tc.most_common(1)[0]} over 13% of leads')
        dc = Counter(d for l in T for d in l['leadDispositions']); offd = [d for d in SHARES if not 5 <= dc[d] <= 9]
        if offd: bad('table', t, f'dispositions leading outside 5-9: {offd}')
        cl = {k: v for k, v in Q[t]['clothing'].items() if v}; share_check('table', t, [l['clothingFamily'] for l in M], cl, .02, 'clothing family')
        share_check('table', t, [l['restraints']['weight'] for l in T], dict(zip(W, WSH[gender])), .04, 'restraint weight')
        sh = Counter(u.get('shape') for u in U); n = len(U)
        for k, v in sh.items():
            if v / n > .12: bad('table', t, f'pose shape "{k}" {v / n:.0%} (max 12%)')
        if sh['overhead'] / n > .08: bad('table', t, f"overhead {sh['overhead'] / n:.0%} (max 8%)")
        pc = Counter(l['place']['id'] for l in L)
        if pc.most_common(1)[0][1] > 1: bad('table', t, f'place twice: {[k for k, v in pc.items() if v > 1][:4]}')
        for k, xs in (('merc', M), ('thrall', T)):
            share_check('table', t, [l['place']['where'].replace('-type', '') for l in xs], WHERE_W[k], .05, f'{k} place kind')
        hc = Counter(l['hour'] for l in L)
        if hc.most_common(1)[0][1] / len(L) > .25 or hc[HOURS[-1]] / len(L) > .2: bad('table', t, f'hours {dict(hc)}')
        wc = Counter(l['weather'] for l in L)
        if wc.most_common(1)[0][1] / len(L) > .3: bad('table', t, f'weather {wc.most_common(1)[0]} over 30%')
        bc = Counter(int(u.get('heightCm') or 0) // 2 for u in U)
        if bc.most_common(1)[0][1] / n > .15: bad('table', t, f'height band {bc.most_common(1)[0][0] * 2} cm {bc.most_common(1)[0][1] / n:.0%} (max 15%)')
        for k in ('name', 'twist', 'keepsake', 'before', 'jobPiece'):
            c = Counter(u.get(k, '').strip().lower() for u in U if u.get(k)); d = [x for x, v in c.items() if v > 1]
            if d: bad('table', t, f'{k} repeated: {d[:3]}')
        P = [[hexrgb(c[1]) for c in u.get('palette', [])] for u in U]; ok = [i for i, p in enumerate(P) if len(p) == 3 and all(p)]
        d = scheme_dist([P[i] for i in ok]); near = [(U[ok[i]]['id'], U[ok[j]]['id'], round(float(d[i, j]))) for i in range(len(ok)) for j in range(i + 1, len(ok)) if d[i, j] < 35]
        if near: bad('table', t, f'{len(near)} palette pairs under 35: {near[:3]}')
        if gender == 'woman':
            lu = sum(bool(l.get('lusty')) for l in M)
            if abs(lu - len(M) / 45) > 1: bad('table', t, f'lusty {lu}')
        fw = [l.get('workTrade') for l in M if l.get('workTrade')]
        if fw and Counter(fw).most_common(1)[0][1] / len(fw) > .07: bad('table', t, f'work trade {Counter(fw).most_common(1)[0]} over 7% of fighters')
    for gender in ('man', 'woman'):
        ts = [t for t in full if t.endswith('-' + gender)]
        if len(ts) < 2: continue
        gs = [gid for gid in G if gid.split('/')[0] in ts]
        byjob = defaultdict(list)
        for gid in gs:
            for u in R[gid]: byjob[gid.split('/')[1]].append(u.get('variant', '').lower())
        for job, vs in byjob.items():
            k, c = most(vs)
            if len(vs) >= 10 and c / len(vs) > .3: bad('gender', gender, f'{job}: variant "{k}" {c / len(vs):.0%} (max 30%)')
    tw = Counter(u.get('twist', '').strip().lower() for gid in have for u in R[gid])
    if (d := [x for x, v in tw.items() if v > 1]): bad('all', '', f'twists repeated: {d[:3]}')
    json.dump({'written': len(have), 'tables_full': full, 'problems': F}, open(HERE + '/check.json', 'w'), indent=0, ensure_ascii=False)
    if not quiet:
        c = Counter(f[0] for f in F); print(f'{len(have)} groups written, {len(full)} tables full; problems:', dict(c))
        for f in F[:400]: print(' ', *f)
    return F

# ---- render: the splash prompt (E-0559 write2.prompt, as the pilot), the race and fur in the subject line ----
SCALES = 'Scales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.'  # v5 unitart/prompts.ts
ANIMAL = {'wolfkin': 'wolf', 'catkin': 'cat', 'dragonkin': 'dragon'}
def subject(g, l):
    r, gen = g['race'], g['gender']; f = l.get('fur')
    if r in HUMAN: return f"{'An' if r == 'easterner' else 'A'} {RACE_W[r].split()[0]} human {gen}"
    if f == 'furry': return f"A {r} {gen}, a furry anthro {ANIMAL[r]}"
    if f == 'scales': return f"A {r} {gen}, a fully scaled anthro dragon"
    if f == 'ears': return f"A {r} {gen}, human-skinned, with {ANIMAL[r]} ears and a tail"
    if f == 'horns': return f"A {r} {gen}, human-skinned, with horns, a few scales and a dragon tail"
    return f"An {r} {gen}" if r[0] in 'aeiou' else f"A {r} {gen}"
HOUR_FIX = re.compile(r'\bAt (morning|afternoon|evening)\b')
def hour_fix(s): return HOUR_FIX.sub(lambda m: f'In the {m.group(1)}', s)
def render_one(gid, u, D):
    g = D['groups'][gid]; l = [x for x in g['looks'] if x['id'] == u['id']][0]
    res = f"Restraints: {u['restraint']}." if g['kind'] == 'thrall' and u.get('restraint', 'none').strip().lower() not in ('none', 'none.', '') else None
    sub = f"{subject(g, l)}: {u['face']}; {u['bodyText']}." + (' ' + SCALES if l.get('fur') == 'scales' else '')
    p = prompt({'out': u['clothes'], 'res': res, 'kit': u['kit'], 'sub': sub, 'pose': u['pose'].rstrip('.'), 'view': '', 'f': u['faces'], 'set': hour_fix(u['setting'])})
    if l.get('fur') in ('furry', 'scales'): p = p.replace('Use: a full-body anime game splash', 'Use: a full-body anime game splash, kemono', 1)
    os.makedirs(HERE + '/prompts', exist_ok=True); open(f"{HERE}/prompts/{u['id']}.txt", 'w').write(p + '\n'); return p
def sample(n=10, seed=10):
    """n written looks for the designer's first look: different tables, mercs and thralls, every moment, no shape twice."""
    D = json.load(open(HERE + '/deal.json')); r = random.Random(seed)
    pool = [(gid, u) for gid in D['groups'] for u in rows_of(gid) if not u.get('kept')]; r.shuffle(pool)
    th = min(3, sum(1 for gid, u in pool if D['groups'][gid]['kind'] == 'thrall')); want = {'merc': n - th, 'thrall': th}; got, tabs, shapes, moments = [], set(), set(), Counter()
    for gid, u in pool:
        g = D['groups'][gid]; l = [x for x in g['looks'] if x['id'] == u['id']][0]
        if want[g['kind']] <= 0 or g['table'] in tabs or u.get('shape') in shapes or moments[l['moment']] >= 4: continue
        got.append((gid, u)); tabs.add(g['table']); shapes.add(u.get('shape')); moments[l['moment']] += 1; want[g['kind']] -= 1
        if len(got) == n: break
    for gid, u in got: render_one(gid, u, D)
    json.dump([u['id'] for gid, u in got], open(HERE + '/samples.json', 'w'))
    for gid, u in got: print(u['id'], '|', u['name'], '|', u.get('shape'))

# ---- resettle: the groups written before pt 1736 keep every field but the setting, rewritten short (one Opus call a group, medium) ----
RESET_SYS = ('You rewrite the setting line of character splash prompts for a medieval-fantasy RPG (swords, crossbows, flintlocks, magic; nothing modern). '
       'The rule, the designer\'s: the setting is AT MOST 30 WORDS: "At {hour}, {weather}, in {place name}: {three to six of the place\'s words}." then at most the one or two props the moment needs. '
       'No story (no foe\'s action, no second person, no history), no light clause: the light comes from the place on its own. The place\'s words are a pool to pick from: leave out any that read modern or futuristic '
       '(tiled walls, steel tables, pipes, gears, a huge lamp) or say them the old way (stone, timber, plaster, iron, brass, candles, oil lamps). Keep what the pose needs to make sense.')
def resettle_group(gid, D):
    f = gfile(gid); d = json.load(open(f)); rows = d['rows']; g = D['groups'][gid]
    todo = [u for u in rows if not u.get('kept') and 'settingLong' not in u and len(u.get('setting', '').split()) > 32]
    if not todo: return 'ok'
    place = {l['id']: l['place'] for l in g['looks']}; err = ''
    for attempt in range(4):
        body = '\n\n'.join(f"=== {u['id']}\nPose: {u['pose']}\nKit: {u['kit']}\nPlace dealt: {json.dumps(place[u['id']], ensure_ascii=False)}\nOld setting: {u['setting']}" for u in todo)
        try: txt, toks = ask(RESET_SYS, body + '\n\nReply with one JSON object per prompt, each on ONE line: {"id": ..., "setting": ...}' + (f'\nYour last reply could not be used: {err}.' if err else ''), effort='medium')
        except Exception as e: log(f'{gid} resettle call failed ({e}); waiting'); time.sleep(min(1800, 120 * 2 ** attempt)); continue
        new = {}
        for l in txt.splitlines():
            l = l.strip().rstrip(',')
            if l.startswith('{'):
                try: x = json.loads(l); new[x['id']] = x['setting']
                except Exception: pass
        bad = [u['id'] for u in todo if u['id'] not in new or len(new[u['id']].split()) > 32]
        if bad: err = f'missing or over 30 words: {bad}'; continue
        for u in todo: u['settingLong'] = u['setting']; u['setting'] = new[u['id']]
        json.dump(d, open(f, 'w'), indent=1, ensure_ascii=False); return f'{len(todo)} settings, {toks} tokens'
    return 'FAILED'
def resettle():
    D = json.load(open(HERE + '/deal.json')); gs = [g for g in D['groups'] if os.path.exists(gfile(g))]
    with cf.ThreadPoolExecutor(6) as ex:
        for gid, msg in zip(gs, ex.map(lambda g: resettle_group(g, D), gs)): log(f'{gid} resettle {msg}')

if __name__ == '__main__':
    {'deal': deal, 'write': write, 'check': check, 'sample': sample, 'resettle': resettle}[sys.argv[1]]()
