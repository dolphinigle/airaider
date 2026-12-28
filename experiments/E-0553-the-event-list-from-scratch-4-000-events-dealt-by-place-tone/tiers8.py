"""Two events a tier-up, eight variants (D-1103 point 3400): the first keeps the three stories there are and gets its missing mixed one, the second is new. table/tiers8/
Slots: a1..a4 the first event, b1..b4 the second; 1 only men, 2 only women, 3 a man leads and a woman is in it, 4 a woman leads and a man is in it.
python3 tiers8.py stand                 what stands in which slot -> stand.json (retold.json: the drawn region stories told anew for any fort)
RUN=1 python3 tiers8.py write|read|choose NAME B..   candidates (one more than is missing for each cast) -> NAME-raw.jsonl ; fresh readers -> NAME-read.jsonl ; an editor picks and mends -> NAME-pick.jsonl
python3 tiers8.py show NAME B..         all eight of each tier-up, with what the code finds wrong"""
import collections, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import tiers4 as T, tiers4_check as C, tiers4_rest as R, guide, lands as L
from llm import ask, lines
O = 'table/tiers8/'; CARD = R.CARD; NAME = json.load(open('table/tiers/names.json')); ALL = json.load(open('table/tiers/all.json')); P = lambda n, k: f'{O}{n}-{k}.jsonl'; rd = T.rd
SAYS = {'1': 'only men', '2': 'only women', '3': 'a man leads, a woman is in it too', '4': 'a woman leads, a man is in it too'}; put = lambda f, X: open(f, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in X))
def lead(i, r):  # who leads a standing mixed story: the picture's first person, else the first he or she
    b, k = i.split('-'); import glob, art_lean as A
    if not hasattr(lead, 'p'): lead.p = {**C.ROWS, **{x['id']: x for f in glob.glob('table/art/tu?.jsonl') + ['table/art/tiers-demo.jsonl'] for x in A.load(f)}}
    x = lead.p.get(f'{b}t{k}-{r["v"]}') or lead.p.get(r.get('card')); m = re.search(r'\b(he|his|him|himself|she|her|herself)\b', r['text'], re.I); t = m and ('3' if m[1].lower()[0] == 'h' and m[1].lower() not in ('her', 'herself') else '4')
    return t or ('3' if x and x['people'][0][2] == 'man' else '4' if x else '3')
def stand():
    N = json.load(open(O + 'retold.json')) if os.path.exists(O + 'retold.json') else {}; out = {}
    for i, S in ALL.items():
        D = {}
        for r in S:
            if 'land' in r: continue
            D['a' + (str(r['v']) if r['v'] < 3 else lead(i, r))] = dict(title=r['title'], text=r['text'], was=r['v'])
        if i in N: D['b' + N[i]['slot']] = {k: N[i][k] for k in ('title', 'text')} | dict(was=4)
        out[i] = D
    json.dump(out, open(O + 'stand.json', 'w'), ensure_ascii=False, indent=1); print(len(out), collections.Counter(s for D in out.values() for s in D))
STAND = lambda: json.load(open(O + 'stand.json')); ids = lambda B: [i for i in CARD if i[:5] in B]
def missing(D): return collections.Counter(s for e in 'ab' for s in '1234' if e + s not in D)
def groups(B, n=5): return [B[k:k + n] for k in range(0, len(B), n)]
def stories(i, D): return ''.join(f"\n   STANDS ({SAYS[s[1]]}): {r['title']}: {r['text']}" for s, r in sorted(D.items()))
def write(name, *B):
    S = STAND()
    def one(g):
        q = R.told() + '''\n\nThe tier-ups that need more stories, and for which casts. They fit every fort, so no river, wood, sea or grass outside is named.
- Eight stories of one tier-up stand in the game together: men only, women only, "a man leads" (he is the one it happens to or who does it, and a woman has a part in it), "a woman leads" (the other way round); two of each. No two of the eight, and none of the building's other two tiers, have the same little plot, the same joke or the same thing of the room at their heart.
- Everybody in a story is of its cast, and the words say so (he, she, or a plain "his friend", "her sister").
- With "men only" and "women only", a story of one single person is as good as one of several: about half and half. With a man and a woman they are fellow mercs, workers, a client, a trader, friends; seldom a couple.
- Women and men have the same jobs, strength, faults and jokes here: no more about looks, love or tidiness with the one than with the other.
''' + '\n'.join(CARD[i] + stories(i, S[i]) + '\n   MISSING: ' + '; '.join(f'{n + 1} for "cast":"{s}" ({SAYS[s]})' for s, n in sorted(missing(S[i]).items())) for i in ids(g)) + '\n\nWrite the missing ones. There is one more for each cast than is needed, so that the best can be chosen.\nOne JSON line a story, nothing else:\n{"id":"n0001-2","cast":"1","title":"...","text":"..."}'
        r, k = ask(guide.text() + '\n\n---\n' + T.RULES.replace('4 is the land\'s.', ''), q, 'medium'); X = lines(r); print(g, len(X), k, 'tokens', flush=True); return X
    with ThreadPoolExecutor(4) as ex: X = [x for r in ex.map(one, groups(list(B), 3)) for x in r]
    n = collections.Counter()
    for x in X: x['cast'] = str(x['cast']); n[x['id'], x['cast']] += 1; x['n'] = f"{x['id']}/{x['cast']}{'xyzuvw'[n[x['id'], x['cast']] - 1]}"
    put(P(name, 'raw'), X); print(len(X), 'candidates')
def fault(i, r):
    s = r['cast'][-1]; t = r['text']; w = len(t.split()); f = []; W = set(re.findall(r"[a-z']+", t.lower())); he, she = W & {'he', 'his', 'him', 'himself'}, W & {'she', 'her', 'hers', 'herself'}
    if NAME[i] not in t: f.append('the name is not said')
    if not 18 <= w <= 40: f.append(f'{w} words')
    if s == '1' and she or s == '2' and he: f.append('the other sex is in it')
    if s in '34' and not (he or W & set('man men brother father husband king lord son uncle grandfather'.split())) and not ('one' in W): f.append('no man named')
    if s in '34' and not (she or W & set('woman women sister mother wife queen lady daughter aunt grandmother maid'.split())): f.append('no woman named')
    if W & set('winter summer autumn spring snow harvest child children kitten kittens puppy puppies'.split()): f.append('season, snow or a child')
    return f
SYS = 'You read little stories for a fantasy RPG in which the player runs a mercenary company in a fort. Each is a line of news when a building of the fort grows a tier. Be strict and fair. Answer only with JSON lines.'
def read(name, *B):
    S = STAND(); X = rd(P(name, 'raw')); J = []
    for g in groups(list(B), 5):
        whole = '\n\n'.join(CARD[i] + stories(i, S[i]) + ''.join(f"\n   {x['n']} ({SAYS[x['cast']]}) {x['title']}: {x['text']}" for x in X if x['id'] == i) for i in ids(g)); N = [x for x in X if x['id'][:5] in g]
        J += [('sense', 'Report every numbered story that has a fault, and no other: people would not really do that for that reason; it does not work so in nature or in a simple fantasy world; it could as well happen at another building; it uses something that the building does not have; somebody in it is not of its cast, or in a mixed one the second person has no part; a reader does not get it in one reading; the ending is a joke tacked on. {"id":"n0010-2/1x","fault":"under 20 words","serious":1-5}\n\n' + whole),
              ('same', 'Name the numbered stories that have the same little plot or the same joke as another one here, numbered or standing, of the same building. {"ids":["n0010-2/1x","n0010-3/2y or the title of a standing one"],"alike":"under 15 words","serious":1-5}\n\n' + whole)]
        near = L.nearest([x['title'] + ': ' + x['text'] for x in N])
        J.append(('told', 'Each NEW story stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already: the same thing happens for the same reason, so that a player would say "I have read this". The same place, animal or good is not enough. {"id":"n0010-2/1x","old":"e0123-2","same":"under 15 words","serious":1-5}\n\n' + '\n\n'.join(f"NEW {x['n']} {x['title']}: {x['text']}\n" + '\n'.join(f'   old {a} {b}' for a, b in m) for x, m in zip(N, near))))
    with ThreadPoolExecutor(5) as ex: Q = list(ex.map(lambda j: [dict(kind=j[0], **r) for r in lines(ask(SYS, j[1], 'medium' if j[0] != 'told' else 'low', writes=False)[0]) if r.get('serious', 5) >= 2], J))
    put(P(name, 'read'), [r for q in Q for r in q]); print(collections.Counter(r['kind'] for q in Q for r in q))
def marks(name):
    M = collections.defaultdict(list)
    for r in rd(P(name, 'read')):
        for i in r.get('ids') or [r.get('id')]: M[i].append(f"{r['kind']} {r.get('serious')}: {r.get('fault') or r.get('alike') or r.get('same')}" + (' (with ' + ', '.join(j for j in r['ids'] if j != i) + ')' if 'ids' in r else ''))
    return M
def choose(name, *B):
    S = STAND(); X = rd(P(name, 'raw')); M = marks(name)
    def one(g):
        q = '\n\n'.join(CARD[i] + stories(i, S[i]) + '\n   TAKE: ' + ', '.join(f'{n} of cast {s}' for s, n in sorted(missing(S[i]).items())) + ''.join(f"\n   {x['n']} {x['title']}: {x['text']}" + ''.join('\n        ! ' + m for m in M[x['n']] + fault(i, x)) for x in X if x['id'] == i) for i in ids(g))
        r, k = ask(guide.text() + '\n\n---\n' + T.RULES.replace('4 is the land\'s.', ''), 'You are the editor. Of each tier-up\'s numbered stories take as many of each cast as it says: the ones a player would enjoy most, true to the rules, and all eight (with the standing ones) as unlike each other as can be, also unlike those of the building\'s other tiers. The readers\' marks (!) are hints: weigh them. Where a taken story has a real fault, mend it with as few words as possible, or tell it anew on another moment of the room if it is hollow; give "title" and "text" only then. Titles are all different.\n\n' + q + '\n\nOne JSON line for each taken story, nothing else:\n{"n":"n0010-2/1x"} or {"n":"n0010-2/1x","title":"...","text":"..."}', 'medium'); print(g, k, 'tokens', flush=True); return lines(r)
    with ThreadPoolExecutor(4) as ex: Y = [y for r in ex.map(one, groups(list(B), 3)) for y in r]
    by = {x['n']: x for x in X}; out = []; need = {i: missing(S[i]) for i in ids(B)}
    for y in Y: x = by[y['n']]; out.append(dict(id=x['id'], cast=x['cast'], title=y.get('title', x['title']), text=y.get('text', x['text']), n=x['n'], mended='text' in y))
    for i, m in need.items():
        got = collections.Counter(o['cast'] for o in out if o['id'] == i)
        if got != m: print('WRONG COUNT', i, dict(got), 'wanted', dict(m))
    put(P(name, 'pick'), out); print(len(out), 'taken', sum(o['mended'] for o in out), 'mended')
def full(name, B):  # tier-up -> slot -> story: the standing ones where they stand, the new ones into what is free, the first event first
    S = STAND(); out = {}
    for i in ids(B):
        D = {s: dict(r, new=False) for s, r in S[i].items()}
        for o in rd(P(name, 'pick')):
            if o['id'] == i:
                s = next((e + o['cast'] for e in 'ab' if e + o['cast'] not in D), None)
                if s: D[s] = dict(title=o['title'], text=o['text'], new=True)
        out[i] = dict(sorted(D.items()))
    return out
def show(name, *B):
    n = collections.Counter()
    for i, D in full(name, B).items():
        print(f'\n## {i} {NAME[i]}')
        for s, r in D.items(): f = fault(i, dict(cast=s, **r)); print(f" {s}{'+' if r['new'] else ' '} {r['title']}: {r['text']}" + (f'   !! {f}' if f and r['new'] else '')); n[bool(f and r['new'])] += 1
    print(n)
if __name__ == '__main__': dict(stand=stand, write=write, read=read, choose=choose, show=show)[sys.argv[1]](*sys.argv[2:])
