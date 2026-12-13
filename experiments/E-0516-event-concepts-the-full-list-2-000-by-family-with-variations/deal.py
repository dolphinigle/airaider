# E-0516 (D-1103 point 1505): deal each concept's four takes: the genders by its cast (point 1500's slots), and for each take a beat, a
# framing and a light, and for each figure a people (orc women at half weight, point 1494), a body type (its gender's) and an archetype
# (by gender); bodies by the game's quota (body-weights.json). Seeded per concept id, so a rerun deals the same. Writes chunks/cNN.jsonl (about 120 concepts each) for the writers.
import json, glob, random, hashlib, os, re
A = json.load(open('../../v5/src/engine/data/archetypes.json'))['archetypes']
ARCH = {g: [a['name'] for a in A if a['gender'] in ('any', g)] for g in ('man', 'woman')}
# the designer: "the body type should be from the game ideal distrubtion": each people and gender's art-table quota (roster/body.ts
# bodyWeights, exported to body-weights.json), as a unit's body is dealt in the game
BW = json.load(open('body-weights.json'))
PEOPLES = ['northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc']
BEATS = ['the start: just before the moment', 'the peak: the moment itself', 'the after: what it left', 'a quiet aside: a close, small detail of it']
FRAMES = ['wide shot, the whole place', 'mid shot, waist up', 'close-up on the faces', 'over one figure\'s shoulder', 'low angle, looking up', 'high angle, looking down', 'side view, in profile', 'from behind the figures, toward what they face']
LIGHTS = ['misty dawn', 'bright noon sun', 'golden late afternoon', 'red dusk', 'night, firelight', 'indoor lamplight or candlelight', 'moonlight', 'grey rain', 'falling snow', 'fog', 'storm light', 'overcast, flat grey']
G = {'m': 'man', 'f': 'woman'}
# point 1508 (the designer: "for outfits i think you should do same: check the table for mercs/thralls"; "yea for the actors / archetypes etc
# i want u to make it like that table, varied etc. it has rules for the vairation thing too right"): every figure is an actor dealt from the
# Unit Art Roster: a merc row of its people and gender (E-0354's 810 rows, built to quotas-v4 and the character-art rules), its clothing
# family fitting the picture's tone; a thrall or captive a row of the thrall table (E-0359). The row brings its body, archetype family,
# personality, clothing and colours; the expression and pose stay the writer's, for the moment. On its own stream (id + "actor").
import glob as _g
_X = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ART = {'catfolk': 'catkin'}
MERC = {os.path.basename(p)[:-5]: json.load(open(p)) for p in _g.glob(os.path.join(_X, 'E-0354-*', 'table', '*.json'))}
THRALL = {os.path.basename(p)[:-5]: json.load(open(p)) for p in _g.glob(os.path.join(_X, 'E-0359-*', 'table', '*.json'))}
TONE = {'slice': {'non-revealing, plain', 'uniform, plain', 'military', 'armored', 'costume', 'non-revealing, body-hugging'},
        'middle': {'non-revealing, body-hugging', 'uniform, body-hugging', 'skintight', 'military'},
        'hot': {'revealing', 'skimpy', 'skintight'}}
MERC_KEYS = ['name', 'heritage', 'skin', 'look', 'body', 'body_hair', 'furry', 'archetype_family', 'personality', 'clothing', 'colors']
THRALL_KEYS = ['name', 'heritage', 'skin', 'look', 'body', 'body_hair', 'furry', 'archetype_family', 'temperament', 'personality', 'rags', 'restraints', 'keepsake', 'job_piece', 'colors']
def actor(r, people, gender, tone, thrall):
    t = f"{_ART.get(people, people)}-{gender}"
    if thrall and THRALL.get(t):
        row = r.choice(THRALL[t]); keys = THRALL_KEYS
    else:
        rows = MERC[t]; fit = [x for x in rows if x.get('clothing_family') in TONE[tone]] or rows
        row = r.choice(fit); keys = MERC_KEYS
    a = {k: row[k] for k in keys if row.get(k) not in (None, '', 'none')}
    if 'colors' in a: a['colors'] = ', '.join(c[0] for c in a['colors']) if isinstance(a['colors'], list) else a['colors']
    a['row'] = f"{'thrall' if keys is THRALL_KEYS else 'merc'}:{t}/{row.get('key')}"
    return a
def thrall_roles(cast):
    out = set()
    for part in re.split(r'\s*·\s*', cast):
        m = re.match(r'\s*(\{[AB]\})\s*:\s*(.*)', part)
        if m and re.search(r'thrall|captive', m.group(2), re.I) and not re.search(r'master', m.group(2), re.I): out.add(m.group(1))
    return out
def kind(cast):
    c = cast.lower()
    if '{b}' in c: return 'pair'
    if c.startswith('{a}') : return 'one'
    return 'group'
SLOTS = {  # each take: (label, genders of A, B, and the others)
  'pair':  [('men only: A man, B man', 'm', 'm', 'm'), ('women only: A woman, B woman', 'f', 'f', 'f'), ('A a man, B a woman', 'm', 'f', 'x'), ('A a woman, B a man', 'f', 'm', 'x')],
  'one':   [('A a man, the others men', 'm', None, 'm'), ('A a woman, the others women', 'f', None, 'f'), ('A a man, the others women', 'm', None, 'f'), ('A a woman, the others men', 'f', None, 'm')],
  'group': [('men only', None, None, 'm'), ('women only', None, None, 'f'), ('men and women', None, None, 'x'), ('men and women', None, None, 'x')],
}
def figure(r, role, g, hot):
    if g == 'x': g = r.choice('mf')
    gw = G[g]
    people = r.choices(PEOPLES, weights=[1]*8 + [0.5 if gw == 'woman' else 1])[0]
    w = BW[f'{people}-{gw}']; body = r.choices(list(w), weights=list(w.values()))[0]
    return {'role': role, 'gender': gw, 'people': people, 'body': body, 'archetype': r.choice(ARCH[gw])}
ev = [json.loads(l) for p in sorted(glob.glob('list/p*.jsonl')) for l in open(p, encoding='utf-8') if l.strip()]
out = []
for e in ev:
    r = random.Random(int(hashlib.md5(e['id'].encode()).hexdigest()[:12], 16))
    k, hot = kind(e.get('cast', '')), e['picture'] == 'hot'
    beats = BEATS[:]; r.shuffle(beats); frames = r.sample(FRAMES, 4); lights = r.sample(LIGHTS, 4)
    takes = []
    for i, (label, a, b, o) in enumerate(SLOTS[k]):
        figs = []
        if a: figs.append(figure(r, '{A}', a, hot))
        if b: figs.append(figure(r, '{B}', b, hot))
        n_other = 1 if k != 'group' else 2
        mix = r.sample('mf', 2) if o == 'x' and n_other == 2 else None  # "men and women": one of each, never two of one
        for j in range(n_other): figs.append(figure(r, 'other' if k != 'group' else f'figure {j+1}', mix[j] if mix else o, hot))
        takes.append({'take': i + 1, 'genders': label, 'beat': beats[i], 'framing': frames[i], 'light': lights[i], 'figures': figs})
    # point 1512 (the designer: "for the ones with two casts, the detailed one looks best. but dont make the instructions TOO detailed."):
    # only the cast ({A}, {B}) gets an actor; every other figure is loose, a people and a gender, a few words in the scene
    ra = random.Random(int(hashlib.md5((e['id'] + 'actor').encode()).hexdigest()[:12], 16)); th = thrall_roles(e.get('cast', ''))
    for t in takes:
        for f in t['figures']:
            if f['role'] in ('{A}', '{B}'):
                f['actor'] = actor(ra, f['people'], f['gender'], e['picture'], f['role'] in th)
                f['body'] = f['actor'].get('body', f['body']).capitalize(); f['archetype'] = f['actor'].get('archetype_family', f['archetype'])
            else:
                for k in ('body', 'archetype'): f.pop(k, None)
    out.append({'concept': {x: e[x] for x in ('id', 'family', 'star', 'side', 'title', 'triggers', 'cast', 'effects', 'moment', 'picture')}, 'deal': takes})
os.makedirs('chunks', exist_ok=True)
N = 18; size = -(-len(out) // N)
for c in range(N):
    with open(f'chunks/c{c+1:02d}.jsonl', 'w', encoding='utf-8') as f:
        for x in out[c*size:(c+1)*size]: f.write(json.dumps(x, ensure_ascii=False) + '\n')
print(len(out), 'concepts in', N, 'chunks of', size)
print(json.dumps(out[0]['deal'][2], ensure_ascii=False))
