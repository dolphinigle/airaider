"""E-0564 Stage 2: the pilot of ten units with pictures (D-1103 pt 1748). One look each from ten different groups.
  python3 pilot.py deal    -> pilot/deal.json   (code deals the inputs by the approved mix as quotas, as the table will, seeded once)
  python3 pilot.py write   -> pilot/characters/<id>.json  (stage A: the character alone, one Opus medium call each)
  python3 pilot.py recolor -> the recolour pass over the ten (E-0208); the first colours stay in pilot/before-recolor/
  python3 pilot.py stage   -> pilot/stage.json  (stage B: pose, place and faces for the finished characters, one Opus medium call for the ten)
  python3 pilot.py render  -> pilot/prompts/<id>.txt ; then ./pilot-draw.sh ID"""
import csv, glob, json, os, random, re, sys, time, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); X = ROOT + '/experiments/'
sys.path.insert(0, glob.glob(X + 'E-0553-*')[0]); from llm import ask
sys.path.insert(0, glob.glob(X + 'E-0559-*')[0]); from write2 import prompt
OUT = HERE + '/pilot'; os.makedirs(OUT + '/characters', exist_ok=True); os.makedirs(OUT + '/prompts', exist_ok=True)
MIX = json.load(open(HERE + '/distribution-proposal.json')); Q = json.load(open(glob.glob(X + 'E-0354-*/quotas-v4.json')[0]))['tables']
ART = json.load(open(ROOT + '/v5/src/engine/data/art-deal.json')); WHAT = {}
for a in json.load(open(ROOT + '/v5/src/engine/data/archetypes.json'))['archetypes']: WHAT[a['name']] = a['what']
# who: Claude's pick, every race, five men and five women, seven mercs and three thralls, fighters of each class and workers
UNITS = [('northerner-man', 'merc', 'Two-handed heavy (Melee fighting style)', ('bara', 'hunk')), ('westerner-woman', 'merc', 'Weapon and shield (Melee fighting style)', ()),
         ('southerner-man', 'merc', 'Smithing (work skill)', ()), ('elf-woman', 'merc', 'Frost magic (Magic fighting style)', ()),
         ('orc-woman', 'merc', 'Cooking (work skill)', ()), ('wolfkin-man', 'merc', 'Natural weapons (Melee fighting style)', ()),
         ('catkin-woman', 'merc', 'Crossbow (Ranged fighting style)', ()),
         ('dragonkin-man', 'thrall', 'Mining (top skill)', ()), ('easterner-woman', 'thrall', 'Tailoring (top skill)', ()),
         ('catkin-man', 'thrall', 'Melee (top skill; a combat thrall: a gladiator, fighting for show in an arena)', ())]
LEANFAM = {'northerner-man': ['stoic warrior', 'wild barbarian', 'gentle giant', 'berserker', 'daddy'], 'westerner-woman': ['ojou-sama', 'femme fatale', 'mysterious', 'strict disciplinarian', 'tsundere'],
           'southerner-man': ['golden himbo', 'genki', 'lazy slacker', 'showman', 'smiling schemer']}   # section 3's human leans; x2 is Claude's, tried here
HERITAGE = {'northerner': {'Nordic': 1, 'Slavic': 1}, 'westerner': {'European': 2, 'Roman': 1}, 'easterner': {'Japanese': 1, 'Chinese': 1, 'Korean': 1},
            'southerner': {'Desert': 1, 'Island': 1, 'Tribal': 1, 'Indian-style': 1, 'Mediterranean': 1}}
OWN = {'northerner': 'northern', 'westerner': 'western', 'easterner': 'eastern', 'southerner': 'southern'}
CULT = ['northern', 'western', 'eastern', 'southern', 'elven', 'orcish', 'catfolk', 'wolfkin', 'dragonkin']
HAIR = {'wolfkin': .65, 'catkin': .5, 'dragonkin': .2}
sys.path.insert(0, glob.glob(X + 'E-0562-*')[0]); from pilot2 import SIG, LIGHT, MIDDLE; from pilot import SHARES, section  # section 5's pieces and shares
VLIGHT = ['a frayed cord tied round one wrist', 'a thin hide collar', 'a rope belt with a small wooden tag on it']
COLLAR = ['a broad flat iron collar', 'a thin hammered iron ring collar', 'a riveted iron band collar', 'a hinged iron collar', 'a rawhide cord collar', 'a wide rough-hide collar']  # pt 1747: no loose, low line
def pick(r, d): return r.choices(list(d), weights=list(d.values()))[0]
def restraints(r, w, gender):
    if w == 'none': ps = []
    elif w == 'very light': ps = [r.choice(VLIGHT)]
    elif w == 'light': p = r.choice(LIGHT); ps = [r.choice(COLLAR) if 'collar' in p else p]
    elif w == 'middle': ps = [r.choice(MIDDLE)] + ([r.choice(COLLAR)] if r.random() < .5 else [])
    else: ps = [pick(r, {s: x for s, x, who in SIG if not (who != 'any' and gender == 'woman')})] + ([r.choice(COLLAR)] if r.random() < .8 else []) + (['iron ankle fetters joined by a chain'] if r.random() < .4 else [])
    return {'weight': w, 'pieces': ps}
def quota(r, d, n):
    """n picks spread evenly over the shares (systematic draw, random start): the table's quotas, for a handful of looks."""
    items = sorted(d.items(), key=lambda x: -x[1]); tot = sum(d.values()); step = tot / n; at = r.random() * step; out = []; c = 0
    for k, v in items:
        c += v
        while at < c and len(out) < n: out.append(k); at += step
    r.shuffle(out); return out
def deal(seed=5640):
    r = random.Random(seed); out = []; twists = {}
    for x in csv.DictReader(open(glob.glob(X + 'E-0048-*/samples/ideal-archetypes.csv')[0])): twists[(x['gender'], x['family'])] = x['twists']
    kinds = ['rags', 'worn-out clothes', r.choice(['rags', 'worn-out clothes'])]; r.shuffle(kinds)
    for t, kind, job, lean in UNITS:
        race, g = t.split('-'); out.append({'id': f'{t}-{job.split(" (")[0].lower().replace(" ", "-")}' + ('-thrall' if kind == 'thrall' else ''), 'race': race, 'gender': g, 'kind': kind, 'job': job} | ({'clothesKind': kinds.pop()} if kind == 'thrall' else {}))
    for g in ('man', 'woman'):
        us = [u for u in out if u['gender'] == g]; mix = {x['family']: x['proposed'] for x in MIX['archetypes'][g]['families']}
        mercs = [u for u in us if u['kind'] == 'merc']; thr = [u for u in us if u['kind'] == 'thrall']; fams = quota(r, mix, len(mercs))
        # the human race's leaning families weigh double when the dealt families are handed out (section 3; the weight is Claude's)
        for u in sorted(mercs, key=lambda u: f"{u['race']}-{g}" not in LEANFAM):
            L = LEANFAM.get(f"{u['race']}-{g}", []); u['archetypeFamily'] = r.choices(fams, weights=[2 if f in L else 1 for f in fams])[0]; fams.remove(u['archetypeFamily'])
        for u, d in zip(thr, quota(r, {x['name']: x['share'] for x in MIX['thralls'][g]['dispositions']}, len(thr))):
            src = [x['from'] for x in MIX['thralls'][g]['dispositions'] if x['name'] == d][0]; u['disposition'] = d; u['archetypeFamily'] = pick(r, {k: v for k, v in mix.items() if k in src} or mix)
        for u in us: u['familyMeans'] = WHAT.get(u['archetypeFamily']) or ''; u['familyTwistIdeas'] = twists.get((g, u['archetypeFamily']), '')
        dressed = [u for u in us if u.get('clothesKind') != 'rags']
        for u, c in zip(dressed, quota(r, {x['label']: x['proposed'] for x in MIX['clothing'][g]}, len(dressed))): u['clothingFamily'] = c
        for u in us:
            if u.get('clothesKind') == 'rags': u['ragsCut'] = pick(r, MIX['thralls'][g]['rags'])
        bodies = quota(r, {x['label']: x['proposed'] for x in MIX['bodies'][g]}, len(us))
        leans = dict((f'{t}-{j}', l) for t, k, j, l in UNITS)
        for u in sorted(us, key=lambda u: not leans[f"{u['race']}-{g}-{u['job']}"]):  # each from its own race's mix, as far as the dealt bodies go
            q = Q[f"{u['race']}-{g}"]['body']; l = leans[f"{u['race']}-{g}-{u['job']}"]
            u['body'] = r.choices(bodies, weights=[(q.get(b) or .01) * (2 if b in l else 1) for b in bodies])[0]; bodies.remove(u['body'])
    ws = [[0, 1], [2], [3, 4]]  # a group's rule (section 5): three weights, one none or very light, one middle or heavy; the heaviest to the heaviest-leaning
    thr = sorted([u for u in out if u['kind'] == 'thrall'], key=lambda u: sum(k * v for k, v in enumerate(SHARES[u['disposition']])) + r.random())
    for u, w in zip(thr, ws): u['restraints'] = restraints(r, r.choices(['none', 'very light', 'light', 'middle', 'heavy'], weights=[(20, 18, 22, 24, 16)[i] if i in w else 0 for i in range(5)])[0], u['gender']); u['keepsake'] = False
    r.choice(thr)['keepsake'] = True
    for u in out:
        race, g, t = u['race'], u['gender'], f"{u['race']}-{u['gender']}"
        hs = [h for h, b in ART[t]['heights'] if b == u['body']] or [h for h, b in ART[t]['heights']]; u['heightCm'] = r.choice(hs)
        if race in HERITAGE:
            u['heritage'] = pick(r, HERITAGE[race])
            if race == 'southerner': u['skin'] = 'olive' if u['heritage'] == 'Mediterranean' else pick(r, {'brown': 40, 'tanned': 29, 'fair': 11})
            if u['kind'] == 'merc': u['dress'] = OWN[race] if r.random() < .55 else r.choice([x for x in CULT if x != OWN[race]])
            if t == 'northerner-man': u['bodyHair'] = pick(r, {'standard': 25, 'light': 25, 'none': 50})
        if g == 'man':
            if race in HAIR: u['fur'] = 'fully scaled anthro dragon' if race == 'dragonkin' else 'furry anthro'; u['headHair'] = 'head hair in its own colour' if r.random() < HAIR[race] else 'no head hair'
            u['bulge'] = 'large' if r.random() < {'bara': 1/3, 'musclegut': 1/3, 'bear': 1/3, 'chubby': 1/3, 'hunk': 2/16}.get(u['body'], 0) else 'none'
        elif race in HAIR: u['fur'] = 'human-skinned with horns, a few scales and a dragon tail' if race == 'dragonkin' else 'human-skinned with ears and a tail'
    json.dump(out, open(OUT + '/deal.json', 'w'), indent=1, ensure_ascii=False)
    for u in out: print(u['id'], '|', u['archetypeFamily'], '|', u.get('disposition', ''), '|', u['body'], u['heightCm'], '|', u.get('clothingFamily') or 'rags ' + u['ragsCut'], '|', {k: u[k] for k in ('heritage', 'skin', 'dress', 'bodyHair', 'headHair', 'bulge', 'clothesKind', 'restraints', 'keepsake') if k in u})

WORLD = ('airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern)')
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
def write():
    ua = open(ROOT + '/docs/design/unit-art.md').read(); D = json.load(open(OUT + '/deal.json'))
    sysm = (f'You write rows of the unit character table for {WORLD}. Each row is one character: who they are, their body, outfit and colours. Players collect these characters and should LIKE them at first sight. '
            'The rules follow; they are the designer\'s.\n\n' + section(ua, '### One row', '### Who runs each step') + section(ua, '## 3. Who is drawn', '## 6. The splash') + section(ua, '## 9. Variety: the core rule', '### Who checks'))
    F = ('Think first of who this person is and why a player would love to have them, then what that person would really wear and carry for this job. The dealt family, body and clothing are kept; the twist is yours (the ideas are a pool, not a menu). '
         'No pose, no place, no scenery. Reply with one JSON object on ONE line, nothing else:\n'
         '{"id": as dealt, "name", "archetypeFamily", "twist": one line, "personality": one line, "expression": a few words, "face": the face as drawn, "bodyText", "heightCm", '
         '"clothes": one line, concrete garments with their colours, fit and what shows, "clothingSubtype", "palette": [["name", "#rrggbb"], x3], "kit": one line, what is carried, "variant": two or three words, "work": the skill and its job'
         ' [, thralls: "before", "restraint": one sentence wearing exactly the dealt pieces or "none", "jobPiece", "keepsake": only when dealt true, else ""]'
         ' [, when the bulge is dealt large: "lowerGarment": the lower garment\'s words exactly as they stand in "clothes"], "changed": "" or what you blended in}')
    def one(u):
        f = f'{OUT}/characters/{u["id"]}.json'
        if os.path.exists(f): return
        sib = '\n'.join(f'- {o["race"]} {o["gender"]}, {o["job"]}: {o["archetypeFamily"]}, {o["body"]}, {o.get("clothingFamily") or "rags"}' for o in D if o is not u)
        msg = f'Other characters being written beside this one (make yours clearly a different person, outfit and colours):\n{sib}\n\nThe dealt character:\n{json.dumps(u, ensure_ascii=False)}\n\n{F}'
        x = tries(lambda: lastjson(ask(sysm, msg, effort='medium')[0], 1)[0], u['id']); json.dump(x, open(f, 'w'), indent=1, ensure_ascii=False)
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(one, D))
    for u in D:
        x = json.load(open(f'{OUT}/characters/{u["id"]}.json')); print('\n##', x['name'], '|', x['twist'], '|', x['expression'], '\n  face:', x['face'], '\n  body:', x['bodyText'], '\n  clothes:', x['clothes'], '\n  kit:', x['kit'], '\n  palette:', x['palette'], '| restraint:', x.get('restraint'), '| keepsake:', x.get('keepsake'), '| before:', x.get('before'), '| work:', x['work'], '| changed:', x['changed'])
def stage():
    ua = open(ROOT + '/docs/design/unit-art.md').read(); D = json.load(open(OUT + '/deal.json')); C = [json.load(open(f'{OUT}/characters/{u["id"]}.json')) for u in D]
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
def dist(a, b):
    from itertools import permutations
    h = lambda p: [tuple(int(x[1].lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for x in p]; A, B = h(a), h(b)
    return min(sum(sum((x - y) ** 2 for x, y in zip(A[i], B[j])) ** .5 for i, j in enumerate(q)) / 3 for q in permutations(range(3)))
def recolor():
    """The recolour pass of the first table (E-0208): the ten schemes read side by side; only colour words change."""
    ua = open(ROOT + '/docs/design/unit-art.md').read(); D = json.load(open(OUT + '/deal.json')); C = [json.load(open(f'{OUT}/characters/{u["id"]}.json')) for u in D]
    def show(C):
        ds = sorted((round(dist(a['palette'], b['palette'])), a['name'], b['name']) for i, a in enumerate(C) for b in C[:i]); print('nearest schemes:', ds[:4])
    show(C); os.makedirs(OUT + '/before-recolor', exist_ok=True)
    for c in C: json.dump(c, open(f'{OUT}/before-recolor/{c["id"]}.json', 'w'), indent=1, ensure_ascii=False)
    sysm = ('You are the colour designer of the unit art table for ' + WORLD + '. The characters are finished and were written apart, so some share the same colours. Give each a colour scheme of its own that suits the person, the skin, fur or scales, the culture and the job, beautiful on a game card; '
            'read side by side, no two share a main colour, and the set uses the whole range: reds, blues, greens, purples, black, white, pastels, metals. Keep a scheme that already works alone. Change only colour words (garments, kit, trim, keepsake); the garments, cut, skin, fur, scales and hair stay exactly. '
            'Thrall clothes stay dull: undyed or dull-dyed rags, faded worn-out clothes.')
    keys = ('clothes', 'kit', 'palette', 'lowerGarment', 'keepsake', 'jobPiece', 'twist')
    msg = '\n'.join(json.dumps({k: c[k] for k in ('id', 'name', 'face', 'bodyText') + keys if k in c}, ensure_ascii=False) for c in C) + '\n\nReply with one JSON object per character, each on ONE line, all ten: {"id", ' + ', '.join(f'"{k}"' for k in keys) + '} (only the fields the character has; "lowerGarment" stays an exact quote of "clothes"; palette [["name", "#rrggbb"], x3]).'
    R = {x['id']: x for x in tries(lambda: lastjson(ask(sysm, msg, effort='medium')[0], len(D)), 'recolor')}
    for c in C:
        c |= {k: v for k, v in R[c['id']].items() if k in keys and k in c}; json.dump(c, open(f'{OUT}/characters/{c["id"]}.json', 'w'), indent=1, ensure_ascii=False); print('\n##', c['name'], c['palette'], '\n ', c['clothes'], '\n ', c['kit'])
    show(C)
ANIMAL = {'wolfkin': 'wolf', 'catkin': 'cat', 'dragonkin': 'dragon'}
SCALES = ' Scales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.'
BULGE = ' whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape'
PEOPLE = {'northerner': 'Northern human', 'westerner': 'European human', 'easterner': 'East Asian human', 'southerner': 'Southern human'}
def render():
    D = json.load(open(OUT + '/deal.json')); S = {x['id']: x for x in json.load(open(OUT + '/stage.json'))}
    for u in D:
        c = json.load(open(f'{OUT}/characters/{u["id"]}.json')); s = S[u['id']]; r, g = u['race'], u['gender']; cl = c['clothes']
        if u.get('bulge') == 'large':
            assert cl.count(c['lowerGarment']) == 1, (u['id'], c['lowerGarment']); cl = cl.replace(c['lowerGarment'], c['lowerGarment'] + BULGE)
        kin = {'man': f', a furry anthro {ANIMAL.get(r)}' if r != 'dragonkin' else ', a fully scaled anthro dragon', 'woman': f', human-skinned, with {ANIMAL.get(r)} ears and a tail'}[g] if r in ANIMAL else ''
        who = f'{PEOPLE.get(r, r)} {g}'; sub = f'an attractive {c["name"]}, {"an" if who[0].lower() in "aeiou" else "a"} {who}{kin}: {c["face"].rstrip(".")}; {c["bodyText"].rstrip(".")}.' + (SCALES if r == 'dragonkin' and g == 'man' else '')
        kit = '; '.join(x.rstrip('.') for x in dict.fromkeys([c['kit'], c.get('jobPiece') or '']) if x); res = c.get('restraint') or 'none'
        if c.get('keepsake') and c['keepsake'].lower() not in cl.lower(): kit += f'; {c["keepsake"]}'
        p = prompt({'out': cl, 'res': None if res.strip('. ').lower() == 'none' else f'Restraints: {res}', 'kit': kit, 'sub': sub, 'pose': s['pose'].rstrip('.'), 'f': [f.rstrip('.') for f in s['faces']], 'set': s['setting'].rstrip('.') + '.'})
        if kin and g == 'man': p = p.replace('anime game splash', 'anime game splash, kemono', 1)
        open(f'{OUT}/prompts/{u["id"]}.txt', 'w').write(p + '\n')
        bad = re.findall(r'\b(petite|child\w*|teen\w*|slave|leather(?=[^.]*collar)|latex|denim|tabard)\b', p, re.I); print(u['id'], len(p.split()), 'words', len(s['setting'].split()), 'in setting', bad or '')
if __name__ == '__main__': {'deal': deal, 'write': write, 'recolor': recolor, 'stage': stage, 'render': render}[sys.argv[1]]()
