"""The book's chapters -> raw/page/p-<chapter>.js, all real art and texts. python3 mock/packs.py [chapter ...]  (nice; about two minutes for all)
What the sample player has found is dealt here with a fixed seed. Sources: enemies E-0654, places and curios E-0676, relics E-0660, events E-0553, rooms E-0691, icons E-0670, people airaider-splash-v6."""
import base64, collections, glob, io, json, os, random, re, sys; from concurrent.futures import ThreadPoolExecutor; from PIL import Image; import numpy as np
import webp_open   # a finished picture may be WebP only
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; AR = '/mnt/work/airaider/'; V = '/home/irvan/airaider/1/v5/src/engine/data/'
def uri(im, w, h=None, q=68, top=None):   # cover-crop to w x h, or fit into w x w when h is None
    im = im.convert('RGBA') if 'A' in im.mode else im.convert('RGB')
    if h:
        s = max(w / im.width, h / im.height); im = im.resize((max(w, round(im.width * s)), max(h, round(im.height * s))), Image.LANCZOS); x = (im.width - w) // 2; y = (im.height - h) // 2 if top is None else round((im.height - h) * top); im = im.crop((x, y, x + w, y + h))
    else:
        if im.mode == 'RGBA' and im.getbbox(): im = im.crop(im.getchannel('A').getbbox() or im.getbbox())
        im.thumbnail((w, w), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=3); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def par(f, L):
    with ThreadPoolExecutor(3) as ex: return list(ex.map(f, L))
W = json.load(open(X('0670') + 'where.json')); ico = lambda n, s=132: uri(Image.open(f'{X("0670")}raw/cut/{W[n]}.webp').convert('RGBA'), s, q=76)
MAP = json.load(open('../../docs/design/world-map.json'))['places']; cap = lambda s: s[0].upper() + s[1:]
E6 = X('0676'); FIRST = json.load(open(E6 + 'first.json')); Q = {o['location']: q for q, o in FIRST.items()}; LOCS = {d['location']: d for f in glob.glob(E6 + 'final/*.json') if 'height' not in f for d in [json.load(open(f))]}
def room(q, n, w, h, qu=64): return uri(Image.open(f'{E6}raw/pics/{q}-r{n}.png'), w, h, qu)
rnd = lambda s: random.Random(s)

def map_():   # each place's own picture, its first outdoor room
    def one(p):
        R = LOCS[p['name']]['rooms']; n = next((i for i, r in enumerate(R) if r['cover'] == 'outdoors'), 0) + 1; return room(Q[p['name']], n, 312, 176, 48)
    return par(one, MAP)
KNOWN_P = rnd(3).sample(range(360), 118); OPEN_P = KNOWN_P[:72]   # known places, those with their rooms in the mock
def places():
    r = rnd(4); o = {}
    def one(i):
        p = MAP[i]; R = LOCS[p['name']]['rooms']; k = sorted(rnd(i).sample(range(12), rnd(i * 7).choice([3, 5, 6, 6, 6, 8, 11, 12]))); return i, [[r['name'], r['concept'], room(Q[p['name']], n + 1, 312, 176, 46) if n in k else None] for n, r in enumerate(R)]
    return dict(par(one, OPEN_P))
HOLD = {'gold': ('Gold', 'Company numbers / Gold'), 'recruit': ('A recruit', 'Prizes and items / Recruit'), 'captive': ('A captive', 'Prizes and items / Captive'), 'material': ('A relic', 'Upgrades of their own / Relic'), 'loot box': ('A chest', 'Prizes and items / Lootbox'), 'goods': ('Goods', 'Prizes and items / Goods as a prize'), 'valuable item': ('An item', 'Prizes and items / Healing Potion'), 'heals the squad': ('Healing', ''), 'next fight easier': ('An easier fight', ''), 'danger: next fight harder': ('A harder fight', ''), 'danger: everyone is hurt': ('Everyone hurt', ''), 'danger: one injury': ('An injury', ''), 'danger: the quest ends': ('A dead end', '')}
def curios():
    P = []
    for i in OPEN_P:
        p = MAP[i]; q = Q[p['name']]; F = {}
        for f in glob.glob(f'{E6}raw/cuts/{q}-[cw]*a.[pw]*'):
            m = re.match(r'.*-([cw])(\d+)(?:-(\d+))?-(\d)a\.(?:png|webp)$', f); F[int(m[2] if m[4] == '1' else m[3])] = f
        C = LOCS[p['name']]['curios']; P += [(i, C[n - 1], F[n]) for n in rnd(i + 9).sample(sorted(F), min(len(F), rnd(i).choice([1, 2, 2, 3])))]
    rnd(5).shuffle(P)
    def one(t):
        i, c, f = t; return dict(n=c['name'], d=c['concept'], h=HOLD[c['holds'][0]][0], g=c['holds'][0], sk=[[s[0], s[1]] for s in c['skills']], p=i, a=uri(Image.open(f), 250, q=52), b=uri(Image.open(re.sub(r'a\.(png|webp)$', r'b.\1', f)), 250, q=52))
    return par(one, P[:180])
def enemies():
    D = json.load(open(X('0654') + 'drawn.json')); T = collections.OrderedDict(); r = rnd(6)
    for i, d in D.items(): T.setdefault(d['concept']['faction'], {})[i] = d['concept']
    out = []; met = {'Bandits': 41, 'Greenskins': 34, 'Beasts': 30, 'Skeletons': 26, 'Slimes': 24, 'Orc Horde': 21, 'Vampires': 19, 'Cultists': 18, 'Ghosts': 17, 'Fae': 16, 'Insects': 14, 'Zombies': 14, 'Soldiers': 13, 'Constructs': 12, 'Demons': 11, 'Plants': 9, 'Mermen': 9, 'Dragons': 8, 'Catfolk Bazaar': 7, 'Golems': 6, 'Inquisitors': 5, 'Spirits': 4, 'Slavers': 3}
    for F, C in sorted(T.items(), key=lambda t: t[0]):
        st = sorted({c['archetype'] for c in C.values()}); n = met.get(F, 0); ids = sorted(C, key=lambda i: (r.random() * {'normal': 1, 'elite': 1.6, 'boss': 2.1}[C[i]['rank']])); K = set(ids[:n])
        def one(i):
            c = C[i]; im = Image.open(f'{AR}airaider-enemies-v6/splash/{i}.png'); return i, dict(w=c['who'], p=uri(im, 320, 320, 56), t=uri(im, 84, 84, 60, .1))
        cells = []; got = dict(par(one, sorted(K)))
        for s in st:
            col = sorted([i for i in C if C[i]['archetype'] == s], key=lambda i: ({'normal': 0, 'elite': 1, 'boss': 2}[C[i]['rank']], i)); cells.append([got.get(i) for i in col])
        out.append(dict(n=F, st=st, c=cells, k=len(K), of=len(C), f=next((got[i]['p'] for i in ids if i in K), None)))
    return out
def relics():
    R = json.load(open(X('0660') + 'table.json')); EF = dict(R['effects']); P = [x for x in R['rows']]; rnd(8).shuffle(P); P = sorted(P[:220], key=lambda x: (x[1] + rnd(x[4]).random() * 3)); rnd(2).shuffle(P)
    return par(lambda x: dict(n=x[4], s=x[1], e=EF[x[0]], k=x[7], d=x[5], p=uri(Image.open(f'{AR}assets/v6/relics/{x[0]}-{x[1]}-{x[2]}.webp'), 260, q=60)), P)
NM = 'Rurik Sefa Corvin Nahir Fenn Liss Brannoc Yara Torv Mirela Oskar Hana Kade Ilse Dorn Amara Varn Suri Halk Petra Jory Noor Madoc Vesna Orrin Tamsin Lorcan Aiko Garrow Zahra Brec Elin Hask Rosalind Tariq Maeve Bodil Kenji Saskia Ruark'.split()
def events():
    J = [json.loads(l) for f in ('one', 'four') for l in open(X('0553') + f'table/final/{f}.jsonl')]; r = rnd(10); r.shuffle(J); out = []
    G = {'The company': ('The whole company', 'Anybody, any week', 'The fort grows', 'People come and go', 'Work at a building', 'A need or a comfort in use', 'The year and the stores', 'Side quests done', 'A building opens', 'The Embassy opens'), 'Our people': ('One unit', "One unit's own nature", 'Between two units', 'Two units', 'One of the nine peoples', 'The thralls', 'A captive or thrall escapes'), 'Quests and raids': ('Quests and raids', 'On the quest', 'Raiders are coming', 'The raid hit us', 'A faction may start raiding us'), 'The factions': ('Two factions start a conflict or an alliance', 'A faction does something for us for the first time', 'A conflict or an alliance ends', 'Our name and the factions', 'The factions', 'Something is brewing between two factions', 'A faction comes to collect')}
    C = {c: g for g, L in G.items() for c in L}; cnt = collections.Counter()
    for e in J:
        g = C.get(e['cat']); 
        if not g or cnt[g] >= {'The company': 60, 'Our people': 60, 'Quests and raids': 40, 'The factions': 40}[g]: continue
        v = r.randrange(len(e['cards'])); f = f"{AR}airaider-events/pics/{e['id']}-{e['cards'][v].get('v', v + 1)}.webp"
        if not os.path.exists(f): continue
        N = r.sample(NM, 12); m = {}
        t = [re.sub(r'\{(\w+)\}', lambda x: m.setdefault(x[1], N[len(m)]), re.sub(r'\{([^}]* [^}]*)\}', r'\1', e['cards'][v][k])) for k in ('title', 'text')]; cnt[g] += 1; out.append((g, t, f))
    T = collections.Counter(C.get(e['cat']) for e in J for _ in e['cards']); print(T); r.shuffle(out)
    return dict(l=par(lambda o: dict(g=o[0], n=o[1][0], d=o[1][1], p=uri(Image.open(o[2]), 364, 242, 54)), out), of=6624)
B4 = json.loads(re.match(r'window\.B=(\{.*?\});?\s*(?:window|$)', open(glob.glob(AR + '4/experiments/E-0687-*/mock/play/data.js')[0]).read(), re.S)[1])
def goods():
    L = json.load(open(V + 'ledger.json')); nm = {b['b']: b for b in B4.values()}; use = collections.defaultdict(list)
    for b in B4.values():
        for t in b['goods'] + b['uses']:
            for g in t:
                if b['b'] not in use[g]: use[g].append(b['b'])
    G = [g for g in L['goods'] if f"Goods / {cap(g['name'])}" in W and g['name'] not in ('winterwear', 'wands', 'fine wands')]; miss = set(rnd(12).sample([g['name'] for g in G if g['tier'] > 2], 24)); print(len(G), 'goods')
    return dict(l=[dict(n=cap(g['name']), t=g['tier'], p=None if g['name'] in miss else ico(f"Goods / {cap(g['name'])}"), m=[s['building'] for s in g['sources']][:2], u=use[g['name']][:4]) for g in G], b={b: nm[b]['tiers'][0] for b in nm})
def sky(im):   # open backs are magenta in the pictures (the fort's own view shows there in the game): a plain evening sky here
    im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS); a = np.asarray(im).astype(float); m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] - 60) / 90, 0, 1)[..., None]; y = np.linspace(0, 1, im.height)[:, None, None]; s = np.array([112, 150, 190]) * (1 - y) + np.array([226, 200, 160]) * y
    d = a.copy(); d[..., 0] = np.minimum(a[..., 0], a[..., 1] + 40); d[..., 2] = np.minimum(a[..., 2], a[..., 1] + 40); return Image.fromarray(np.where(m > 0, d * (1 - m) + s * m, a).astype('uint8'))
USED = {b['b'] for b in B4.values() if any(b['uses'] + b['goods'])} | {s['building'] for g in json.load(open(V + 'ledger.json'))['goods'] for s in g['sources']}   # a good's page leads to them
def buildings():
    T = {m[0]: list(m[1:]) for m in re.findall(r'^\| ([A-Z][^|]*?) \| \*\*([^|*]+)\*\* \| ([^|]+?) \| ([^|]+?) \| \*\*([^|*]+)\*\* \| ([^|]+?) \| ([^|]+?) \|', open('../../docs/design/place-art.md').read(), re.M)}; S = {b['b']: b for b in B4.values()}; out = []
    order = ['Prestige', 'Morale', 'Gatherers', 'Workshops', 'Captives', 'Quest and other']; L = [b for c in order for b in json.load(open(V + 'ledger.json'))['buildings'] if b['category'] == c]
    slug = lambda n: re.sub(r'[^a-z]+', '-', n.lower()).strip('-')
    def one(b):
        n = b['name']; r = rnd(n + '1'); k = r.choice([0, 1, 2, 2, 3, 3, 3, 4, 4]) if n not in ('Gate', 'Library', 'Dormitory', 'War Room', 'Work Yard') else 4; k = max(k, 1) if n in USED else k; pics = []
        for t in range(1, k + 1):
            f = f"{X('0691')}raw/pics/solo-{slug(n)}-t{t}.png"; f = f if os.path.exists(f) else None; pics.append(uri(sky(Image.open(f).convert('RGB')), 356, 200, 62) if f else None)
        i = f"{glob.glob(AR + '4/experiments/E-0687-*/mock/play/i/')[0]}b-{slug(n)}.webp"
        return dict(b=n, n=T.get(n) or [n] * 6, w=(S.get(n) or {}).get('what', 'Where everyone comes and goes.'), k=k, r=pics, i=uri(Image.open(i), 150, q=78) if os.path.exists(i) else ico(f"Buildings / {n if n != chr(66) + 'roker' + chr(39) + 's Hall' else 'Captive Classroom'}", 150))
    return par(one, L)
def people():
    r = rnd(14); L = [f for g in sorted(os.listdir(AR + 'airaider-splash-v6/pics')) if os.path.isdir(AR + 'airaider-splash-v6/pics/' + g) for f in r.sample(sorted({p.rsplit('.', 1)[0] + '.png' for p in glob.glob(f'{AR}airaider-splash-v6/pics/{g}/*.[pw]*')}), 7)]; r.shuffle(L); P = json.load(open(V + 'names/generators.json')); H = json.load(open(V + 'names/human.json')); used = set()
    RN = dict(northerner='Northern human', westerner='Western human', easterner='Eastern human', southerner='Southern human', wolfkin='Wolfkin', catkin='Catkin', elf='Elf', dragonkin='Dragonkin', orc='Orc')
    MEN = 'Rurik Corvin Fenn Brannoc Torv Oskar Kade Dorn Varn Halk Jory Madoc Orrin Lorcan Garrow Brec Hask Tariq Kenji Ruark Aldo Bastian Cedric Dag Edric Farouk Gregor Hiro Ivo Jarek Kellan Leif Marek Niall Osric Pavel Quill Rolf Silas Theo Ulf Viktor Wulf Yorick Zane Anselm Boris Caspian Damir Emrys Florian Goran Hakon Idris Jonas Kaito Lucan Milo Nolan Otto Percy Ronan Soren'.split(); WOM = 'Sefa Nahir Liss Yara Mirela Hana Ilse Amara Suri Petra Noor Vesna Tamsin Aiko Zahra Elin Rosalind Maeve Bodil Saskia Astrid Brigid Celia Delphine Edda Freya Greta Helga Isolde Jasmin Katya Lena Mina Nadia Odile Paloma Quinn Runa Sigrid Thora Una Valda Wren Xenia Ysolde Zelda Anya Beatrix Carmen Dalia Esme Fiora Gudrun Hilda Inga Juno Kaya Leila Maren Nori Olga Petal Ragna'.split(); r.shuffle(MEN); r.shuffle(WOM); mm, ww = iter(MEN * 2), iter(WOM * 2)
    J = []
    for f in L: g, s = f.split('/')[-2:]; ra, sx = g.rsplit('-', 1); J.append((f, next(mm if sx == 'man' else ww), RN[ra], sx, re.sub(r'^thrall-|-\d+\.png$', '', s).replace('-', ' '), 'Thrall' if s.startswith('thrall') else 'Merc', r.randint(1, 4), r.randint(4, 21)))
    def one(j):
        im = Image.open(j[0]).convert('RGB'); im = im.crop((0, 0, 926, im.height)); a = np.asarray(im).astype(int); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 90; bad = np.nonzero(m[:, 700:].mean(0) > .25)[0]; im = im.crop((0, 0, 700 + int(bad[0]) - 4 if len(bad) else 926, im.height)); return dict(n=j[1], r=j[2], x=j[3], s=cap(j[4]), k=j[5], g=j[6], lv=j[7], p=uri(im, 300, 400, 58), t=uri(im.crop((140, 40, 800, 700)), 108, 108, 62))
    return par(one, J)
def traits():
    g = lambda p, L=None: [k.split(' / ')[1] for k in W if k.startswith(p + ' / ') and (L is None or k.split(' / ')[1] in L)]; PB = 'Peoples, bodies, marks'
    S = [('Peoples', PB, g(PB, 'Wolfkin Elf Northerner Westerner Easterner Southerner Catkin Dragonkin Orc Man Woman'.split())), ('Bodies', PB, g(PB, ['Strong', 'Weak', 'Tough', 'Frail', 'Nimble', 'Clumsy', 'Clever', 'Dim', 'Handsome', 'Ugly', 'Scarred', 'Sharp-eyed'])), ('Characters', 'Personality and mood', g('Personality and mood')), ('Backgrounds', 'Backgrounds', g('Backgrounds')), ('Fighting styles', 'Fighting styles', g('Fighting styles'))]
    miss = set(rnd(16).sample([(p, n) for _, p, L in S for n in L if p != PB], 31)); o = [dict(n=t, l=[dict(n=n, p=None if (p, n) in miss else ico(f'{p} / {n}', 120)) for n in L]) for t, p, L in S]; o[1]['l'] += [dict(n='?', p=None)] * 12; print(sum(len(x['l']) for x in o), 'traits'); return o
def items():
    I = [('Healing Potion', 'Heals an injury.', 9), ('Raise the best skill', 'Raises a unit’s best skill by a star.', 8), ('Raise a random skill', 'Raises one skill, picked by chance, by a star.', 8), ('Raise a star', 'Raises a unit by a star.', 8), ('Risky star raise', 'Raises a star, or takes one.', 8), ('Skill training', 'Teaches a skill faster.', 9), ('Random skill training', 'Teaches one skill, picked by chance.', 9), ('Add a craft skill', 'Gives a new craft skill.', 7), ('Add a fighting skill', 'Gives a new fighting skill.', 7), ('Risky new skill', 'A new skill in the place of an old one.', 7), ('New race to find', 'Changes who waits behind a cover.', 7), ('Blueprint', 'Makes a cover worth more.', 8), ('Goods as a prize', 'A crate of goods.', 7), ('Trade attributes', 'Swaps two attributes.', 1), ('New attack', 'Gives another attack.', 1), ('Remove a skill', 'Takes a skill away.', 1)]; r = rnd(17)
    print(sum(x[2] for x in I), 'items'); return [dict(n=n, d=d, s=[(11 - c + j) / 2 if c > 1 else 3 for j in range(c)], k=[r.random() < .85 - j * .1 for j in range(c)], p=ico('Prizes and items / ' + n)) for n, d, c in I]
def ui():   # small icons the pages need
    SK = 'Mining Strength Leadership Lore Roguery Dexterity Survival Artistry Negotiation Intimidation Smithing Doctor Alchemy Melee Ranged Magic Spirit Nature Athletics Cooking Crafting Tailoring'.split() + ['Animal Handling']
    H = dict(gold='Company numbers / Gold', recruit='Prizes and items / Recruit', captive='Prizes and items / Captive', goods='Prizes and items / Goods as a prize', box='Prizes and items / Lootbox', item='Prizes and items / Healing Potion', heal='Quest and route / Heals', easier='Quest and route / Opens the way', harder='Quest and route / Quest level', all='Quest and route / Wounds', injury='Quest and route / Injury chance', end='Quest and route / Fails the quest', elite='Quest and route / Elite', boss='Quest and route / Boss', merc='What a unit is or does / Merc', thrall='What a unit is or does / Thrall')
    return dict({'sk-' + k: ico('Skills and attributes / ' + k, 88) for k in SK}, **{k: ico(v, 96) for k, v in H.items()}, **{'dt-' + k.split(' / ')[1]: ico(k, 88) for k in W if k.startswith('Damage types / ')})
def kinds():   # an enemy type in a sentence, what it resists and where it is weak
    return {m[0]: m[1:] for m in re.findall(r'^\| ([A-Z][^|]*?) \| ([^|]+?) \| (\w+) \| (\w+) \|', open('../../docs/design/enemy-types.md').read(), re.M)}
ALL = dict(ui=ui, kinds=kinds, map=map_, places=places, curios=curios, enemies=enemies, relics=relics, events=events, goods=goods, buildings=buildings, people=people, traits=traits, items=items)
if __name__ == '__main__':
    os.makedirs('raw/page', exist_ok=True)
    for k in sys.argv[1:] or ALL: s = f'(window.PK=window.PK||{{}}).{k}=' + json.dumps(ALL[k](), ensure_ascii=False); open(f'raw/page/p-{k}.js', 'w').write(s); print(k, len(s) >> 10, 'KB', flush=True)
