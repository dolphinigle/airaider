"""Everything at full size for the browsing mock: small pictures on sheets (raw/page/s/*.webp) and the texts (raw/page/f-<chapter>.js).
nice python3 mock/full.py [events enemies relics curios places people]   (sources as in packs.py; three processes, a sheet that exists is kept)"""
import sys, os; sys.argv, A = [sys.argv[0]], sys.argv[1:]
from packs import *; from multiprocessing import Pool
import webp_open   # a finished picture may be WebP only
os.makedirs('raw/page/s', exist_ok=True)
def day(im):   # an outdoor place's sky is cut out (the game puts its own behind it): a plain pale one here
    if im.mode != 'RGBA': return im
    g = Image.fromarray(np.linspace((150, 186, 206), (240, 228, 200), im.height).astype('uint8')[:, None, :]).resize(im.size); g.paste(im, (0, 0), im); return g
def sheet(j):   # name, cols, rows, w, h, alpha, quality, [path or None ...]
    n, c, r, w, h, al, q, L = j; o = f'raw/page/s/{n}.webp'
    if os.path.exists(o): return
    S = Image.new('RGBA' if al else 'RGB', (c * w, r * h), (0, 0, 0, 0) if al else (90, 78, 60))
    for i, f in enumerate(L):
        if not f: continue
        im = Image.open(f).convert('RGBA') if al else day(Image.open(f)).convert('RGB')
        if al: im = im.crop(im.getchannel('A').getbbox() or (0, 0, *im.size)); im.thumbnail((w - 4, h - 4), Image.LANCZOS, reducing_gap=2)
        else:
            if n.startswith('pe'): a = np.asarray(im.reduce(2)).astype(int)[:, :463]; m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 90; b = np.nonzero(m[:, 350:].mean(0) > .25)[0]; im = im.crop((0, 0, 2 * (350 + int(b[0])) - 6 if len(b) else 926, im.height))
            s = max(w / im.width, h / im.height); W2, H2 = max(w, round(im.width * s)), max(h, round(im.height * s)); im = im.resize((W2, H2), Image.LANCZOS, reducing_gap=2); x = (W2 - w) // 2; im = im.crop((x, 0 if n.startswith('pe') else (H2 - h) // 2, x + w, (0 if n.startswith('pe') else (H2 - h) // 2) + h))
        S.paste(im, (i % c * w + ((w - im.width) // 2 if al else 0), i // c * h + (h - im.height if al else 0)))
    S.save(o, quality=q, method=3)
def paths(k, L): json.dump(L, open(f'raw/page/paths-{k}.json', 'w'))   # where each entry's own picture is, for the large copies (big.py)
def run(J):
    with Pool(3) as p:
        for _ in p.imap_unordered(sheet, J): pass
def put(k, d): open(f'raw/page/f-{k}.js', 'w').write(f'(window.FK=window.FK||{{}}).{k}=' + json.dumps(d, ensure_ascii=False, separators=(',', ':'))); print(k, os.path.getsize(f'raw/page/f-{k}.js') >> 10, 'KB', flush=True)
def cut(L, n): return [L[i:i + n] for i in range(0, len(L), n)]
MEN = 'Rurik Corvin Fenn Brannoc Torv Oskar Kade Dorn Varn Halk Jory Madoc Orrin Lorcan Garrow Brec Hask Tariq Kenji Ruark Aldo Bastian Cedric Dag Edric Farouk Gregor Hiro Ivo Jarek Kellan Leif Marek Niall Osric Pavel Quill Rolf Silas Theo Ulf Viktor Wulf Yorick Zane Anselm Boris Caspian Damir Emrys Florian Goran Hakon Idris Jonas Kaito Lucan Milo Nolan Otto Percy Ronan Soren'.split(); WOM = 'Sefa Nahir Liss Yara Mirela Hana Ilse Amara Suri Petra Noor Vesna Tamsin Aiko Zahra Elin Rosalind Maeve Bodil Saskia Astrid Brigid Celia Delphine Edda Freya Greta Helga Isolde Jasmin Katya Lena Mina Nadia Odile Paloma Quinn Runa Sigrid Thora Una Valda Wren Xenia Ysolde Zelda Anya Beatrix Carmen Dalia Esme Fiora Gudrun Hilda Inga Juno Kaya Leila Maren Nori Olga Petal Ragna'.split()
PK9 = {'catfolk': 'Catkin', 'catkin': 'Catkin'}; LK = {p['name'].lower(): (i, p['kingdom']) for i, p in enumerate(MAP)}; KN = json.load(open('../../docs/design/world-map.json')).get('kingdoms', {})
SEC = ['Characters', 'Backgrounds', 'Bodies', 'Peoples', 'Friends and rivals', 'Thralls', 'Buildings and work', 'Goods', 'Places', 'Enemies and raids', 'Factions', 'Seasons and land', 'On a quest', 'The company', 'Once in a lifetime']
def home(e):   # (section, topic): one home for each event, its most telling subject
    w = {t['t']: str(t.get('is')) for t in e.get('when') or []}; c, r = e['cat'], e.get('row', '')
    if c.startswith('Rare and huge'): return 14, 'Good fortune' if e.get('side') == 'good' else 'Disaster' if e.get('side') == 'bad' else 'Wonders'
    if 'quest_at' in w: return 8, 'at:' + w['quest_at']
    if 'quest_against' in w or 'raid_coming' in w or 'raid_lost' in w or c in ('Raiders are coming', 'The raid hit us', 'A faction may start raiding us') or 'beat each enemy' in r or 'raiders' in r: return 9, cap(w.get('quest_against') or w.get('raid_coming') or w.get('raid_lost') or 'Raids')
    if 'action' in c or 'Embassy' in c or {'relation', 'brewing', 'favour', 'region', 'envoy', 'debt'} & set(w): return 10, cap(w.get('relation') or ('Conflicts and alliances' if 'conflict' in c or 'brewing' in c else 'Gifts and help' if 'first time' in c or 'gift' in r else 'Our name with them'))
    if 'bond' in w or c == 'Between two units' : return 4, cap(w.get('bond', 'Other ties'))
    if 'job' in w: return 6, cap(w['job'])
    if 'use' in w or 'switch' in w or 'make something' in r or 'stores' in r or 'stores' in c or 'Goods' in r: return 7, 'In use' if 'use' in w else 'Better goods' if 'switch' in w else 'Made for the first time' if 'make something' in r else 'Stores and finds'
    if 'disposition' in w: return 5, cap(w['disposition'])
    if c == 'The thralls': return 5, 'All of them'
    if 'personality' in w: return 0, cap(w['personality'])
    if 'past' in w: return 1, cap(w['past'])
    if 'body' in w: return 2, cap(w['body'])
    if 'people' in w: return 3, PK9.get(w['people'], cap(w['people']))
    if 'building' in w or c in ('The fort grows', 'A building opens'): return 6, cap(w.get('building', 'The fort'))
    if 'land' in w or 'season' in w or 'weather' in w: return 11, cap(w.get('land') or w.get('season') or 'Weather')
    if 'quest' in c.lower(): return 12, {'On the road': 'On the road', 'How it went': 'How it went'}.get(r, 'Side quests' if 'Side' in c else 'Coming home')
    if c == 'Two units': return 4, 'A merc and a thrall' if 'thrall' in r and 'merc' in r else 'Two thralls' if 'thralls' in r else 'Two mercs'
    if 'come and go' in c or 'escape' in c: return 13, 'Coming and going'
    if c == "One unit's own nature" or c == 'One unit': return 13, 'Nicknames' if 'nickname' in r else 'A life with us'
    return 13, 'Finds' if 'item' in r.lower() or 'lootbox' in r else 'Quiet moments' if 'mood' in r else 'All of us' if c == 'The whole company' else 'Any week'
def events():
    J = [json.loads(l) for f in ('one', 'four') for l in open(X('0553') + f'table/final/{f}.jsonl')]; PI = collections.defaultdict(list); E = []
    for f in sorted(os.listdir(AR + 'airaider-events/pics')): PI[f.rsplit('-', 1)[0]].append(f)
    for e in J:
        if not PI[e['id']]: continue
        s, t = home(e)
        if t.startswith('at:'): i, k = LK.get(t[3:], (None, None)); t = KN.get(k, {}).get('name', k) if i is not None else 'Elsewhere'
        f = PI[e['id']][0]; v = f.rsplit('-', 1)[1][:-5]; T = []
        for n, c in enumerate(e['cards'][:6]):
            r = rnd(e['id'] + str(n)); m, w = r.sample(MEN, 5), r.sample(WOM, 5); N = {}
            for x, g in re.findall(r'\{(\w+)\}\s*(?:is )?an? (?:\w+ )?(woman|man)', c.get('who') or ''): N[x] = (w if g == 'woman' else m).pop()
            sub = lambda q: re.sub(r'\{([^}]*)\}', lambda x: x[1] if ' ' in x[1] else N.setdefault(x[1], (m if len(m) > len(w) else w).pop()), q); T.append([sub(c['title']), sub(c['text']), str(c.get('v', n + 1)) == v])
        T.sort(key=lambda x: not x[2]); tags = [PK9.get(str(q['is']), cap(str(q['is']))) for q in e.get('when') or [] if q['t'] in ('personality', 'past', 'body', 'people', 'job', 'building', 'quest_at', 'quest_against', 'bond', 'disposition', 'season', 'land', 'relation', 'use') and q.get('is')]
        E.append((s, t, e['id'], [x[:2] for x in T], list(dict.fromkeys(tags)), e.get('star') or 1, AR + 'airaider-events/pics/' + f))
    E.sort(key=lambda x: (x[0], x[1], x[2])); put('events', dict(sec=SEC, l=[[s, t, T, g, st] for s, t, _, T, g, st, _ in E])); c = collections.Counter((s, t) for s, t, *_ in E)
    for i, n in enumerate(SEC): z = sorted([(v, k[1]) for k, v in c.items() if k[0] == i], reverse=True); print(' ', n, sum(v for v, _ in z), len(z), 'topics, biggest', z[:3])
    paths('ev', [x[6] for x in E]); run([(f'ev{i}', 8, 6, 240, 160, 0, 44, [x[6] for x in q]) for i, q in enumerate(cut(E, 48))])
def enemies():
    D = json.load(open(X('0654') + 'drawn.json')); K = collections.defaultdict(lambda: collections.defaultdict(list)); kd = kinds(); o = []; J = []
    for i, d in D.items(): c = d['concept']; K[c['faction']][c['archetype']].append(({'normal': 0, 'elite': 1, 'boss': 2}[c['rank']], i, c['who']))
    for n, F in enumerate(sorted(K)):
        st = sorted(K[F]); L = [sorted(K[F][s]) for s in st]; i = kd.get(F, ['', '', '']); o.append(dict(n=F, d=i[0], r=i[1], w=i[2], st=st, l=[[x[2] for x in q] for q in L])); J += [(f'en{n}-{h}', 8, 8, 240, 240, 0, 42, [f'{AR}airaider-enemies-v6/splash/{q[r][1]}.png' for r in range(8) for q in L[h * 8:h * 8 + 8]]) for h in (0, 1)]
    paths('en', [f'{AR}airaider-enemies-v6/splash/{q[1]}.png' for F in sorted(K) for a in sorted(K[F]) for q in sorted(K[F][a])]); put('enemies', o); run(J)
def relics():
    R = json.load(open(X('0660') + 'table.json')); EF = R['effects']; o = []; J = []
    for n, (k, name) in enumerate(EF): L = sorted([r for r in R['rows'] if r[0] == k], key=lambda r: (r[1], r[2])); o.append(dict(n=name, l=[[r[4], r[1], r[7], r[5]] for r in L])); J.append((f're{n}', 8, 4, 150, 150, 1, 62, [f'{AR}assets/v6/relics/{r[0]}-{r[1]}-{r[2]}.webp' for r in L]))
    paths('re', [f for j in J for f in j[7]]); put('relics', o); run(J)
def places():
    o = []; P = []
    for p in MAP: R = LOCS[p['name']]['rooms']; o.append([[r['name'], r['concept']] for r in R]); P.append([f"{E6}raw/pics/{Q[p['name']]}-r{n + 1}.png" for n in range(12)])
    paths('pl', [f"{E6}raw/pics/{Q[p['name']]}-r{next((i for i, r in enumerate(LOCS[p['name']]['rooms']) if r['cover'] == 'outdoors'), 0) + 1}.png" for p in MAP]); put('places', o); run([(f'ro{i}', 12, 4, 208, 117, 0, 46, sum(q, [])) for i, q in enumerate(cut(P, 4))])
def curios():
    o = []; P = []; bad = 0
    for p in MAP:
        q = Q[p['name']]; F = {}
        for f in glob.glob(f'{E6}raw/cuts/{q}-[cw]*a.[pw]*'): m = re.match(r'.*-([cw])(\d+)(?:-(\d+))?-(\d)a\.(?:png|webp)$', f); F[int(m[2] if m[4] == '1' else m[3])] = f
        C = LOCS[p['name']]['curios'][:13]; bad += sum(i + 1 not in F for i in range(len(C))); o.append([[c['name'], c['concept'], HOLD[c['holds'][0]][0], [[s[0], s[1]] for s in c['skills']]] for c in C]); P.append([F.get(i + 1) for i in range(13)])
    print('curios without a picture', bad); put('curios', o); paths('cu', sum(P, [])); run([(f'cu{i}', 13, 4, 150, 150, 1, 56, sum(q, [])) for i, q in enumerate(cut(P, 4))])
STY = {'weapon-and-shield': 'Weapon and shield', 'dual-wield': 'Dual wield', 'single-weapon': 'Single weapon', 'two-handed-heavy': 'Two-handed, heavy', 'two-handed-graceful': 'Two-handed, graceful', 'animal-companion': 'Animal companion', 'spirit-nature': 'Nature'}
RAC = ['wolfkin', 'northerner', 'elf', 'westerner', 'dragonkin', 'easterner', 'orc', 'southerner', 'catkin']; PIX = AR + 'airaider-splash-v6/pics/'
def looks():   # every merc and thrall picture: 36 sections (merc women, merc men, thrall women, thrall men, each of nine peoples), then by skill or fighting style
    o = []; WN = [k.split(' / ')[1] for k in W if k.startswith('Fighting styles / ')]
    for q, (th, sx) in enumerate(((0, 'woman'), (0, 'man'), (1, 'woman'), (1, 'man'))):
        for r, ra in enumerate(RAC):
            g = f'{ra}-{sx}'; R = {x['id']: x['name'] for e in ('0564', '0707') for f in glob.glob(X(e) + f'tables/{g}/rows/*.json') for x in json.load(open(f))}
            for f in {x.rsplit('.', 1)[0] + '.png' for x in os.listdir(PIX + g)}:   # webp_open finds the WebP
                if not f.endswith('.png') or f.startswith('thrall') != bool(th): continue
                k = re.sub(r'^thrall-|-\d+\.png$', '', f); n = STY.get(k) or cap(k.replace('-', ' ')); m = re.match('(melee|ranged|magic|spirit)-unorthodox', k)
                if m: lab, ic = 'Unorthodox ' + m[1], 'Fighting styles / Unorthodox'
                elif k.startswith('melee-nat'): lab = 'Natural weapons' if ra in ('wolfkin', 'catkin', 'dragonkin') else 'Beast form'; ic = 'Fighting styles / ' + lab
                elif k == 'spirit-nature': lab, ic = 'Nature spirit', 'Fighting styles / Nature'
                elif n in WN and k != 'nature': lab, ic = n, 'Fighting styles / ' + n
                else: lab, ic = 'Animal Handling' if k == 'animal-handling' else n, 'Skills and attributes / ' + ('Animal Handling' if k == 'animal-handling' else n)
                o.append((q * 9 + r, lab, ic, R[f[:-4]], f'{PIX}{g}/{f}'))
    return sorted(o)
def people():
    L = looks(); put('people', [x[:2] + (x[3],) for x in L]); print(len(L), 'pictures'); ics = {x[1]: ico(x[2], 72) for x in L}
    BL = {m[1]: m[0] for m in re.findall(r'^\| ([A-Z][^|]*?) \| \*\*([^|*]+)\*\* \| ([^|]+?) \| ([^|]+?) \| \*\*([^|*]+)\*\* \| ([^|]+?) \| ([^|]+?) \|', open('../../docs/design/place-art.md').read(), re.M)}
    OWN = {'Damage': 'Company numbers / Damage', 'HP': 'Company numbers / HP', 'Morale': 'Company numbers / Morale', 'Thrifty': 'Upgrades of their own / Fine supplies', 'All skills': 'What a unit is or does / Studying', 'All attributes': 'Prizes and items / Trade attributes', 'Squad leader': 'What a unit is or does / Front of the line', 'Prodigy fighter': 'What a unit is or does / Best of the squad'}   # the last five have no icon of their own yet: borrowed
    ef = {}
    for k, n in json.load(open(X('0660') + 'table.json'))['effects']:
        a = OWN.get(n) or 'Skills and attributes / ' + n
        if a in W: ef[n] = ico(a, 116); continue
        b = BL[n]; f = f"{glob.glob(AR + '4/experiments/E-0687-*/mock/play/i/')[0]}b-{re.sub(r'[^a-z]+', '-', b.lower()).strip('-')}.webp"; ef[n] = uri(Image.open(f), 116, q=78)
    put('icons', dict(style=ics, effect=ef, race=[ico('Peoples, bodies, marks / ' + cap(r), 72) for r in RAC]))
    paths('pe', [x[4] for x in L]); run([(f'pe{i}', 8, 5, 204, 272, 0, 42, [x[4] for x in q]) for i, q in enumerate(cut(L, 40))])
    S = Image.new('RGB', (9 * 200, 4 * 200)); Z = [rnd(k + 41).choice([x for x in L if x[0] == k]) for k in range(36)]
    for k, x in enumerate(Z): S.paste(Image.open(x[4]).convert('RGB').crop((150, 20, 830, 700)).resize((200, 200), Image.LANCZOS), (k % 9 * 200, k // 9 * 200))
    S.save('raw/page/s/co-people.webp', quality=70)
def covers():   # one small sheet with a picture for each section, so that a contents page opens fast; enemy sheets smaller
    g = lambda n, i, c, w, h: (lambda S: S.crop((i % c * w, i // c * h, i % c * w + w, i // c * h + h)))(Image.open(f'raw/page/s/{n}.webp'))
    s = open('raw/page/f-events.js').read(); E = json.loads(s[s.index('.events=') + 8:])['l']; F = [next(i for i, e in enumerate(E) if e[0] == k) + rnd(k + 3).randrange(12) for k in range(15)]
    for n, c, r, w, h, al, P in (('co-events', 5, 3, 288, 192, 0, [g(f'ev{i // 48}', i % 48, 8, 240, 160) for i in F]), ('co-enemies', 9, 4, 200, 200, 0, [g(f'en{k}-{k % 2}', 48 + k * 5 % 8, 8, 240, 240) for k in range(36)])):
        S = Image.new('RGBA' if al else 'RGB', (c * w, r * h), (0, 0, 0, 0) if al else 0); [S.paste(p.resize((w, h), Image.LANCZOS), (i % c * w, i // c * h)) for i, p in enumerate(P)]; S.save(f'raw/page/s/{n}.webp', quality=66)
    os.makedirs('raw/page/s2', exist_ok=True); [Image.open(f).resize((1408, 1408), Image.LANCZOS).save(f.replace('/s/', '/s2/'), quality=44, method=3) for f in glob.glob('raw/page/s/en*.webp')]
if __name__ == '__main__':
    for k in A: globals()[k]()
