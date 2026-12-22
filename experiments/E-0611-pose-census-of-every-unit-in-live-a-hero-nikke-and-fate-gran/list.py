"""E-0611 step 1: every unit and every piece of its art, from each game's own list. python3 list.py -> raw/list.json {id, game, unit, art, url | sprite, base}
Live A Hero: the wiki's roster page, then each unit page's art gallery (fg_* sprites). NIKKE: the wiki's "Playable characters" and "Full Body" categories. FGO: Atlas Academy's servant export (JP, the full roster), all four stages and costumes."""
import json, re, urllib.request, urllib.parse, os, sys, collections
from concurrent.futures import ThreadPoolExecutor as P
def get(u, tries=4):
    u = urllib.parse.quote(u, safe=':/?&=%@')
    for i in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
        except Exception as e:
            if i == tries - 1: return None
L = 'https://liveahero-wiki.github.io'; N = 'https://nikke-goddess-of-victory-international.fandom.com/api.php?format=json&action=query&'; A = 'https://api.atlasacademy.io'
out = []; miss = []
only = sys.argv[1:]  # list.py [lah] [nikke] [fgo]: renew only these, keep the rest
# Live A Hero
if not only or 'lah' in only:
    h = get(L + '/charas/').decode(); pages = sorted(set(re.findall(r'/charas/([^/#"]+)/', h))); seen = set()
    for p, b in zip(pages, P(8).map(lambda p: get(f'{L}/charas/{p}/'), pages)):
        if b is None: miss.append(('lah page', p)); continue
        t = b.decode(); n = 0
        for tab, body in re.findall(r'<div id="([hs]\d+)" role="tabpanel"(.*?)(?=<div id="[hs]\d+" role="tabpanel"|$)', t, re.S):
            nm = re.search(r'<div class="name">([^<]*)', body); nm = nm.group(1).strip() if nm else p
            for g in re.findall(r'data-sprites="([^"]+)"', body):
                for s in g.split(','):
                    if s in seen: continue
                    seen.add(s); n += 1; out.append(dict(id='lah-' + s, game='Live A Hero', page=p, unit=tab, name=nm, art=s, sprite=s))
        if not n:  # an unreleased unit has no tab: its page is one gallery; only its dialogue art if it has nothing else
            g = [s for v in re.findall(r'data-sprites="([^"]+)"', t) for s in v.split(',')]; g = [s for s in g if 'ADV' not in s] or g
            for s in g:
                if s not in seen: seen.add(s); n += 1; out.append(dict(id='lah-' + s, game='Live A Hero', page=p, unit='unreleased-' + p, name=p, art=s, sprite=s, unreleased=True))
        if not n: miss.append(('lah no art', p))
# NIKKE
if not only or 'nikke' in only:
    def cat(c):
        r = []; k = ''
        while 1:
            d = json.loads(get(N + f'list=categorymembers&cmlimit=500&cmtitle=Category:{c}{k}')); r += [x['title'] for x in d['query']['categorymembers']]
            if 'continue' not in d: return r
            k = '&cmcontinue=' + d['continue']['cmcontinue']
    play = cat('Playable characters'); full = [x[5:] for x in cat('Full Body')]; fb = [x for x in full if re.search(r' FB( \d)?\.\w+$', x)]
    clean = lambda s: re.sub(r'[:"?()]', '', s).lower(); names = sorted(play, key=len, reverse=True); got = collections.Counter(); files = []
    for f in fb:
        b = re.sub(r' FB( \d)?\.\w+$', '', f); base = re.sub(r' \([^)]*\)$', '', b)
        for n in names:
            if clean(n) in (clean(b), clean(base)) and re.sub(r'\W+', '_', f) not in {re.sub(r'\W+', '_', x[2]) for x in files}: files.append((n, b, f)); got[n] += 1; break
    for n in play:
        if not any(clean(b) == clean(n) for m, b, f in files if m == n): miss.append(('nikke no base FB', n, got[n]))
    url = {}
    for i in range(0, len(files), 40):
        d = json.loads(get(N + 'prop=imageinfo&iiprop=url|size&titles=' + '|'.join('File:' + urllib.parse.quote(f, safe='') for _, _, f in files[i:i + 40])))
        for x in d['query']['pages'].values():
            if 'imageinfo' in x: url[x['title'][5:]] = x['imageinfo'][0]['url']
    for n, b, f in files:
        if f not in url: miss.append(('nikke no url', f)); continue
        out.append(dict(id='nikke-' + re.sub(r'\W+', '_', f.rsplit('.', 1)[0]), game='NIKKE', unit=n, name=n, art=f, url=url[f], base=clean(b) == clean(n) and ' FB.' in f))
# FGO
if not only or 'fgo' in only:
    sv = json.loads(get(A + '/export/JP/basic_servant.json')); en = {x['id']: x['name'] for x in json.loads(get(A + '/export/JP/basic_servant_lang_en.json') or b'[]')}
    def one(s): b = get(f'{A}/nice/JP/servant/{s["id"]}?lang=en'); return s, json.loads(b) if b else None
    for s, d in P(8).map(one, sv):
        g = d and (d.get('extraAssets') or {}).get('charaGraph') or {}
        if not g: miss.append(('fgo no art', s['id'], s['name'])); continue
        for kind in ('ascension', 'costume'):
            for k, u in (g.get(kind) or {}).items(): out.append(dict(id=f'fgo-{s["id"]}-{kind[0]}{k}', game='FGO', unit=str(s['id']), no=s['collectionNo'], type=s['type'], name=d['name'], gender=d.get('gender'), rarity=d['rarity'], art=f'{kind} {k}', url=u))
old = json.load(open('raw/list.json')) if only else []; have = {x['game'] for x in out}; out += [x for x in old if x['game'] not in have]
json.dump(out, open('raw/list.json', 'w'), indent=0, ensure_ascii=False); json.dump(miss, open('raw/list-missing.json', 'w'), indent=0, ensure_ascii=False)
for g in ('Live A Hero', 'NIKKE', 'FGO'): r = [x for x in out if x['game'] == g]; print(g, 'units', len({x['unit'] for x in r}), 'pictures', len(r))
print('missing', len(miss), miss[:40]); print('ids unique', len(out) == len({x['id'] for x in out}))
