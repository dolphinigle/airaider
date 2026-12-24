"""E-0652 step 1: every enemy of each game's own list and its picture. python3 enemies_list.py [game..] -> raw/list.json [{id, game, name, url, rank}]"""
import collections, json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor as P
UA = {'User-Agent': 'roster-study/1.0 (non-commercial research script)'}
def get(u, d=None):
    if d: u += '?' + urllib.parse.urlencode(d)
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
        except Exception as e: err = e
    raise err
def cat(api, c):
    """every page of a category with its lead picture"""
    r, k = {}, {}
    while 1:
        d = json.loads(get(api, dict(action='query', generator='categorymembers', gcmtitle='Category:' + c, gcmlimit=50, gcmtype='page', prop='pageimages', piprop='original|name', pilimit=50, format='json', **k)))
        for x in d.get('query', {}).get('pages', {}).values(): r.setdefault(x['title'], {}).update({q: x[q] for q in ('original', 'pageimage') if q in x})
        if 'continue' not in d: return r
        k = {q: v for q, v in d['continue'].items()}
MW = {  # game: (api, category, categories whose members are bosses)
 'Darkest Dungeon': ('https://darkestdungeon.wiki.gg/api.php', 'Enemies', ['Bosses']),
 'Darkest Dungeon II': ('https://darkestdungeon.wiki.gg/api.php', 'Enemies (Darkest Dungeon II)', ['Bosses (Darkest Dungeon II)']),
 'SMT V': ('https://megamitensei.fandom.com/api.php', 'Shin Megami Tensei V: Vengeance Demons', ['Shin Megami Tensei V: Vengeance Bosses']),
 'Dragon Quest XI': ('https://dragonquest.fandom.com/api.php', 'Dragon Quest XI monsters', ['Dragon Quest XI bosses']),
 'Hades': ('https://hades.fandom.com/api.php', 'Enemies', ['Bosses', 'Mini-bosses']),
 'Slay the Spire': ('https://slaythespire.wiki.gg/api.php', 'Monsters', ['Bosses']),
 'Arknights': ('https://arknights.wiki.gg/api.php', 'Enemies', ['Boss enemies'])}
if __name__ == '__main__':
    os.makedirs('raw', exist_ok=True); f = 'raw/list.json'; old = json.load(open(f)) if os.path.exists(f) else []; G = sys.argv[1:] or list(MW); out = [x for x in old if x['game'] not in G]
    def one(g):
        a, c, b = MW[g]; r = cat(a, c); B = set()
        for x in b: B |= set(cat(a, x))
        return g, r, B
    for g, r, B in P(4).map(one, G):
        n = [t for t in r if 'original' in r[t]]; print(g, len(r), 'pages', len(n), 'with a picture', len(B & set(r)), 'bosses; none:', [t for t in r if 'original' not in r[t]][:6])
        out += [dict(id=re.sub(r'\W+', '-', g + '-' + t).strip('-').lower(), game=g, name=t, url=r[t]['original']['source'], w=r[t]['original'].get('width'), h=r[t]['original'].get('height'), file=r[t].get('pageimage'), rank='boss' if t in B else 'normal') for t in n]
    json.dump(out, open(f, 'w'), indent=0, ensure_ascii=False)
