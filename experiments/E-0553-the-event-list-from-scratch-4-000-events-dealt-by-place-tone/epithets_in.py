"""The 271 epithet events and the four small news of epithets into the final list (FT-163, D-1103 points 3297, 3305, 3345, 3491, 3498).
python3 epithets_in.py gather         every last text -> table/epithets2/final.jsonl ; ids.json keeps each event's id for good (a new epithet gets the next one)
RUN=1 python3 epithets_in.py sprites  the pose of {A} in every story -> sprites.json
python3 epithets_in.py names FOLDER   copies raw/epithets2/pics and raw/epithets/pics under the final ids, for file_pics.py
put_in()                              called by finalize.py: e5480 on, n0888 to n0891; no reward (point 3322), queued"""
import collections, glob, json, os, shutil, sys
import epithets as E, epithets2 as X, epithets2_across as A, epithets2_art as Y
O = X.O; rd = lambda f: [json.loads(l) for l in open(f)]; FIRST = 5480; WHO = ['{A} a man', '{A} a woman', '{A} a man', '{A} a woman']; ROW = 'The first time somebody earns an epithet'; NEWS = 'An epithet is earned again'
def trig(k): return f"level 21 in {k}" if k in X.SK else f"twenty years with us, {k}" if k in E.PERS or k in E.RACE else E.DEED[k][0]
def gather():
    p = O + 'ids.json'; ID = json.load(open(p)) if os.path.exists(p) else {}
    for k in X.KEYS: ID.setdefault(k, f'e{FIRST + len(ID)}')
    json.dump(ID, open(p, 'w'), ensure_ascii=False, indent=1); B = collections.defaultdict(list); H = json.load(open(O + 'mends.json')); [B[r['key']].append({**r, **H.get(f"{r['key']}/{r['cast']}", {})}) for r in A.rows()]; P = json.load(open(O + 'sprites.json')) if os.path.exists(O + 'sprites.json') else {}; L = []; card = lambda i, r, v: dict(v=v, who=WHO[v - 1], title=r['title'], text=r['text'], sprites={'A': P.get(f'{i}-{v}')})
    for k in X.KEYS:
        b, w = k.split('|'); i = ID[k]; C = sorted(B[k], key=lambda r: r['cast']); assert [r['cast'] for r in C] == [1, 2, 3, 4], k
        L.append(dict(id=i, src=f'epithet/{k}', kind='big', cat='Epithets', row=ROW, thing=b, star=5, side='good', needs=f'{{A}} is a {w}, and the first in this game to earn an epithet of this kind: {trig(b)}', when=[{'t': 'kind', 'u': 'A', 'is': w}, {'t': 'epithet', 'u': 'A', 'is': b, 'first': True}], general='', effect='', does=[], cards=[card(i, r, r['cast']) for r in C]))
    old = json.load(open('table/epithets/final.json')); N = collections.defaultdict(list); [N[r['key']].append(r) for r in rd(O + 'news-pick.jsonl')]
    for n, k in enumerate(k for k in old if k.startswith('news:')):
        i = f'n{888 + n:04d}'; C = {**{c['v']: c for c in old[k]}, **{r['cast']: r for r in N[k]}}; L.append(dict(id=i, kind='small', cat='Epithets', row=NEWS, thing=k[5:], star=4, does=[], cards=[card(i, C[v], v) for v in (1, 2, 3, 4)]))
    open(O + 'final.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print(len(L), 'events', sum(len(e['cards']) for e in L), 'stories, no pose:', sum(not c['sprites']['A'] for e in L for c in e['cards']))
    T = collections.Counter(c['title'].lower() for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') if not e.get('src', '').startswith('epithet/') and e['row'] != NEWS for c in e['cards']); print('titles used elsewhere:', [(e['id'], c['v'], c['title']) for e in L for c in e['cards'] if c['title'].lower() in T])
def sprites():
    from concurrent.futures import ThreadPoolExecutor; from llm import ask, lines; from pilot_all import SPRITES
    N = [(f"{e['id']}-{c['v']}", c) for e in rd(O + 'final.jsonl') for c in e['cards'] if not c['sprites']['A']]; S = 'You choose the poses of small animated figures that stand in front of a story picture in a fantasy RPG. Answer only with JSON lines.'
    Q = 'The poses, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items()) + '\n\nFor each story the pose of {A}, also called {nickname}: what they feel or do at its end. Use the whole range as the stories ask for it.\n{"id":"e5480-1","A":"celebrate"} , one line a story, in order.\n\n'; m = max(1, len(N) // 180)
    with ThreadPoolExecutor(2) as ex: R = {x['id']: x['A'] for r in ex.map(lambda n: lines(ask(S, Q + '\n'.join(f"{i} {c['title']}: {c['text']}" for i, c in N[n::m]), 'low', writes=False)[0]), range(m)) for x in r if x.get('A') in SPRITES}
    p = O + 'sprites.json'; P = json.load(open(p)) if os.path.exists(p) else {}; P.update(R); json.dump(P, open(p, 'w'), indent=0); print(len(R), 'of', len(N), collections.Counter(R.values()).most_common())
def names(D):
    ID = json.load(open(O + 'ids.json')); n = 0; [os.makedirs(f'{D}/{d}', exist_ok=True) for d in ('pics', 'prompts')]; NEW = [k[5:] for k in json.load(open('table/epithets/final.json')) if k.startswith('news:')]; low = lambda s: Y.slug(s)[3:]
    def cp(src, q, i):
        nonlocal n; shutil.copy2(src, f'{D}/pics/{i}.png'); shutil.copy2(q, f'{D}/prompts/{i}.txt'); n += 1
    miss = []
    for k in X.KEYS:
        b, w = k.split('|'); a = glob.glob(f'raw/epithets2/pics/{Y.slug(k)}-[34].png'); o = glob.glob(f'raw/epithets/pics/{Y.slug(b)}-[34].png') if k in X.DONE else []
        f = (a or o or [None])[0]
        if not f: miss.append(k); continue
        cp(f, f.replace('/pics/', '/prompts/').replace('.png', '.txt'), f"{ID[k]}-{f[-5]}")
    for j, b in enumerate(NEW):
        for f in glob.glob(f'raw/epithets/pics/ep-news-{low(b)}-[1-4].png'): cp(f, f.replace('/pics/', '/prompts/').replace('.png', '.txt'), f'n{888 + j:04d}-{f[-5]}')
    for f in glob.glob('raw/epithets2/pics/n0887-*.png'): cp(f, f.replace('/pics/', '/prompts/').replace('.png', '.txt'), os.path.basename(f)[:-4])
    print(n, 'pictures named; no picture:', len(miss), miss[:5])
def put_in():
    N = rd(O + 'final.jsonl')
    for f, t in (('four', lambda e: e['id'][0] == 'e'), ('one', lambda e: e['id'][0] == 'n')):
        p = f'table/final/{f}.jsonl'; L = [e for e in rd(p)]; M = [e for e in N if t(e)]; assert max(e['id'] for e in L if 't' not in e['id']) == ('e5479' if f == 'four' else 'n0887'), 'the ids have moved'
        open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L + M))
    print('epithets:', len(N), 'events')
if __name__ == '__main__': dict(gather=gather, sprites=sprites, names=lambda: names(sys.argv[2]), put_in=put_in)[sys.argv[1]]()
