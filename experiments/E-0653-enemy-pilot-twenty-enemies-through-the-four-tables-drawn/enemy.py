"""E-0653: twenty enemies through the four agreed tables (D-1103 point 2268), then drawn.
  python3 -B enemy.py concept | splash | sprite | art      one Opus call each -> table/STEP.json (concept at medium, the rest low)
  python3 -B enemy.py check                                word counts, words to look at, repeats
  python3 -B enemy.py splashes | sheets                    the picture prompts -> prompts/, and the job list
  python3 -B enemy.py draw splash|sheet N                  on the Codex subscription, N at once -> W/out/"""
import collections, glob, json, os, queue, random, re, sys, threading
HERE = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{HERE}/../E-0{n}-*')[0]; sys.path.insert(0, X(646)); import table as T
P, S, Q = T.P, T.S, T.Q; W = '/mnt/work/airaider-splash/pages/enemy1'; J = lambda f: json.load(open(f)); read = lambda f: open(f'{HERE}/{f}').read(); n = lambda s: len(s.split()); dot = Q.dot
TAB = lambda k: J(f'{HERE}/table/{k}.json'); os.makedirs(HERE + '/table', exist_ok=True); os.makedirs(HERE + '/prompts', exist_ok=True)
ARCH = {}; src = open(X(652) + '/archetypes.py').read(); exec(src[src.index('ARCH = '):src.index('SHORT = ')], ARCH); ARCH = ARCH['ARCH']; MIX = J(X(652) + '/mix.json'); DATA = J(HERE + '/../../docs/design/enemy-concepts-data.json')['types']; FAE = J(X(654) + '/fae.json'); DATA.append(FAE['data']); MIX['types'].append(FAE['mix']); slug = lambda s: re.sub(r'[^a-z]+', '-', s.lower()).strip('-')
C = ['faction', 'archetype', 'rank', 'who', 'member', 'sex', 'body', 'look', 'expression', 'clothes', 'weapon', 'colours']; SP = ['pose', 'movement', 'place']; I = ['idle', 'hurt', 'debuffed', 'cry', 'blow', 'defeated']; A = ['who', 'idle', 'hurt', 'torn', 'debuffed', 'cry', 'windup', 'attack', 'defeated', 'grip']; LINES = ['idle', 'hurt', 'debuffed', 'cry', 'windup', 'attack', 'defeated']
GRIP = T.GRIP | {'body': 'the same part of the body strikes'}; YOUNG = re.compile(r'\b(child|children|kids?|bab(y|ies)|boys?|girls?|teen\w*|young\w*|petite|doll-like)\b', re.I); BAD = re.compile(r'crotch|bulge|genital|nipple|naked|nude|\bbleed', re.I)
def factions():
    D = {t['name']: t for t in DATA}; Z = [x for f in sorted(glob.glob(X(652) + '/ideas/spark-*.json')) for x in J(f)]; r = random.Random(653); o = ''
    for t in MIX['types']:
        d = D[t['name']]; z = [x['idea'] for x in Z if d['id'] in x['types']]
        o += f"\n\n## {t['name']}" + (f" (all {d['faction']})" if d['faction'] else '') + f"\nFeel: {t['feel']}\nWear: {t['wear']}\nMembers: " + '; '.join(f"{m[0]} ({'bosses only' if m[1] == 'bossonly' else 'few' if m[1] == 'minor' else 'some' if m[1] == 'some' else 'most'}): {m[2]}" for m in d['members']) + '\nColours: ' + ', '.join(p[0] for p in d['palette']) + '\nSeen in other games: ' + ' / '.join(r.sample(z, min(3, len(z))))
    return o
def ask(system, rows, ids, keys, name, ok, effort='low', plan=''):
    msg = '\n'.join(rows) + f'\n\n{plan}Reply with one JSON object per enemy, in this order, each on ONE line: {{"id", ' + ', '.join(f'"{k}"' for k in keys) + '}.'
    def go():
        r = P.lastjson(P.ask(system, msg, effort=effort, writes=False)[0], len(ids) if ids else 20); assert not ids or [x['id'] for x in r] == ids, 'ids'
        bad = [(x['id'], b) for x in r if (b := [k for k in keys if k not in x] + ok(x))]; assert not bad, bad[:4]; return [{'id': x['id'], **{k: x[k] for k in keys}} for x in r]
    r = P.tries(go, name); json.dump(r, open(f'{HERE}/table/{name}.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print('\n' + x['id'], *[f'\n  {k}: {x[k]}' for k in keys])
def concept():
    names = {t['name'] for t in DATA}; roles = {a for v in ARCH.values() for a, _ in v}
    pl = '''This is a first pilot of twenty enemies, to judge the way of working before the whole table is written. Choose the twenty places yourself (a faction, a fighting role, a rank): twenty different factions, all four classes, all three ranks, with a Berserker, an Artillerist, a Summoner and a Monk among them, and people and monsters mixed as these factions are. Pick a role where it makes sense for the faction.
First write a plan, one line an enemy: faction, role, rank, and the enemy in a dozen words. Read the twenty lines against each other; where two are the same kind of foe, change one. Then fill them in. "id" is faction-role-rank in lower case with dashes; "rank" is normal, elite or boss.
'''
    ok = lambda x: ([] if x['faction'] in names else ['faction?']) + ([] if x['archetype'] in roles else ['role?']) + ([] if x['rank'] in ('normal', 'elite', 'boss') else ['rank?']) + ([] if x['sex'] == 'monster' or x['body'] in S_BODY() else ['body?']) + [f'{k} long' for k, m in (('who', 20), ('look', 32), ('clothes', 28), ('weapon', 14), ('expression', 7)) if n(x[k]) > m] + ([] if len(x['colours']) == 3 else ['colours']) + ([] if not YOUNG.search(json.dumps(x)) else ['young'])
    ask(read('concept.md') + '\nTHE FIGHTING ROLES:\n' + '\n'.join(f'{c}: ' + '; '.join(f'{a} ({d.removeprefix("New. ")})' for a, d in v) for c, v in ARCH.items()) + '\n\nTHE FACTIONS. What was seen in other games is there to wake up your own ideas, never to be taken.' + factions(), [], None, C, 'concept', ok, 'medium', pl)
_M = {}
def M(sex='man'):
    if sex not in _M: _M[sex] = S.load('w' + sex, X(620) + '/write.py', ['orc-man' if sex == 'man' else 'elf-woman', 'merc']).M
    return _M[sex]
def S_BODY(): return M('woman').BODY
def row(x, *more): return json.dumps({k: v for k, v in x.items() if v} | dict(more), ensure_ascii=False)
def splash():
    K = TAB('concept'); chart = '\n'.join('- ' + r['name'] + ': ' + r['pose'] for r in J(X('213') + '/research/pose-chart.json')['splash'])
    ask(read('splash.md').replace('{CHART}', chart), [row(x) for x in K], [x['id'] for x in K], SP, 'splash', lambda x: (['pose length'] if not 9 <= n(x['pose']) <= 26 else []) + (['place length'] if n(x['place']) > 18 else []) + (['words'] if BAD.search(x['pose']) or YOUNG.search(x['pose']) else []))
def fam(x): a = x['archetype']; return 'Shots and throws' if a in ('Sniper', 'Shooter', 'Thrower', 'Alchemist', 'Artillerist') else 'Magic' if a in ('Hexer', 'Area Damage Wizard', 'Single Target Wizard', 'Summoner', 'Support Mage', 'Witch / Shaman') else 'Claws, fists and odd things' if x['sex'] == 'monster' or a in ('Monk', 'Animal Master') else 'Blades, axes and hammers'
def sprite():
    K = TAB('concept'); L = {x['id']: x for x in TAB('splash')}; r = random.Random(65); D = [y for v in J(X(652) + '/ideas.json').values() for y in v]; o = '\n\nIDLE:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(J(T.POOL + 'idle.json'), 10))
    for k, f in (('hurt', 'surprised'), ('cry', 'angry')): o += f'\n\n{k.upper()}:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(J(T.POOL + f + '.json'), 10))
    for k in ('debuffed', 'defeated'): o += f'\n\n{k.upper()}:\n' + '\n'.join('- ' + x[k] for x in r.sample(D, 12))
    B = J(T.POOL + 'blows.json'); o += '\n\nBLOW:\n' + '\n'.join(f"- {x['windup']} / {x['attack']}" for f in sorted({fam(x) for x in K}) for x in r.sample(B[f], 5))
    ask(HEAD + read('sprite.md') + o, [row(x, ('splash', L[x['id']]['pose'])) for x in K], [x['id'] for x in K], I, 'sprite', lambda x: [k for k in I if not 2 <= n(x[k]) <= 11 or BAD.search(x[k])])
HEAD = 'You pose finished enemies of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each enemy is fixed: the row says who it is and how it looks, "splash" how it stands in its big picture.\n\n'
def art():
    K = TAB('concept'); L = {x['id']: x for x in TAB('splash')}; Y = {x['id']: {k: x[k] for k in I} for x in TAB('sprite')}
    ask(HEAD + read('art.md'), [row(x, ('splash', L[x['id']]['pose']), ('ideas', Y[x['id']])) for x in K], [x['id'] for x in K], A, 'art', lambda x: [k for k in LINES if not 6 <= n(x[k]) <= 19] + [k for k in A if BAD.search(str(x[k])) or YOUNG.search(str(x[k]))] + ([] if x['grip'] in GRIP else ['grip']))
def check():
    for k, F in (('concept', ['who', 'look', 'clothes', 'weapon']), ('splash', ['pose', 'place']), ('sprite', I), ('art', LINES + ['who', 'torn'])):
        if os.path.exists(f'{HERE}/table/{k}.json'): t = TAB(k); print(k, {f: (min(v), round(sum(v) / len(v), 1), max(v)) for f in F for v in [[n(x[f]) for x in t]]}); print('  look at', [(x['id'], m.group(0)) for x in t for f in F for m in [re.search(r'\b(feet|foot|fingers?|eyebrows?|brows?|camera|smil\w+|grin\w*|dogs?|hounds?|rid(es|ing))\b', x[f], re.I)] if m])
    K = TAB('concept'); print([collections.Counter(x[k] for x in K) for k in ('rank', 'archetype', 'sex', 'body')])
RACE = {t['name']: t['faction'] for t in DATA}
def race(x): p = x.get('people', ''); return RACE[x['faction']] or ({f'{k.capitalize()} human': k + 'er' for k in ('western', 'eastern', 'northern', 'southern')}.get(p) or (p if p in ('elf', 'orc', 'wolfkin', 'catfolk', 'dragonkin') else None))   # E-0654's table says each one's people
UNDEAD = [(r'ghost|shade|wraith|banshee', 'a dead spirit with a see-through, faintly glowing body whose edges trail off into mist'), (r'zombie|bloat|ghoul|bog body', 'a walking corpse, seen at once as an undead monster and never as a sick person')]
MADE = [(r'^pixie$', 'a creature of the fairy world and seen at once as one, never a human with wings on: strange and beautiful, with skin of no human colour'), (r'living armour', 'an empty suit of armour that walks, with nobody inside'), (r'automaton|mannequin', 'a built machine and seen at once as one: hard plates with open seams, ball joints at the neck, shoulders, elbows and knees, clockwork turning in the gaps'), (r'golem', 'a hulking built body, the same raw material all through, nothing human but the outline'), (r'living statue|gargoyle', 'solid carved stone or metal all through, hair and drapery too, with cracks, chips and blank eyes, the carved drapery thick and opaque'), (r'dryad|alraune', 'a plant grown into the outline of a person: wood, bark, leaf and petal all through, nothing human left'), (r'deep one', 'an inhuman thing of the deep sea: scales, gills, fins and tentacles, nothing human but the outline'), (r'ancestor spirit', 'a see-through figure of shining light whose edges stream away'), (r'\bspirit$', 'a spirit of nature given a shape, nothing human but the outline'), (r'^slime$', 'a figure of clear, dripping slime all through: the light shines through it, bubbles and swallowed things float inside, hair and feet run and drip')]   # the made ones are no people in paint either
STRANGE = r'golem|living statue|gargoyle|dryad|alraune|deep one|spirit|automaton|mannequin|living armour|^slime'
def strange(x): return x['sex'] != 'monster' and bool(re.search(STRANGE, x.get('people', '')))   # no beauty line for the face or the build: it drew people in costumes
def corpse(x): return x['sex'] != 'monster' and bool(re.search(UNDEAD[1][0], x.get('people', '')))
FRAME = {'slender': 'a thin, wasted frame', 'lean': 'a thin, wasted frame', 'athletic': 'a wiry frame', 'hunk': 'a big, broad-shouldered frame', 'bara': 'a towering, massive frame', 'bear': 'a huge, heavy frame', 'musclegut': 'a huge, heavy frame', 'mature': 'a tall frame', 'curvy': 'a wide-hipped frame', 'voluptuous': 'a wide-hipped frame', 'thick': 'a heavy, broad frame'}   # a corpse gets no beauty line
TINY = {'pixie': "no taller than a human's knee, so the everyday things around {0} are huge beside {1}", 'redcap': "only waist-high to a human, so the everyday things around {0} are big beside {1}"}   # the Fae's small folk: told by their size against the place, and never 'a tall build' (the pilot's pixie was drawn full-sized)
def tiny(x): t = TINY.get(x.get('people', '')); return f" {'He' if x['sex'] == 'man' else 'She'} is {t.format(*(('him',) * 2 if x['sex'] == 'man' else ('her',) * 2))}." if t else ''
def foe(x): return 'A monster' if x['sex'] == 'monster' else 'A frightening undead foe' if any(re.search(g, x.get('people', '')) for g, _ in UNDEAD) else 'An otherworldly foe' if strange(x) else 'An attractive foe'
def person(x):
    """the race words of the merc prompts, for the nine factions of one people; the others are told by their look"""
    r, m = race(x), M(); r = {k + 'er': k.capitalize() + ' human' for k in ('western', 'eastern', 'northern', 'southern')}.get(r, 'catkin' if r == 'catfolk' else r); a = lambda w: ('an ' if w[0] in 'aeiou' else 'a ') + w
    k = x.get('people', '')
    if x['sex'] != 'monster' and not r and k:   # a kind of being: always named, the dead with a line on how they look (point: "it looks like a person not a ghost")
        w = next((v for g, v in UNDEAD + MADE if re.search(g, k)), None); k = re.sub(r'(ern) (ghost|zombie|wraith)', r'\1 human \2', k); return f"{a(k)}{', a' if ' of the ' in k else ''} {x['sex']}{', ' + w if w else ''}; "
    return '' if x['sex'] == 'monster' or not r else f"{a(r)} man, {m.KINW[r]}: " if x['sex'] == 'man' and r in m.KINW else f"{a(r)} {x['sex']}, {m.LOOKS[r]}; " if r in m.LOOKS else f"{a(r)} {x['sex']}; "
def croc(p, k): return p if 'true crocodile head' not in k.get('look', '') else p.replace('a fully scaled anthro dragon', 'a fully scaled anthro crocodile, a crocodile man', 1).replace('a fully scaled anthro dragon', 'a fully scaled anthro crocodile').replace('a thick dragon tail', 'a heavy ridged crocodile tail')   # a crocodile is introduced as one, never as a dragon (D-1103 point 2367)
cap = lambda s: s[0].upper() + s[1:]; low = lambda s: s[0].lower() + s[1:]
def style(x):
    s = M().STYLE() + (' Grim and dreadful: deep black shadows, dull colours, one sick light.' if x.get('faction') == 'Eldritch' else ' The spell shows plainly: the dazed face, the magic light on the body.' if x.get('member') == 'spellbound thralls' else ''); a = 'Expressive anime eyes, bold simple shapes in the hair and fur.'; assert a in s; return s.replace(a, 'Bold simple shapes, a strong readable monster silhouette.') if corpse(x) or strange(x) or x['sex'] == 'monster' else s
def splashes():
    L = {x['id']: x for x in TAB('splash')}; D = {}; d = lambda s: dot(s)
    for x in TAB('concept'):
        l = L[x['id']]; mo = x['sex'] == 'monster'; he = {'man': 'He', 'woman': 'She', 'monster': 'It'}[x['sex']]; who = x['who'].strip().rstrip('.'); who = who[0].lower() + who[1:]; pose = l['pose'].strip(); r = race(x)
        body = '' if mo or not x['body'] else '; ' + (FRAME[x['body']] if corpse(x) else FRAME[x['body']].replace('thin, wasted', 'slim')) if corpse(x) or strange(x) else '; ' + (M(x['sex']).BODY[x['body']].replace('tall, ', '') if tiny(x) else M(x['sex']).BODY[x['body']]); look = x['look'].strip().rstrip('.')
        p = f"A square 1024 × 1024 PNG: an anime game splash{', kemono' if x['sex'] == 'man' and r in M().KINW else ''} of an enemy, a full painted scene to every edge, with the whole figure from {'end to end' if mo else 'head to feet'}. The danger is plain at a glance; the enemy is alone in the picture. {foe(x)}: {who}. {'' if mo else cap(person(x) or 'a ' + x['sex'] + ', ')}{cap(look) if mo else low(look)}{body}."
        p += M().P.SCALES if x['sex'] == 'man' and r == 'dragonkin' else ''
        p += '' if mo else f" {he} was a grown adult." if corpse(x) else f" {he} is full-grown." if strange(x) else f" {he} is a grown adult with a mature adult face and adult proportions." + tiny(x)
        p += (f" {he} wears {low(x['clothes'].strip().rstrip('.'))}." if x['clothes'] else '') + f" Weapon: {x['weapon'].strip().rstrip('.')}. Expression: {x['expression'].strip().rstrip('.')}. {'Dynamic action shot: ' if l['movement'] else ''}{d(pose)} {d(l['place'])}\n{style(x)}\nBackground: a fully opaque image. The painted scene fills the whole square right up to every edge and corner, with no margin, border or frame.\n"
        p = croc(p, x)
        open(f"{HERE}/prompts/splash-{x['id']}.txt", 'w').write(p); D['splash-' + x['id']] = []; print(x['id'], n(p))
    json.dump(D, open(W + '/splash.json', 'w'), indent=1)
ROWS = [[315, 315, 316, 316], [330, 560, 378]]; G = 6
def template():
    from PIL import Image, ImageDraw
    import numpy as np
    t = Image.open(S.TEMPLATE).convert('RGB').crop((4, 60, 246, 316)); key = lambda im: ~((np.array(im).astype(int)[..., 0] > 170) & (np.array(im).astype(int)[..., 1] < 110) & (np.array(im).astype(int)[..., 2] > 170)); ys, xs = np.where(key(t)); m = t.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); m = m.resize((round(m.width * 360 / m.height), 360), Image.LANCZOS); low = m.resize((300, 170), Image.LANCZOS)
    o = Image.new('RGB', (1280, 1008), '#ff00ff'); d = ImageDraw.Draw(o)
    for r, R in enumerate(ROWS):
        x = 0
        for c, w in enumerate(R):
            f = low if (r, c) == (1, 2) else m; o.paste(f, (x + 30 if (r, c) == (1, 1) else x + (w - f.width) // 2, 507 * r + 470 - f.height), Image.fromarray((key(f) * 255).astype('uint8'))); x += w
            if c < len(R) - 1: d.rectangle((x, 507 * r, x + G - 1, 507 * r + 500), fill='#00ffff'); x += G
    d.rectangle((0, 501, 1279, 506), fill='#00ffff'); o.save(W + '/in/template.png'); return m.size
# in the small pictures: no see-through paint on magenta, so a ghost is told by its colours and its tail of mist (the game makes it see-through)
SMALL = [(r'automaton|mannequin', ' Plainly a clockwork robot at a glance: big round brass ball joints at the shoulders, elbows, hips and knees, thick black seams between the hard plates, bare brass gears where the waist should be, a plate mask for a face with glowing lamp eyes; no skin anywhere.'), (r'ghost|shade|wraith|banshee', " Plainly a ghost at a glance: the whole body, hair and clothes painted in the pale glowing blue-greens of a spirit, lit from within, blank shining eyes; below the hips there are no legs or feet, the body narrows into one curling tail of mist, drawn solid with an outline, and it always floats."), (r'zombie|bloat|ghoul|bog body', ' Plainly an undead monster at a glance and never a sick person: green dead flesh, a skull-like face with bared teeth and burning eyes, bare bones showing, a hunched body, clawed hands.')]
def small(k): return next((v for g, v in SMALL + [(g, f' Plainly at a glance {v}; no human skin anywhere.') for g, v in MADE] if k['sex'] != 'monster' and re.search(g, k.get('people', ''))), '')
def text(x, k, words=False):
    """words: no splash; the concept row says what the enemy looks like (normal and elite foes have no splash in play)"""
    mo = k['sex'] == 'monster'; r = race(k); g = GRIP[x['grip']]; st = S.STYLE['proportions'].replace('expressive mature faces', 'gruesome corpse faces') if corpse(k) else S.STYLE['proportions'].replace('expressive mature faces', 'strange faces of their own material') if strange(k) else S.STYLE['proportions'] if not mo else 'Super-deformed anime miniatures. Keep the anatomy of the creature in the splash.'
    skin = {'wolfkin': 'fur', 'catkin': 'fur', 'catfolk': 'fur', 'dragonkin': 'scales'}.get(r) if k['sex'] == 'man' else None; under = f' His whole body is covered in {skin}: where the clothes are torn, the same {skin} as on his arms {"shows" if skin == "fur" else "show"}.' if skin else ''
    torn = f" {'Broken' if mo else 'Torn'}, plain to see: {x['torn'].strip().rstrip('.')}.{under}" if x['torn'].strip() else ''
    he = {'man': 'He', 'woman': 'She', 'monster': 'It'}[k['sex']]; c = lambda f: k[f].strip().rstrip('.'); full = (c('look') if mo else 'an attractive adult ' + re.sub(r'^an? ', '', person(k) or k['sex'] + ', ') + low(c('look')) + ('; ' + M(k['sex']).BODY[k['body']] if k['body'] else '')) + (f". {he} wears {low(c('clothes'))}" if k['clothes'] else '') + f". Weapon: {c('weapon')}. Usual expression: {c('expression')}"
    return croc(f'''Draw a 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): seven full-body pictures of one enemy in a side-view battle. {'The attached picture' if words else 'Input 1'} is the layout: keep its thin cyan lines and cells exactly, and put the enemy, at the same scale in every picture, in place of the placeholder figures.{'' if words else ' Input 2 is the splash of the enemy: take the face, build, colours, clothes and gear from it and leave its scenery out.'}
{st} {S.STYLE['rendering']}
The enemy: {full if words else ('' if mo or 'adult' in x['who'].lower() else 'adult ') + x['who'].strip().rstrip('.')}.{small(k)}
Top row, pictures 1 to 4, one in each cell.
1. Idle, ready to fight. {dot(x['idle'])}
2. Struck by a blow. {dot(x['hurt'])}{torn}
3. Weakened. {dot(x['debuffed'])}
4. Battle cry. {dot(x['cry'])}
Bottom row, pictures 5 to 7, one in each cell.
5. The wind-up. {dot(x['windup'])}
6. The attack, the same blow landing, reaching to the right through its wide cell. {dot(x['attack'])}{f" In the wind-up and in the attack alike: {g}." if g else ''}
7. Defeated, low on the ground. {dot(x['defeated'])}
In every picture the face, the size, the colours and the gear stay the same{'; only the struck picture has the clothes torn' if x['torn'].strip() and not mo else ''}. The enemy is turned to the right in three-quarter view.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure, and everything with it, is drawn whole and small enough to stand inside its own cell with free magenta on all sides.
Effects: none, no lines, marks, letters or sparkles; the game adds them later.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any figure.
''', k)
def sheets():
    print(template()); K = {x['id']: x for x in TAB('concept')}; D = {}
    for x in TAB('art'):
        i = x['id']; open(f'{HERE}/prompts/sheet-{i}.txt', 'w').write(text(x, K[i])); D['sheet-' + i] = [W + '/in/template.png', f'{W}/out/splash-{i}.png']; print(i, n(text(x, K[i])))
        if K[i]['rank'] != 'boss': p = text(x, K[i], True); open(f'{HERE}/prompts/words-{i}.txt', 'w').write(p); D['words-' + i] = [W + '/in/template.png']
    json.dump(D, open(W + '/sheet.json', 'w'), indent=1)
def draw(kind, k, *only):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)   # never the paid API
    Q.W, Q.HERE = W, HERE; q = queue.Queue(); [q.put(x) for x in J(f'{W}/{kind}.json').items() if all(map(os.path.exists, x[1])) and (not only or x[0] in only)]; one = Q.one
    if kind == 'splash': src = open(X(640) + '/poses.py').read(); i = src.index('def one('); b = src[i:src.index('def draw(')].replace("else '1280x1008 (80:63)'", "else '1024x1024'"); assert "else '1024x1024'\n" in b; exec(b, Q.__dict__); one = Q.one
    def go():
        while True:
            try: x = q.get_nowait()
            except queue.Empty: return
            one(*x)
    t = [threading.Thread(target=go) for _ in range(k)]; [y.start() for y in t]; [y.join() for y in t]; print('END', flush=True)
if __name__ == '__main__':
    a = sys.argv[1]; draw(sys.argv[2], int(sys.argv[3]), *sys.argv[4:]) if a == 'draw' else {'concept': concept, 'splash': splash, 'sprite': sprite, 'art': art, 'check': check, 'splashes': splashes, 'sheets': sheets, 'template': lambda: print(template())}[a]()
