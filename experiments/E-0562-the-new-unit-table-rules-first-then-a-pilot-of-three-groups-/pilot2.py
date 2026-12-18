# SUPERSEDED (D-1103 point 1736): this pilot's writer brief asked for a 40-90 word setting with a clause on the light; that over-wrote
# the settings and lowered the pictures. Do not copy it: the brief is E-0563 build.py FIELDS (a setting of at most 30 words, no story, no light clause).
# E-0562 round 2 (D-1103 point 1718): the variety rules, pose shapes, the restraint variety table, the first table's rules.
#   python3 pilot2.py deal | write | render | check      -> deal2.json, rows2/, prompts2/ ; ./draw2.sh ID
import json, os, sys, glob, random, concurrent.futures as cf
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
sys.path.insert(0, HERE)
from pilot import PLACES, ARCH, Q, SHARES, HOURS, WEATHER, CULTURES, wpick, section, ask, prompt
CUT = {'revealing': 'open', 'skimpy': 'bare', 'skintight': 'fitted', 'non-revealing, body-hugging': 'fitted', 'uniform, body-hugging': 'fitted'}  # E-0359
HEIGHT = {'orc-man': (170, 200), 'easterner-woman': (155, 172), 'wolfkin-man': (170, 198), 'southerner-woman': (155, 180)}
GROUPS = [
  ('orc-man-two-handed-heavy', 'merc', 'orc-man', 'Two-handed heavy (Melee fighting style)', 6, {'combat': 3, 'work': 1, 'quiet': 2}, 71),
  ('easterner-woman-cooking', 'merc', 'easterner-woman', 'Cooking (work skill)', 5, {'work': 3, 'combat': 1, 'quiet': 2}, 72),
  ('wolfkin-man-thrall-mining', 'thrall', 'wolfkin-man', 'Mining (top skill of a thrall)', 5, {'work': 3, 'quiet': 2}, 73),
  ('southerner-woman-thrall-melee', 'thrall', 'southerner-woman', 'Melee (top skill of a combat thrall: a gladiator; work is gladiator drills)', 5, {'combat': 2, 'work': 2, 'quiet': 1}, 74),
]
KEEP = {'wolfkin-man-thrall-mining': 'wolfkin-man-thrall-mining-5'}  # the designer: "wolfkin fallen tollmaster coal hauler is great"
WHERE_W = {'merc': {'battle': 40, 'fort': 25, 'around': 15, 'town': 15, 'world': 5}, 'thrall': {'battle': 10, 'fort': 50, 'around': 25, 'town': 15, 'world': 0}}
# the restraint variety table (unit-art.md section 5)
W = ['none', 'very light', 'light', 'middle', 'heavy']
WSH = {'man': [20, 18, 20, 22, 20], 'woman': [20, 18, 24, 26, 12]}
VLIGHT = ['a frayed cord tied round one wrist', 'a thin hide collar, loose and low', 'a rope belt with a small wooden tag on it']
LIGHT = ['a loose collar', 'a pair of iron cuffs with no chain', 'a pair of rawhide wrist cuffs tied with cord, no chain', 'iron ankle rings with no chain']
MIDDLE = ['iron manacles joined by a short chain', 'wrists bound together with rough rope', 'rawhide wrist cuffs linked by a short iron chain', 'iron ankle fetters joined by a chain']
SIG = [('shoulder loops: a chain round each shoulder and through each armpit, crossing at a ring between the shoulder blades', 20, 'any'), ('a collar chained to both wrists', 12, 'any'),
       ('collar-high: the wrists chained up close to the collar', 10, 'any'), ('a cross-chain: one chain over one shoulder and under the other arm', 10, 'any'),
       ('a harness of rawhide straps and iron rings over the chest and back', 10, 'harness'), ('a chain wound round the torso, pinning the upper arms', 8, 'any'),
       ('a wooden wrist stock', 5, 'any'), ('a wooden neck-and-wrist stock', 5, 'any'), ('an iron wrist bar', 5, 'any'), ('heavy iron bracers joined by a chain', 5, 'any'),
       ('rope wrapped round the bare chest and arms, the muscle swelling between the coils', 5, 'men'), ('chained to the work or the place: a forge, a post ring, a wall ring or a cart', 5, 'any')]
GAGGED = ('Gagged defiant', 'Gagged obedient')

def collar(r, disp, cut):
    mat = 'iron' if r.random() < .65 else 'rawhide'; c = f'a loose {mat} collar hanging low on the collarbones'
    if mat == 'iron' and r.random() < .3: c += ', a broken chain end dangling from it' if any(d in ('Defiant', 'Violent', 'Resentful', 'Gagged defiant') for d in disp) else ', a short chain hanging from it'
    if mat == 'iron' and r.random() < .15 and not (set(disp) & {'Charmer', 'Obsessive', 'Devoted'} and cut in ('open', 'bare')): c += ', a ring at its front'
    return c
def restraints(r, w, disp, gender, cut, used_sig):
    if w == 'none': return {'weight': w, 'pieces': [], 'signature': ''}
    if w == 'very light': return {'weight': w, 'pieces': [r.choice(VLIGHT)], 'signature': ''}
    if w == 'light':
        p = r.choice(LIGHT); return {'weight': w, 'pieces': [collar(r, disp, cut) if p == 'a loose collar' else p], 'signature': ''}
    ps = []
    if w == 'middle':
        ps.append(r.choice(MIDDLE))
        if r.random() < .5: ps.append(collar(r, disp, cut))
        sig = ''
    else:
        opts = [(s, wt) for s, wt, who in SIG if s not in used_sig and not (who == 'men' and gender != 'man') and not (who == 'harness' and gender == 'woman' and r.random() < .7)]
        sig = wpick(r, [s for s, _ in opts], [wt for _, wt in opts]); used_sig.add(sig); ps.append(sig)
        if r.random() < .8: ps.append(collar(r, disp, cut))
        if r.random() < .4: ps.append('iron ankle fetters joined by a chain')
        elif r.random() < .1: ps.append('an iron ball on a chain at one ankle')
    if any(d in GAGGED for d in disp): ps.append(r.choice(['a cloth gag', 'a rawhide bit gag']))
    if w in ('middle', 'heavy') and r.random() < .15: ps.append(r.choice(['old lash marks across the back', 'faint rope burns on the wrists', 'welts on the upper arms']))
    return {'weight': w, 'pieces': ps, 'signature': sig}

def deal():
    old = json.load(open(HERE + '/deal.json')); out = {}; used_places = set()
    for gid, kind, table, job, n, lean, seed in GROUPS:
        r = random.Random(seed); gender = table.split('-')[1]; mix = Q[table]['body']; keep = KEEP.get(gid)
        kept = [l for l in old.get(gid, {}).get('looks', []) if l['id'] == keep]
        m = n - len(kept); bodies = [l['body'] for l in kept]
        while len(bodies) < n:
            b = wpick(r, list(mix), list(mix.values()))
            if bodies.count(b) < 2: bodies.append(b)
        bodies = bodies[len(kept):]
        fams = [k for k, v in Q[table]['clothing'].items() if v]
        cloth = r.sample(sorted(fams, key=lambda k: -Q[table]['clothing'][k])[:8], m) if kind == 'merc' else [None] * m
        cuts = [r.choice([CUT.get(k, 'covered') for k, v in Q[table]['clothing'].items() for _ in range(v)]) for _ in range(m)]
        tot = sum(lean.values()); q = {k: int(v * n / tot) for k, v in lean.items()}
        for k in sorted(lean, key=lambda k: -(lean[k] * n / tot - q[k]) + r.random() * 0.1)[:n - sum(q.values())]: q[k] += 1
        for l in kept: q[l['moment']] -= 1
        kinds = [k for k, v in q.items() for _ in range(max(v, 0))]; r.shuffle(kinds)
        fam_used = {l['place']['family'] for l in kept}; kinds_used = [l['place']['where'] for l in kept]
        while True:
            ps = []
            for _ in range(m):
                wh = wpick(r, list(WHERE_W[kind]), list(WHERE_W[kind].values()))
                pool = [p for p in PLACES if (p['where'] in ('battle', 'battle-type') if wh == 'battle' else p['where'] == wh) and p['id'] not in used_places and p['family'] not in fam_used | {x['family'] for x in ps}]
                ps.append(r.choice(pool))
            if len({p['where'].replace('-type', '') for p in ps} | set(kinds_used)) >= 3: break
        used_places |= {p['id'] for p in ps}
        hours = r.sample([h for h in HOURS if h not in {l['hour'] for l in kept}], m)
        if kind == 'merc':
            arch = [a for a in ARCH if a['gender'] in ('any', gender)]; temps = r.sample(sorted({a['temperament'] for a in arch}), 2 * m)
            leads = [[r.choice([a for a in arch if a['temperament'] == t]) for t in temps[2 * i:2 * i + 2]] for i in range(m)]
        else:
            disp = [d for d in SHARES if d not in {x for l in kept for x in l['leadDispositions']}]; r.shuffle(disp); leads = [disp[2 * i:2 * i + 2] for i in range(m)]
            kw = [l['restraintWeight'] for l in kept]
            while True:
                ws = sorted(r.choices(W, weights=WSH[gender], k=m), key=W.index); allw = ws + kw
                if len(set(allw)) >= 3 and max(allw.count(w) for w in allw) <= 2 and set(allw) & {'none', 'very light'} and set(allw) & {'middle', 'heavy'}: break
            heav = sorted(range(m), key=lambda i: sum(sum(SHARES[d][k] * k for k in range(4)) for d in leads[i]) + r.random())
            weight = {i: ws[j] for j, i in enumerate(heav)}; used_sig = set()
        looks = []
        for i in range(m):
            p = ps[i]; wx = [w for w in p.get('weather', WEATHER) if w not in ('smoky',)] or WEATHER
            look = {'id': f'{gid}-{i + 1}', 'body': bodies[i], 'moment': kinds[i], 'hour': hours[i], 'weather': r.choice(wx),
                    'place': {k: p[k] for k in ('id', 'name', 'where', 'family', 'words') if k in p} | ({'lettering': p['lettering']} if p.get('lettering') else {})}
            if kind == 'merc':
                look['clothingFamily'] = cloth[i]; look['leadArchetypes'] = [{'name': a['name'], 'what': a['what'], 'temperament': a['temperament']} for a in leads[i]]
                if table.startswith('easterner'): look['dress'] = 'eastern' if r.random() < 0.55 else r.choice([c for c in CULTURES if c != 'eastern'])
            else:
                look['leadDispositions'] = leads[i]; look['ragsCut'] = cuts[i]
                look['restraints'] = restraints(r, weight[i], leads[i], gender, cuts[i], used_sig); look['restraintWeight'] = weight[i]
                if weight[i] in ('very light', 'light') and set(leads[i]) & set(GAGGED): look['restraints']['pieces'].append(r.choice(['a cloth gag', 'a rawhide bit gag']))
            if table.startswith('southerner'):
                look['heritage'] = r.choice(['desert', 'beach', 'tribal', 'indian', 'mediterranean'])
                look['skin'] = 'olive' if look['heritage'] == 'mediterranean' else wpick(r, ['brown', 'tanned', 'fair'], [40, 29, 11])
            if gender == 'man': look['bulge'] = 'large' if (bodies[i] in ('bara', 'musclegut', 'bear', 'chubby') and r.random() < 1 / 3) or (bodies[i] == 'hunk' and r.random() < 0.04) else 'none'
            if table == 'wolfkin-man': look['hair'] = 'hair in a colour apart from the fur' if r.random() < .65 else 'no hair, fur only'
            looks.append(look)
        out[gid] = {'kind': kind, 'table': table, 'job': job, 'height': HEIGHT[table], 'looks': looks, 'kept': kept}
    json.dump(out, open(HERE + '/deal2.json', 'w'), indent=1); return out

def system():
    ua = open(ROOT + '/docs/design/unit-art.md').read(); ph = open(glob.glob(ROOT + '/experiments/E-0561-*/places-head.txt')[0]).read()
    return ('You write rows of the unit art table for airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern). '
            'Each row is one look: a character concept, drawn later by an image model as a painted full-body splash in a real place, plus four face portraits. '
            'You write one whole group at once: five or six looks that share a race, gender and job, so plan them against each other. Variety is the core rule. The rules follow; they are the designer\'s.\n\n'
            + section(ua, '### How the table is written', '## 3. Who is drawn') + section(ua, '## 3. Who is drawn', '## 8. The sprite sheet')
            + section(ua, '## 9. Variety: the core rule', '## 10. Making the set') + section(ph, '## How a picture uses a place', '## Adding a place'))
FIELDS = '''First write one line "PLAN:" with a few words per look: its picture and its pose shape, then check no two shapes repeat, at most one overhead, and that hiding the scenery the looks still tell different stories.
Then reply with one JSON object per look, each on ONE line. Fields:
{"id": as dealt, "name": a short descriptive name (human races: it opens with the heritage word), "twist": the person in one line, "personality": one line,
 "archetypes": the lead archetypes or dispositions you kept, "changed": "" or which dealt input you traded and why,
 "face": the face as drawn (human races: opens with the heritage, e.g. "a Korean face", names skin and two or three concrete features), "bodyText": the build in words and what shows (human races: the skin again), "heightCm": a number,
 "clothes": concrete garments, fit and what shows (the bulge phrase after the lower garment when dealt large, and then nothing over its front), "clothingSubtype": the theme,
 "kit": only what is carried, no pose words, "variant": the weapon or tool variant in two or three words, "work": the camp trade and its two motion beats,
 "palette": [["name", "#rrggbb"], x3],
 thralls only: "before": the old life, "keepsake": one thing from it in its old colour, "jobPiece": one light touch of the job, "restraint": the dealt pieces as worn, each named, on the body ("none" when none),
 "pose": the splash moment, 30-60 words: one instant, the person mid-moment, weight, both hands, gear, face; no scenery, no sound, no purpose,
 "shape": one of overhead, side swing, thrust or lunge, leap, draw or aim, cast or channel, throw or toss, brace or block, haul carry or drag, power stance, turn, lean, sit, kneel or crouch, recline or lie, walk or stride,
 "setting": opens "At {hour}, {weather}, in {place name}: {place words, minus what a picture cannot show}." then the props the moment needs, then one clause on how the place's light falls on the figure; 40-90 words,
 "faces": [neutral, happy confident grin, serious angry, shocked flustered comic]: four short lines inside a chest-up crop, eyes on the viewer}'''
def user(g, kept_rows):
    sib = ''.join(f"- {x['id']} (kept, do not rewrite): {x['name']}: {x['twist']} | pose: {x['pose']}\n" for x in kept_rows)
    return (f"The group: {g['table']} ({g['kind']}), job: {g['job']}. Height range {g['height'][0]}-{g['height'][1]} cm.\n"
            + (f"Already in this group:\n{sib}\n" if sib else '')
            + "The dealt inputs, one per look to write:\n" + '\n'.join(json.dumps(l, ensure_ascii=False) for l in g['looks']) + '\n\n' + FIELDS)
def write():
    D = json.load(open(HERE + '/deal2.json')); os.makedirs(HERE + '/rows2', exist_ok=True); sysm = system()
    old = {u['id']: u for f in glob.glob(HERE + '/rows/*.json') for u in json.load(open(f))}
    def one(gid):
        f = f'{HERE}/rows2/{gid}.json'
        if os.path.exists(f): return gid, 'kept'
        kept = [old[l['id']] | {'shape': 'sit', 'variant': 'coal shovel', 'kept': True} for l in D[gid]['kept']]
        txt, toks = ask(sysm, user(D[gid], kept), effort='medium')
        plan = [l for l in txt.splitlines() if l.startswith('PLAN')]
        rows = [json.loads(l.strip().rstrip(',')) for l in txt.splitlines() if l.strip().startswith('{')]
        json.dump({'plan': plan, 'rows': kept + rows}, open(f, 'w'), indent=1, ensure_ascii=False); return gid, f'{len(rows)} rows, {toks} tokens'
    with cf.ThreadPoolExecutor(4) as ex:
        for gid, msg in ex.map(one, D): print(gid, msg)

RACE = {'orc-man': 'An orc man', 'easterner-woman': 'An Eastern human woman', 'wolfkin-man': 'A wolfkin man, a furry anthro wolf', 'southerner-woman': 'A Southern human woman'}
def rows(gid): return json.load(open(f'{HERE}/rows2/{gid}.json'))['rows']
def render():
    D = json.load(open(HERE + '/deal2.json')); os.makedirs(HERE + '/prompts2', exist_ok=True); ids = []
    for gid, g in D.items():
        for u in rows(gid):
            if u.get('kept'): continue
            res = f"Restraints: {u['restraint']}." if g['kind'] == 'thrall' and u.get('restraint', 'none') != 'none' else None
            p = prompt({'out': u['clothes'], 'res': res, 'kit': u['kit'], 'sub': f"{RACE[g['table']]}: {u['face']}; {u['bodyText']}.",
                        'pose': u['pose'].rstrip('.'), 'view': '', 'f': u['faces'], 'set': u['setting']})
            if g['table'] == 'wolfkin-man': p = p.replace('Use: a full-body anime game splash', 'Use: a full-body anime game splash, kemono', 1)
            open(f"{HERE}/prompts2/{u['id']}.txt", 'w').write(p + '\n'); ids.append(u['id'])
    print(len(ids))
def check():  # the group-level variety checks of unit-art.md section 9 (a pilot is too small for the table-level shares)
    D = json.load(open(HERE + '/deal2.json')); bad = 0
    for gid, g in D.items():
        rs = rows(gid); looks = g['kept'] + g['looks']; p = []
        def most(xs): c = Counter(xs); return c.most_common(1)[0] if c else ('', 0)
        for name, xs, cap in [('body', [l['body'] for l in looks], 2), ('shape', [u['shape'] for u in rs], 1), ('variant', [u['variant'].lower() for u in rs], 1),
                              ('place family', [l['place']['family'] for l in looks], 1), ('hour', [l['hour'] for l in looks], 1 if len(looks) <= 5 else 2)]:
            k, n = most(xs)
            if n > cap: p.append(f'{name} "{k}" x{n} (max {cap})')
        if sum(u['shape'] == 'overhead' for u in rs) > 1: p.append('more than one overhead')
        if len({l['moment'] for l in looks}) < 2: p.append('one moment kind')
        if len({l['place']['where'].replace('-type', '') for l in looks}) < 3: p.append('fewer than 3 place kinds')
        if g['kind'] == 'merc' and most([l['clothingFamily'] for l in looks])[1] > 1: p.append('clothing family twice')
        if g['kind'] == 'thrall':
            ws = [l['restraintWeight'] for l in looks]
            if len(set(ws)) < 3 or most(ws)[1] > 2: p.append(f'restraint weights {ws}')
            sg = [l['restraints']['signature'] for l in g['looks'] if l['restraints']['signature']]
            if len(sg) != len(set(sg)): p.append('signature piece twice')
        for u in rs:
            if g['table'].startswith(('easterner', 'southerner')) and not u['name'].split()[0] in ('Japanese', 'Chinese', 'Korean', 'Desert', 'Island', 'Tribal', 'Indian-style', 'Mediterranean', 'Polynesian'):
                p.append(f"{u['id']}: name does not open with the heritage")
        print(gid, 'ok' if not p else p, '| shapes:', [u['shape'] for u in rs], '| variants:', [u['variant'] for u in rs]); bad += bool(p)
    return bad

def read():
    from pilot import READ_SYS
    ids = sorted(os.path.basename(f)[:-4] for f in glob.glob(HERE + '/prompts2/*.txt'))
    body = '\n\n'.join(f'=== {i}\n' + open(f'{HERE}/prompts2/{i}.txt').read() for i in ids)
    txt, toks = ask(READ_SYS, body, effort='medium'); open(HERE + '/raw/read2.txt', 'w').write(txt); print(txt)

if __name__ == '__main__':
    {'deal': deal, 'write': write, 'render': render, 'check': check, 'read': read}[sys.argv[1]]()
