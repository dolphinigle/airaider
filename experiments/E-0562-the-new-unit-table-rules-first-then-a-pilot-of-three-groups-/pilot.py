# SUPERSEDED (D-1103 point 1736): this pilot's writer brief asked for a 40-90 word setting with a clause on the light; that over-wrote
# the settings and lowered the pictures. Do not copy it: the brief is E-0563 build.py FIELDS (a setting of at most 30 words, no story, no light clause).
# E-0562: the new unit table's pilot. Deal three groups (code), write each group in one Opus call (medium, pt 1707),
# render the unit-format splash prompts (E-0559 write2.prompt), then ./draw.sh ID draws each on the Codex subscription.
#   python3 pilot.py deal     -> deal.json            (the dealt inputs, seeded)
#   python3 pilot.py write    -> rows/<group>.json    (Opus medium, one call per group, 3 in parallel)
#   python3 pilot.py render   -> prompts/<id>.txt
import json, os, sys, glob, random, re, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
sys.path.insert(0, glob.glob(ROOT + '/experiments/E-0553-*')[0]); from llm import ask
sys.path.insert(0, glob.glob(ROOT + '/experiments/E-0559-*')[0]); from write2 import prompt
PLACES = json.load(open(ROOT + '/docs/design/places.json'))['places']
ARCH = json.load(open(ROOT + '/v5/src/engine/data/archetypes.json'))['archetypes']
Q = json.load(open(glob.glob(ROOT + '/experiments/E-0354-*/quotas-v4.json')[0]))['tables']
# RESTRAINT_SHARES in v5/src/unitart/deal.ts: [none, light, middle, heavy] per disposition (D-0863, D-0864, pt 1383); Dangerous is Violent now (D-1253)
SHARES = {'Defiant': [0, 10, 40, 50], 'Menacing': [0, 0, 30, 70], 'Shy': [50, 40, 10, 0], 'Devoted': [60, 30, 10, 0], 'Docile': [60, 30, 10, 0],
  'Obsessive': [60, 30, 10, 0], 'Captured noble': [20, 50, 30, 0], 'Unruffled': [20, 30, 40, 10], 'Cheerful survivor': [60, 30, 10, 0], 'Charmer': [40, 50, 10, 0],
  'Schemer': [10, 30, 50, 10], 'Enduring': [20, 50, 20, 10], 'Resigned': [20, 30, 40, 10], 'Earnest worker': [70, 30, 0, 0], 'Serene': [60, 30, 10, 0],
  'Dramatic': [20, 50, 20, 10], 'Cold': [20, 50, 30, 0], 'Fearful': [20, 50, 30, 0], 'Resentful': [0, 10, 40, 50], 'Masochistic': [0, 20, 40, 40],
  'Broken will': [70, 30, 0, 0], 'Perfectly trained': [40, 60, 0, 0], 'Content in slavery': [60, 40, 0, 0], 'Longing': [30, 50, 20, 0],
  'Brainwashed': [40, 60, 0, 0], 'Willing': [50, 50, 0, 0], 'Blind loyalty': [60, 40, 0, 0], 'Violent': [0, 0, 30, 70], 'Gagged defiant': [0, 10, 40, 50], 'Gagged obedient': [40, 60, 0, 0]}
assert len(SHARES) == 30
HEIGHT = {'orc-man': (170, 200), 'easterner-woman': (155, 172), 'wolfkin-man': (170, 198)}
GROUPS = [  # id, kind, table, job, looks, leaning of the moment
  ('orc-man-two-handed-heavy', 'merc', 'orc-man', 'Two-handed heavy (Melee fighting style)', 6, {'combat': 3, 'work': 1, 'quiet': 2}),
  ('easterner-woman-cooking', 'merc', 'easterner-woman', 'Cooking (work skill)', 5, {'work': 3, 'combat': 1, 'quiet': 2}),
  ('wolfkin-man-thrall-mining', 'thrall', 'wolfkin-man', 'Mining (top skill of a thrall)', 5, {'work': 3, 'quiet': 2}),
]
WHERE_W = {'merc': {'battle': 40, 'fort': 25, 'around': 15, 'town': 15, 'world': 5}, 'thrall': {'battle': 10, 'fort': 50, 'around': 25, 'town': 15, 'world': 0}}
HOURS = ['at dawn', 'in the morning', 'at noon', 'in the afternoon', 'at dusk', 'at night by lamp or fire']
WEATHER = ['clear', 'rain', 'snowfall', 'thin mist', 'wind', 'storm', 'cold', 'hot']
CULTURES = ['northern', 'western', 'eastern', 'southern', 'elven', 'orcish', 'wolfkin', 'catkin', 'dragonkin']

def wpick(r, items, w): return r.choices(items, weights=w)[0]
def deal(seed=562):
    r = random.Random(seed); out = {}; used_places = set()
    for gid, kind, table, job, n, lean in GROUPS:
        gender = table.split('-')[1]; mix = Q[table]['body']; looks = []
        bodies = []
        while len(bodies) < n:
            b = wpick(r, list(mix), list(mix.values()))
            if bodies.count(b) < 2: bodies.append(b)
        fams = [k for k, v in Q[table]['clothing'].items() if v]; cloth = r.sample(sorted(fams, key=lambda k: -Q[table]['clothing'][k])[:8], n) if kind == 'merc' else [None] * n
        # the moment mix by the group's leaning, rounded to n, at least two kinds (D-1254)
        tot = sum(lean.values()); q = {k: int(v * n / tot) for k, v in lean.items()}
        for k in sorted(lean, key=lambda k: -(lean[k] * n / tot - q[k]) + r.random() * 0.1)[:n - sum(q.values())]: q[k] += 1
        kinds = [k for k, v in q.items() for _ in range(v)]; r.shuffle(kinds)
        # places: different families, at least three where-groups
        while True:
            ps = []
            for _ in range(n):
                wh = wpick(r, list(WHERE_W[kind]), list(WHERE_W[kind].values()))
                pool = [p for p in PLACES if (p['where'] in (wh, wh + '-type') if wh == 'battle' else p['where'] == wh) and p['id'] not in used_places and p['family'] not in {q['family'] for q in ps}]
                ps.append(r.choice(pool))
            if len({p['where'].replace('-type', '') for p in ps}) >= 3: break
        used_places |= {p['id'] for p in ps}
        hours = r.sample(HOURS, n) if n <= len(HOURS) else [r.choice(HOURS) for _ in range(n)]
        if kind == 'merc':
            arch = [a for a in ARCH if a['gender'] in ('any', gender)]; temps = r.sample(sorted({a['temperament'] for a in arch}), 2 * n)
            leads = [[r.choice([a for a in arch if a['temperament'] == t]) for t in temps[2 * i:2 * i + 2]] for i in range(n)]
        else:
            disp = list(SHARES); r.shuffle(disp); leads = [disp[2 * i:2 * i + 2] for i in range(n)]
            # restraint weights spread in the group (pt 1704): none, very light, light, middle, heavy, at most two alike, at least three kinds;
            # the heaviest go to the looks whose dispositions lean heaviest (D-0863 shares)
            W = ['none', 'very light', 'light', 'middle', 'heavy']
            while True:
                ws = sorted(r.choices(W, weights=[22, 20, 20, 22, 16], k=n), key=W.index)
                if len(set(ws)) >= 3 and max(ws.count(w) for w in ws) <= 2: break
            heav = sorted(range(n), key=lambda i: sum(sum(SHARES[d][k] * k for k in range(4)) for d in leads[i]) + r.random())
            weight = {i: ws[j] for j, i in enumerate(heav)}
        for i in range(n):
            p = ps[i]; wx = [w for w in p.get('weather', WEATHER) if w not in ('smoky',)] or WEATHER
            look = {'id': f'{gid}-{i + 1}', 'body': bodies[i], 'moment': kinds[i], 'hour': hours[i], 'weather': r.choice(wx),
                    'place': {k: p[k] for k in ('id', 'name', 'where', 'family', 'words') if k in p} | ({'lettering': p['lettering']} if p.get('lettering') else {})}
            if kind == 'merc':
                look['clothingFamily'] = cloth[i]; look['leadArchetypes'] = [{'name': a['name'], 'what': a['what'], 'temperament': a['temperament']} for a in leads[i]]
                if table.startswith('easterner'): look['dress'] = 'eastern' if r.random() < 0.55 else r.choice([c for c in CULTURES if c != 'eastern'])
            else:
                look['leadDispositions'] = leads[i]
                look['restraintWeight'] = weight[i]
            if gender == 'man': look['bulge'] = 'large' if (bodies[i] in ('bara', 'musclegut', 'bear', 'chubby') and r.random() < 1 / 3) or (bodies[i] == 'hunk' and r.random() < 0.05) else 'none'
            looks.append(look)
        out[gid] = {'kind': kind, 'table': table, 'job': job, 'height': HEIGHT[table], 'looks': looks}
    json.dump(out, open(HERE + '/deal.json', 'w'), indent=1); return out

def section(md, start, end):
    a = md.index(start); b = md.index(end, a); return md[a:b]
def system():
    ua = open(ROOT + '/docs/design/unit-art.md').read(); ph = open(glob.glob(ROOT + '/experiments/E-0561-*/places-head.txt')[0]).read()
    return ('You write rows of the unit art table for airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern). '
            'Each row is one look: a character concept, drawn later by an image model as a painted full-body splash in a real place, plus four face portraits. '
            'You write one whole group at once: five or six looks that share a race, gender and job, so plan them against each other. The rules follow; they are the designer\'s.\n\n'
            + section(ua, '### How the table is written', '## 3. Who is drawn') + section(ua, '## 3. Who is drawn', '## 8. The sprite sheet')
            + section(ph, '## How a picture uses a place', '## Adding a place'))
FIELDS = '''Reply with one JSON object per look, each on ONE line, nothing else. Fields:
{"id": as dealt, "name": a short descriptive name ("Orc maul pit-champion"), "twist": the person in one line, what sets them apart, "personality": one line, how they act,
 "archetypes": the lead archetypes or dispositions you kept, "changed": "" or which dealt input you traded and why,
 "face": the face as drawn: skin or fur and its colours, markings, hair, eyes, the usual expression (race shows here),
 "bodyText": the build in words, what shows (body type named; furry men: "<build> furry build", a named lighter chest colour), "heightCm": a number,
 "clothes": the outfit, concrete garments, fit and what shows (the bulge phrase after the lower garment when dealt large), "clothingSubtype": the outfit's theme,
 "kit": only what is carried, no pose words, "work": the trade it works in camp and its two motion beats,
 "palette": [["name", "#rrggbb"], x3],
 thralls only: "before": the old life in one line, "keepsake": one thing from it in its old colour, "jobPiece": one light touch of the job, "restraint": the pieces as worn, each named, or "none", "signature": the one signature piece or "",
 "pose": the splash moment, 30-60 words, the person mid-moment, weight, hands, gear, face; no scenery,
 "setting": opens "At {hour}, {weather}, in {place name}: {place words}." then the props the moment needs (and nothing the picture cannot show), then one clause on how the place's light falls on the figure; 40-90 words,
 "faces": [neutral, happy confident grin, serious angry, shocked flustered comic]: four short lines in this character's way}'''
def user(gid, g, done):
    sib = ''.join(f"- {x['id']}: {x['name']}: {x['twist']} | {x['pose'][:120]}\n" for x in done)
    return (f"The group: {g['table']} ({g['kind']}), job: {g['job']}. Height range {g['height'][0]}-{g['height'][1]} cm.\n"
            + (f"Already written in this race and gender table (do not repeat them):\n{sib}\n" if sib else '')
            + "The dealt inputs, one per look:\n" + '\n'.join(json.dumps(l, ensure_ascii=False) for l in g['looks']) + '\n\n' + FIELDS)
def write():
    D = json.load(open(HERE + '/deal.json')); os.makedirs(HERE + '/rows', exist_ok=True); sysm = system()
    def one(gid):
        f = f'{HERE}/rows/{gid}.json'
        if os.path.exists(f): return gid, 'kept'
        txt, toks = ask(sysm, user(gid, D[gid], []), effort='medium')
        rows = [json.loads(l.strip().rstrip(',')) for l in txt.splitlines() if l.strip().startswith('{')]
        json.dump(rows, open(f, 'w'), indent=1, ensure_ascii=False); return gid, f'{len(rows)} rows, {toks} tokens'
    with cf.ThreadPoolExecutor(3) as ex:
        for gid, msg in ex.map(one, D): print(gid, msg)

RACE = {'orc-man': 'An orc man', 'easterner-woman': 'An Eastern human woman', 'wolfkin-man': 'A wolfkin man, a furry anthro wolf'}
def render():
    D = json.load(open(HERE + '/deal.json')); os.makedirs(HERE + '/prompts', exist_ok=True); ids = []
    for gid, g in D.items():
        for u in json.load(open(f'{HERE}/rows/{gid}.json')):
            res = None
            if g['kind'] == 'thrall' and u.get('restraint', 'none') != 'none': res = f"Restraints: {u['restraint']}."
            p = prompt({'out': u['clothes'], 'res': res, 'kit': u['kit'], 'sub': f"{RACE[g['table']]}: {u['face']}; {u['bodyText']}.",
                        'pose': u['pose'].rstrip('.'), 'view': '', 'f': u['faces'], 'set': u['setting']})
            if g['table'] == 'wolfkin-man': p = p.replace('Use: a full-body anime game splash', 'Use: a full-body anime game splash, kemono', 1)
            open(f"{HERE}/prompts/{u['id']}.txt", 'w').write(p + '\n'); ids.append(u['id'])
    print(len(ids), ids)

READ_SYS = ('You read image prompts before they are sent to an image model, with no other context. For each prompt, list only real problems a drawing would show: '
            'contradictions; things the picture cannot show (names, history, purpose, sounds, smells); a pose that cannot be drawn or that hides the face or a hand it needs; '
            'gear or props that do not fit the framing; words that may draw as writing; light or weather that hides the figure or the place; anything that reads young; '
            'anything an image filter may refuse. Be brief: one line per problem with the exact words to change and a fix. Say "ok" for a clean prompt.')
def read():
    ids = sorted(os.path.basename(f)[:-4] for f in glob.glob(HERE + '/prompts/*.txt'))
    body = '\n\n'.join(f'=== {i}\n' + open(f'{HERE}/prompts/{i}.txt').read() for i in ids)
    txt, toks = ask(READ_SYS, body, effort='medium'); open(HERE + '/raw/read.txt', 'w').write(txt); print(txt)

if __name__ == '__main__':
    {'deal': deal, 'write': write, 'render': render, 'read': read}[sys.argv[1]]()
