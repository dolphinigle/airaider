"""E-0564 Stage 2: the pilot of ten units with pictures (D-1103 pts 1748, 1749). One look each from ten different groups.
  python3 pilot.py table   -> pilot/plan.txt, pilot/table.json  (one Opus medium call MAKES the table to the approved distribution; code checks the counts)
  python3 pilot.py stage   -> pilot/stage.json  (pose, place and faces for the finished characters, one Opus medium call for the ten)
  python3 pilot.py render  -> pilot/prompts/<id>.txt ; then ./pilot-draw.sh ID
superseded-code-dealt/ holds the first try, where code dealt the archetype, body and clothing (stopped by pt 1749)."""
import csv, glob, json, os, random, re, sys, time, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); X = ROOT + '/experiments/'
sys.path.insert(0, glob.glob(X + 'E-0553-*')[0]); from llm import ask
sys.path.insert(0, glob.glob(X + 'E-0559-*')[0]); from write2 import prompt
OUT = HERE + '/pilot'; os.makedirs(OUT + '/prompts', exist_ok=True)
MIX = json.load(open(HERE + '/distribution-proposal.json')); Q = json.load(open(glob.glob(X + 'E-0354-*/quotas-v4.json')[0]))['tables']
ART = json.load(open(ROOT + '/v5/src/engine/data/art-deal.json')); WHAT = {}
for a in json.load(open(ROOT + '/v5/src/engine/data/archetypes.json'))['archetypes']: WHAT[a['name']] = a['what']
# who: Claude's pick, every race, five men and five women, seven mercs and three thralls, fighters of each class and workers
UNITS = [('northerner-man', 'merc', 'Two-handed heavy (Melee fighting style)'), ('westerner-woman', 'merc', 'Weapon and shield (Melee fighting style)'),
         ('southerner-man', 'merc', 'Smithing (work skill)'), ('elf-woman', 'merc', 'Frost magic (Magic fighting style)'),
         ('orc-woman', 'merc', 'Cooking (work skill)'), ('wolfkin-man', 'merc', 'Natural weapons (Melee fighting style)'),
         ('catkin-woman', 'merc', 'Crossbow (Ranged fighting style)'),
         ('dragonkin-man', 'thrall', 'Mining (top skill)'), ('easterner-woman', 'thrall', 'Tailoring (top skill)'),
         ('catkin-man', 'thrall', 'Melee (top skill; a combat thrall: a gladiator, fighting for show in an arena)')]
WORLD = ('airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern)')
def section(md, start, end):
    a = md.index(start); return md[a:md.index(end, a)]
def lastjson(txt, n):
    rows = []
    for m in re.finditer(r'^\s*\{.*\},?\s*$', txt, re.M):
        try: rows.append(json.loads(m.group(0).strip().rstrip(',')))
        except Exception: pass
    if len(rows) != n: raise ValueError(f'{len(rows)} rows for {n}')
    return rows
def tries(f, what):
    for a in range(3):
        t = time.time()
        try: x = f(); print(what, 'ok', round(time.time() - t), 's', flush=True); return x
        except Exception as e: print(what, 'retry:', str(e)[:200], flush=True)
    raise SystemExit(what + ' failed')
def dist(a, b):
    from itertools import permutations
    h = lambda p: [tuple(int(x[1].lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for x in p]; A, B = h(a), h(b)
    return min(sum(sum((x - y) ** 2 for x, y in zip(A[i], B[j])) ** .5 for i, j in enumerate(q)) / 3 for q in permutations(range(3)))
def counts(shares, n):
    t = sum(shares.values()); q = {k: int(v * n / t) for k, v in shares.items()}
    for k in sorted(shares, key=lambda k: -(shares[k] * n / t - q[k]))[:n - sum(q.values())]: q[k] += 1
    return {k: v for k, v in q.items() if v}
def say(d): return ', '.join(f'{k} {v}' for k, v in d.items())
def table():
    """The writer makes the table (the E-0208 way, D-1103 pt 1749): code hands it the slots, the counts and the archetype pool, and checks the counts after."""
    ua = open(ROOT + '/docs/design/unit-art.md').read(); pool = []; tw = {}
    for x in csv.DictReader(open(glob.glob(X + 'E-0048-*/samples/ideal-archetypes.csv')[0])): tw[(x['gender'], x['family'])] = x['twists']
    ids = [f'{t}-{j.split(" (")[0].lower().replace(" ", "-")}' + ('-thrall' if k == 'thrall' else '') for t, k, j in UNITS]
    for g in ('man', 'woman'):
        us = [(t, k) for t, k, j in UNITS if t.endswith('-' + g)]; n = len(us)
        pool.append(f'## {g.upper()}: {n} looks\nBodies, the counts for these {n} (within 1): {say(counts({x["label"]: x["proposed"] for x in MIX["bodies"][g]}, n))}.\n'
                    f'Clothing families, the counts for these {n} (within 1; a thrall in rags takes none of them): {say(counts({x["label"]: x["proposed"] for x in MIX["clothing"][g]}, n))}.\n'
                    f'Thrall dispositions, shares in %: {say({x["name"]: x["share"] for x in MIX["thralls"][g]["dispositions"]})}.\nArchetype families, the pool, shares in % (popular ones common, a rare one now and then), each with its meaning or twist ideas:\n'
                    + '\n'.join(f'- {x["family"]} {x["proposed"]}: {tw.get((g, x["family"])) or WHAT.get(x["family"], "")}' for x in sorted(MIX['archetypes'][g]['families'], key=lambda x: -x['proposed'])))
    sysm = (f'You write the unit character table for {WORLD}. Each row is one character: who they are, their body, outfit and colours. Players collect these characters and should LIKE them at first sight. '
            'You make the table: you choose each character\'s archetype, body, clothing and the rest yourself, to the distribution you are given. The distribution is a guide: come close to it, not necessarily exact; the right person for the slot comes first. The rules follow; they are the designer\'s.\n\n'
            + section(ua, '### One row', '### Who runs each step') + section(ua, '## 3. Who is drawn', '## 6. The splash') + section(ua, '## 9. Variety: the core rule', '### Who checks'))
    msg = ('The ten slots, one character each:\n' + '\n'.join(f'{i + 1}. id "{d}": {t.replace("-", " ")}, {k}, {j}' for i, (d, (t, k, j)) in enumerate(zip(ids, UNITS))) + '\n\nTHE DISTRIBUTION\n\n' + '\n\n'.join(pool)
           + '\n\nThe three thralls: rags and worn-out clothes both appear; three different restraint weights, one of them none or very light and one middle or heavy; a keepsake on one at most.'
           '\n\nFirst write one short line per slot: who this person is and why a player would love to have them, the archetype, body, clothing family and the three colours. Think of the person first, then what that person would really wear and carry for this job. '
           'Read the ten lines against each other: the counts, ten clearly different people, outfits and colour schemes, no main colour twice, the whole range of colours used. Fix what is off, then write the table: one JSON object per character, each on ONE line:\n'
           '{"id", "name", "archetypeFamily", "twist": one line, "personality": one line, "expression": a few words, "face": the face as drawn, "body": the body type, "bodyText", "heightCm", "bulge": men only, "none" or "large", '
           '"clothingFamily": "" for rags, "clothingSubtype", "clothes": one line, concrete garments with their colours, fit and what shows, "palette": [["name", "#rrggbb"], x3], "kit": one line, what is carried, "variant": two or three words, "work": the skill and its job'
           ' [, human races: "heritage", "skin", "dress"] [, thralls: "disposition", "before", "clothesKind": "rags" or "worn-out", "ragsCut", "restraintWeight", "restraint": one sentence or "none", "jobPiece", "keepsake": or ""]'
           ' [, a large bulge: "lowerGarment": the lower garment\'s words exactly as they stand in "clothes"]}. No pose, no place, no scenery.')
    txt, tok = tries(lambda: (lambda r: (lastjson(r[0], len(UNITS)), r)[1])(ask(sysm, msg, effort='medium')), 'table')
    rows = lastjson(txt, len(UNITS)); assert [x['id'] for x in rows] == ids, [x['id'] for x in rows]
    open(OUT + '/plan.txt', 'w').write(txt[:txt.index('{"id"')]); json.dump(rows, open(OUT + '/table.json', 'w'), indent=1, ensure_ascii=False); print(txt[:txt.index('{"id"')]); check()
def check():
    from collections import Counter
    rows = json.load(open(OUT + '/table.json')); fam = {g: {x['family'] for x in MIX['archetypes'][g]['families']} for g in ('man', 'woman')}
    for g in ('man', 'woman'):
        us = [c for c, u in zip(rows, UNITS) if u[0].endswith('-' + g)]
        for f, key in (('body', 'bodies'), ('clothingFamily', 'clothing')):
            want = counts({x['label']: x['proposed'] for x in MIX[key][g]}, len(us)); got = Counter(c.get(f) or 'rags' for c in us); print(g, f, 'got', dict(got), '| counts', want)
        print(g, 'families', [c['archetypeFamily'] for c in us], 'unknown:', [c['archetypeFamily'] for c in us if c['archetypeFamily'] not in fam[g]])
    ds = sorted((round(dist(a['palette'], b['palette'])), a['name'], b['name']) for i, a in enumerate(rows) for b in rows[:i]); print('nearest schemes (35 is the floor):', ds[:3])
    for c in rows: print('\n##', c['name'], '|', c['archetypeFamily'], '|', c.get('disposition', ''), '|', c['body'], c['heightCm'], 'bulge', c.get('bulge'), '|', c['clothingFamily'] or 'rags ' + c.get('ragsCut', ''), '/', c['clothingSubtype'], '\n ', c['twist'], '|', c['expression'], '\n  face:', c['face'], '\n  body:', c['bodyText'], '\n  clothes:', c['clothes'], '\n  kit:', c['kit'], '| job:', c.get('jobPiece'), '\n  palette:', [x[0] for x in c['palette']], '| restraint:', c.get('restraintWeight'), c.get('restraint'), '| keepsake:', c.get('keepsake'), '| before:', c.get('before'), '| work:', c['work'])
def stage():
    ua = open(ROOT + '/docs/design/unit-art.md').read(); C = json.load(open(OUT + '/table.json')); D = [{'id': c['id'], 'race': t.split('-')[0], 'gender': t.split('-')[1], 'kind': k, 'job': j, 'bulge': c.get('bulge')} for c, (t, k, j) in zip(C, UNITS)]
    sysm = (f'You stage finished characters for their splash art in {WORLD}. Each character is already written and fixed. For each you choose the one moment, the pose and the place that make a player love this very person, then four face lines. '
            'The art quality and the character come first; the place supports them and is never there for its own sake. The rules follow; they are the designer\'s.\n\n' + section(ua, '### Later stages', '## 3. Who is drawn') + section(ua, '## 6. The splash', '### Approved splash') + section(ua, '## 7. The faces', '## 8. The sprite'))
    rules = open(glob.glob(X + 'E-0206-*/pose-writer-rules.md')[0]).read(); chart = open(glob.glob(X + 'E-0213-*/research/pose-chart.md')[0]).read()
    places = '\n'.join(f'- {p["name"]}: {p["words"][:150]}' for p in json.load(open(ROOT + '/docs/design/places.json'))['places'])
    msg = ('POSE RULES (E-0206). They cover the sprite sheet too; use what speaks of the splash and of every pose. Where they differ from your main rules (vignettes, "no scenery"), the main rules win: the splash is a full painted scene.\n\n' + rules
           + '\n\nTHE POSE SURVEY (E-0213): ideas by build and weapon, to adapt to the person.\n\n' + section(chart, 'Build tags:', '## Idle') + '\n\nTHE PLACES: a pool for inspiration, never a limit; you may name a plain fitting place of your own (a forge, a kitchen).\n' + places
           + '\n\nTHE CHARACTERS:\n' + '\n'.join(json.dumps(c | {'job': u['job'], 'kind': u['kind'], 'bulge': u.get('bulge')}, ensure_ascii=False) for u, c in zip(D, C))
           + '\n\nFirst plan: for each character, what moment shows best who they are, then which pose, then where that moment would truly happen. Read the ten against each other: no pose shape twice, no place twice, a mix of work, combat and quiet. '
           'Then reply with one JSON object per character, each on ONE line:\n{"id", "moment": work, combat or quiet, "why": one line, how the pose and the place come from who they are, "shape": from the pose shapes, "surveyId": the pose idea adapted, or "", '
           '"pose": 30-60 words, one instant: weight and feet, both hands, the gear, the look on the face; no scenery, "setting": AT MOST 30 WORDS, the hour, the weather, the place in a few of its words, then at most one or two props the moment needs, "faces": [neutral, happy confident grin, serious angry, shocked flustered], short lines inside a chest-up crop}')
    rows = tries(lambda: lastjson(ask(sysm, msg, effort='medium')[0], len(D)), 'stage'); json.dump(rows, open(OUT + '/stage.json', 'w'), indent=1, ensure_ascii=False)
    for x in rows: print('\n##', x['id'], '|', x['moment'], x['shape'], x['surveyId'], '|', x['why'], '\n  pose:', x['pose'], f'\n  setting ({len(x["setting"].split())}w):', x['setting'], '\n  faces:', x['faces'])
ANIMAL = {'wolfkin': 'wolf', 'catkin': 'cat', 'dragonkin': 'dragon'}
SCALES = ' Scales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.'
BULGE = ' whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape'
PEOPLE = {'northerner': 'Northern human', 'westerner': 'European human', 'easterner': 'East Asian human', 'southerner': 'Southern human'}
def render():
    C = json.load(open(OUT + '/table.json')); S = {x['id']: x for x in json.load(open(OUT + '/stage.json'))}
    for c, (t, kind, job) in zip(C, UNITS):
        u = c; s = S[u['id']]; r, g = t.split('-'); cl = c['clothes']
        if u.get('bulge') == 'large':
            assert cl.count(c['lowerGarment']) == 1, (u['id'], c['lowerGarment']); cl = cl.replace(c['lowerGarment'], c['lowerGarment'] + BULGE); cl = re.sub(re.escape(BULGE) + r'(?= )', lambda m: m.group(0) + ',', cl)
        kin = {'man': f', a furry anthro {ANIMAL.get(r)}' if r != 'dragonkin' else ', a fully scaled anthro dragon', 'woman': f', human-skinned, with {ANIMAL.get(r)} ears and a tail'}[g] if r in ANIMAL else ''
        who = f'{PEOPLE.get(r, r)} {g}'; sub = f'an attractive {c["name"]}, {"an" if who[0].lower() in "aeiou" else "a"} {who}{kin}: {c["face"].rstrip(".")}; {c["bodyText"].rstrip(".")}.' + (SCALES if r == 'dragonkin' and g == 'man' else '')
        kit = '; '.join(x.rstrip('.') for x in dict.fromkeys([c['kit'], c.get('jobPiece') or '']) if x); res = c.get('restraint') or 'none'
        if c.get('keepsake') and c['keepsake'].lower() not in cl.lower(): kit += f'; {c["keepsake"]}'
        p = prompt({'out': cl, 'res': None if res.strip('. ').lower() == 'none' else f'Restraints: {res}', 'kit': kit, 'sub': sub, 'pose': s['pose'].rstrip('.'), 'f': [f.rstrip('.') for f in s['faces']], 'set': s['setting'].rstrip('.') + '.'})
        if kin and g == 'man': p = p.replace('anime game splash', 'anime game splash, kemono', 1)
        open(f'{OUT}/prompts/{u["id"]}.txt', 'w').write(p + '\n')
        bad = re.findall(r'\b(petite|child\w*|teen\w*|slave|leather(?=[^.]*collar)|latex|denim|tabard)\b', p, re.I); print(u['id'], len(p.split()), 'words', len(s['setting'].split()), 'in setting', bad or '')
if __name__ == '__main__': {'table': table, 'check': check, 'stage': stage, 'render': render}[sys.argv[1]]()
