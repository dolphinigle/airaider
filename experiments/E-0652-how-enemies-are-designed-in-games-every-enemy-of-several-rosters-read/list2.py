"""E-0652 step 1b: the three rosters whose pages have no lead picture: Slay the Spire (the file named like the enemy), Arknights (the enemies' battle sprites; every boss and 300 random others, most of the 1,738 are recoloured ranks) and Live A Hero's mobs (first sprite of each). Adds to raw/list.json"""
import difflib, json, random, re
import enemies_list as L
f = 'raw/list.json'; out = [x for x in json.load(open(f)) if x['game'] not in ('Slay the Spire', 'Arknights', 'Live A Hero')]; ident = lambda g, t: re.sub(r'\W+', '-', g + '-' + t).strip('-').lower()
def q(api, **d):
    k = {}
    while 1:
        r = json.loads(L.get(api, dict(action='query', format='json', **d, **k))); yield r.get('query', {})
        if 'continue' not in r: return
        k = r['continue']
def members(api, c, ns): return [x['title'] for r in q(api, list='categorymembers', cmtitle='Category:' + c, cmlimit=500, cmnamespace=ns) for x in r.get('categorymembers', [])]
def urls(api, F):
    o = {}
    for i in range(0, len(F), 50):
        for r in q(api, titles='|'.join(F[i:i + 50]), prop='imageinfo', iiprop='url|size'):
            for x in r.get('pages', {}).values():
                if 'imageinfo' in x: o[x['title']] = x['imageinfo'][0]
    return o
def add(g, t, i, rank, file): out.append(dict(id=ident(g, t), game=g, name=t, url=i['url'], w=i['width'], h=i['height'], file=file, rank=rank))
# Slay the Spire
S = 'https://slaythespire.wiki.gg/api.php'; T = [t for t in [x['title'] for r in q(S, list='categorymembers', cmtitle='Category:Enemies', cmlimit=500) for x in r['categorymembers']] if not t.startswith('Category')]; B = {x['title'] for r in q(S, list='categorymembers', cmtitle='Category:Bosses', cmlimit=500) for x in r['categorymembers']}; EL = {x['title'] for r in q(S, list='categorymembers', cmtitle='Category:Elites', cmlimit=500) for x in r['categorymembers']} | {x['title'] for n in (1, 2) for r in q(S, list='categorymembers', cmtitle=f'Category:Elites (StS{n})', cmlimit=500) for x in r['categorymembers']}
B |= {x['title'] for n in (1, 2) for r in q(S, list='categorymembers', cmtitle=f'Category:Bosses (StS{n})', cmlimit=500) for x in r['categorymembers']}
im = {}
for i in range(0, len(T), 20):
    for r in q(S, titles='|'.join(T[i:i + 20]), prop='images', imlimit=500):
        for x in r.get('pages', {}).values(): im.setdefault(x['title'], []).extend(y['title'] for y in x.get('images', []))
c = lambda s: re.sub(r'[^a-z0-9]', '', re.sub(r'^File:|\.\w+$|^Slay the Spire 2:|StS2|sprite|\(.*?\)', '', s, flags=re.I).lower()); pick = {}
for t in T:
    F = [x for x in im.get(t, []) if not re.search(r'icon|intent|power|card', x, re.I)]; best = max(F, key=lambda x: difflib.SequenceMatcher(None, c(x), c(t)).ratio(), default=None)
    if best and difflib.SequenceMatcher(None, c(best), c(t)).ratio() > .6: pick[t] = best
U = urls(S, sorted(set(pick.values()))); n = 0
for t, x in pick.items():
    if x in U: add('Slay the Spire', t, U[x], 'boss' if t in B else 'elite' if t in EL else 'normal', x); n += 1
print('Slay the Spire', len(T), 'pages', n, 'pictures; none:', [t for t in T if t not in pick][:12])
# Arknights
K = 'https://arknights.wiki.gg/api.php'; B = set(members(K, 'Boss enemies', 0)); E = set(members(K, 'Elite enemies', 0)); F = members(K, 'Enemy sprites', 6); name = lambda x: re.sub(r'^File:|( sprite)?\.\w+$', '', x); boss = [x for x in F if name(x) in B]; rest = [x for x in F if name(x) not in B]; P = boss + random.Random(652).sample(rest, 300); U = urls(K, P)
for x in P:
    if x in U: add('Arknights', name(x), U[x], 'boss' if name(x) in B else 'elite' if name(x) in E else 'normal', x)
print('Arknights', len(F), 'sprites', len(boss), 'bosses', F[:3])
# Live A Hero
h = L.get('https://liveahero-wiki.github.io/mobs/').decode(); M = sorted({g.split(',')[0] for g in re.findall(r'data-sprites="([^"]+)"', h)})
for s in M: out.append(dict(id='lah-' + s, game='Live A Hero', name=s, sprite=s, rank='normal'))
print('Live A Hero', len(M)); json.dump(out, open(f, 'w'), indent=0, ensure_ascii=False); print(len(out))
