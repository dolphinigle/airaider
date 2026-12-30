"""The men-only and the women-only picture (variants 1 and 2) of every event that lacks them, both of an event together (D-1103 points 3836, 3862 and the go of 30 December: PT below). The steps and readers of mixed.py.
python3 same.py build            rows with a sound plan -> table/art/same/all.jsonl (the men's were read already: men-read.json); the rest -> table/art/same/new/ tables of about 46, the two of an event in one table
RUN=1 python3 same.py read       fresh readers for the plans nobody has read, 100 a call ; RUN=1 python3 same.py write   the missing plans, each table read by a fresh reader at once, its prompts written
python3 same.py prompts          every read row -> raw/pair/prompts/ID.txt and the gate (run again whenever more is read) ; python3 same.py count ; show N
Drawn by: SET=pair GATE=table/art/same python3 men_draw.py LANES (an event only when both its pictures are ready or drawn)"""
import collections, glob, hashlib, json, os, random, re, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, art_run as RU, mixed as X, bodies, final_pic as FP
O = A.D + 'same/'; NEW = O + 'new/'; P = 'raw/pair/prompts/'; J, dump, LINE = X.J, X.dump, X.LINE; PT = int(os.environ.get('POINT', 0)); lock = threading.Lock()
SEX = {1: 'man', 2: 'woman'}; OTHER = {1: r'\b(she|her|hers|herself|woman|women|girl|wife|mother|sister|daughter|widow|lady|queen|princess|countess|bride|aunt|grandmother)\b', 2: r'\b(he|his|him|himself|man|men|boy|husband|father|brother|son|widower|lord|king|prince|count|groom|uncle|grandfather)\b'}
def sexes(s):  # who may stand in front: the variant's sex, and the other one only where the story itself says so
    v = s['v']; own = {SEX[v]}; return own | {SEX[3 - v]} if re.search(OTHER[v], s['title'] + ' ' + s['text'], re.I) or f'a {SEX[3 - v]}' in s['who'].replace('a woman' if v == 2 else 'a man', '') else own
def cast(s): w = 'men' if s['v'] == 1 else 'women'; return s['who'] + f'; everybody else in the picture is one of the {w} too, in front and behind, except somebody whom the story itself calls {"she" if s["v"] == 1 else "he"}'
X.cast = cast; X.ONE = X.ONE.replace('those behind are men and women.', 'those behind are of the same sex as the cast.').replace('a person is a man where the story or the cast says woman or the other way round', 'a person is a man where the story or the cast says woman or the other way round (somebody whom neither names, a guard or a merchant, has the sex of the cast)')
MORE = 'A trigger with "What stands in it" is a building of the fort as it stands now: report a row too when its place says something else than that. "Another picture of this event" is drawn already: report a row that would look the same. Report a thrall whose plan makes them a free person, or a merc with a collar.\n\n'
def good(m, s): return m and all(X.good(k, v) for k, v in m.items()) and all(p[2] in sexes(s) for p in m.get('people', []))
def bad(r, s):
    f = RU.fault(r, s) or X.lead(r, s)
    if f: return f
    if not r['people']: return 'nobody'
    if any(p[2] not in sexes(s) for p in r['people']): return f'everybody is a {SEX[s["v"]]} here'
    try: [A.body(p) for p in r['people']]
    except AssertionError as x: return str(x)
    for L in 'AB':
        if '{%s}' % L in s['title'] + s['text'] and not (r['names'] or {}).get(L): return f'no name {L}'
def todo():
    D = J(A.D + 'drawn.json')
    for e in A.everything():
        V = {c.get('v'): k for k, c in enumerate(e.get('cards') or [e])}
        if {1, 2} <= set(V):
            for v in (1, 2):
                i = f"{e['id']}-{V[v] + 1}"
                if i not in D and not FP.found(i): yield i, e, V, v
def nick(r): r['title'], r['text'] = (x.replace('{nickname}', '{A}') for x in (r['title'], r['text'])); return r
NOTE = '''- One sex in a picture: "who is in it" says for every row whether everybody is a man or everybody is a woman, in front and behind, and is strict; only somebody whom the story itself calls "she" among men, or "he" among women, is that.
- Ids that differ only in the last number are two pictures of one event, the men's and the women's: another place or corner, other peoples, another hour and view. "Another picture of this event" is drawn already: make yours look like another day.
- Thralls may wear the clothes of their former life, or clothes for the work; what marks them varies: an iron collar, cuffs, a cord, or nothing. A merc, a freed one too, has no collar and no cuffs.
'''
def notes():
    import men_new as N, warm_art as W; old = '- Men only: every person in the picture is a man, in front and behind. "who is in it" is strict.\n'; T = {}
    for g, t in N.notes().items():
        assert t.count(old) == 1; t = t.replace(old, NOTE).replace('- Where a row ends with "The other picture of this event", that one is drawn already: give yours other peoples, another corner or place, another moment of the day and another view.\n', '').replace('than he has', 'than the one in front has')
        for a, b in (('Thralls wear plain simple clothes and an iron collar and are never hot.', 'Thralls are never hot.'), ('A thrall wears plain worn clothes and an iron collar, and no thrall is ever "hot"; say the collar in "who they are".', 'No thrall is ever "hot".'), ('A thrall wears plain worn clothes and an iron collar and is never "hot"; say the collar in "who they are".', 'A thrall is never "hot".')): t = t.replace(a, b)
        assert 'iron collar and' not in t; T[g] = t
    T['heart'] = '\n'.join(W.NOTE.split('\n')[:2]) + '\n' + NOTE + '- The one in the lead is the first of "people". Where the story has only one person of its own by name, the other one the story turns on is the second of "people".\n'; X.O, X.P = O, P; return T
def plans():
    import men_new as N; Q = N.drawn_plans()
    for f in ('men/men', 'men/new-men', 'women/women', 'mixed/mixed', 'heart/heart'): Q.update({r['id']: r for r in A.load(f'{A.D}{f}.jsonl')})
    return Q
def build():
    import men_new as N, tiers4 as T, tiers4_art as Y, warm
    os.makedirs(NEW, exist_ok=True); D = J(A.D + 'drawn.json'); B = bodies.rows(); W = warm.tags(); Q = plans(); NT = notes(); M = {r['id']: r for f in ('men', 'new-men') for r in A.load(f'{A.D}men/{f}.jsonl')}; MI = {e['id']: e for f in ('men-in', 'new-men-in') for e in J(f'{A.D}men/{f}.json')}; no = {x['id'] for f in ('unmended', 'new/left') for x in J(f'{A.D}men/{f}.json')}
    R, I, done, K, c = [], [], [], collections.defaultdict(list), collections.Counter()
    for i, e, V, v in todo():
        s = A.row(e, V[v]); r = M.get(i) if v == 1 and i not in no else None; same = lambda a: re.sub(r'\{nickname\}', '{A}', a['title'] + a['text']); old = r and same(MI[i]) == same(s); r = r or (B[i][1] if i in B else None)
        if r:
            r = json.loads(json.dumps(r)); r['tone'] = 'heartwarming' if W.get(i) == 2 else r['tone']
            if not any(p[2] not in sexes(s) for p in r['people']): R.append(r); I.append(s); old and done.append(i); c[v, 'read' if old else 'to read'] += 1; continue
        g = 'heart' if e['id'][0] == 'e' and int(re.sub(r'\D.*', '', e['id'][1:])) > 5777 else N.kind(i, e); nick(s); c[v, 'new ' + g] += 1
        if g == 'tie': y = T.BY[e['thing']][1]; t = e['tier']; s['why'] = f"{y['tiers'][t - 2]} -> {y['tiers'][t - 1]}, {Y.SAY[y['where']]}. What stands in it: {T.ROOM[y['tiers'][t - 1]]}"
        for q in [Q[j] for w in (3 - v, 4, 3) if w in V and (j := f"{e['id']}-{V[w] + 1}") in Q and j in D][:2]: s['why'] += f". Another picture of this event: {q['place'][:110]}; {', '.join(f'{p[1]} {p[2]}' for p in q['people'])}; {q['hour'][:50]}; {q['view'][:50]}"
        K[g].append((e['id'], s))
    for g, L in K.items():
        E = sorted({a for a, _ in L}, key=lambda a: hashlib.md5(a.encode()).hexdigest() if g == 'gen' else [a2 for a2, _ in L].index(a)); G = collections.defaultdict(list); [G[a].append(s) for a, s in L]; n = max(1, round(len(L) / 46)); cut = [[] for _ in range(n)]; k = 0
        for a in E: cut[min(n - 1, k * n // len(L))].extend(G[a]); k += len(G[a])
        for j, x in enumerate(cut, 1): A.save(f'same/new/{g}{j:02}', x); open(f'{NEW}{g}{j:02}-note.txt', 'w').write(NT[g])
    dump(O + 'all.jsonl', LINE(R)); dump(O + 'all-in.json', I); dump(O + 'men-read.json', done, 0); print(len(R), 'with a plan', dict(c), 'tables', {g: len(L) for g, L in K.items()})
def table(): return list(zip(A.load(O + 'all.jsonl'), map(nick, J(O + 'all-in.json'))))
def read(): d = set(J(O + 'men-read.json')); L = [x for x in table() if x[0]['id'] not in d]; print(len(L), 'to read', flush=True); X.readers(L, O + 'read', 100, 0, len(L) // 100 + 1, MORE.split('. ', 1)[1].split('same. ', 1)[1])
def names(): return sorted((os.path.basename(f)[:-8] for f in glob.glob(NEW + '*-in.json')), key=lambda n: (['gen', 'mem', 'epi', 'tie', 'heart'].index(re.sub(r'\d', '', n)), n))
def write():
    def one(n):
        E = J(f'{NEW}{n}-in.json'); f = f'{NEW}{n}.jsonl'; q = f'{NEW}{n}-read.json'
        if os.path.exists(q): return
        got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}; note = open(f'{NEW}{n}-note.txt').read(); no = lambda e: 'missing' if e['id'] not in got else bad(got[e['id']], e); t0 = time.time()
        for turn in range(3):
            need = [e for e in E if no(e)]
            if not need: break
            try: t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', note + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {cast(e)} | {e['title']}: {e['text']}" for e in need), 'medium', 3000, writes=False)
            except Exception as x: print(n, 'NO ANSWER', repr(x)[:150], flush=True); continue
            ids = {e['id'] for e in need}
            for r in A.lines(t):
                if r.get('id') in ids: r['tone'] = 'heartwarming' if n[:5] == 'heart' else r.get('tone'); got[r['id']] = r
            dump(f, LINE(got[e['id']] for e in E if e['id'] in got))
        L = [(got[e['id']], e) for e in E if not no(e)]; left = [(e['id'], no(e)) for e in E if no(e)]
        if not L: return
        t, _ = A.ask(X.S, X.ONE + MORE + '\n'.join(X.say(*x) for x in L), 'low', writes=False); ids = {r['id'] for r, _ in L}; Z = [x for x in A.lines(t) if x.get('id') in ids]; dump(q, dict(ids=sorted(ids), faults=Z)); print(time.strftime('%H:%M'), n, len(L), 'of', len(E), 'planned, faults read', len(Z), 'not sound', left[:5], round(time.time() - t0), 's', flush=True)
        with lock: prompts()
    with ThreadPoolExecutor(int(os.environ.get('N', 5))) as ex: list(ex.map(one, names()))
def rows():  # every row a reader has read, mended
    HAND = J(O + 'hand.json') if os.path.exists(O + 'hand.json') else {}; ok, left, n = [], [], 0; d = set(J(O + 'men-read.json')); T = table(); packs = [(T, [dict(ids=list(d), faults=[])] + [J(f) for f in glob.glob(O + 'read/*.json')])]
    for q in glob.glob(NEW + '*-read.json'): I = {e['id']: e for e in J(q.replace('-read', '-in'))}; packs.append(([(r, I[r['id']]) for r in A.load(q.replace('-read.json', '.jsonl'))], [J(q)]))
    for L, Q in packs:
        M = {r['id']: (r, s) for r, s in L}; hurt = set()
        for x in (x for q in Q for x in q['faults']):
            i = x['id']
            if i in HAND or i not in M: continue
            r, s = M[i]; m = {k: v for k, v in (x.get('set') or {}).items() if k in X.KEYS}
            if good(m, s) and not X.lead({**r, **m}, s): r.update(m); n += 1
            else: left.append({**x, 'text': s['text']}); hurt.add(i)
        for i in {i for q in Q for i in q['ids']} & set(M):
            r, s = M[i]; r.update(HAND.get(i, {}))
            if r['behind'] == 'nobody': r['others'] = []
            if i in hurt: continue
            f = next((f'no name {L}' for L in 'AB' if '{%s}' % L in s['title'] + s['text'] and not (r['names'] or {}).get(L)), None)
            try: [A.body(p) for p in r['people']]
            except AssertionError as x: f = str(x)[:120]
            left.append(dict(id=i, fault=f, text=s['text'])) if f else ok.append((r, s))
    return sorted(ok, key=lambda x: x[0]['id']), left, n
def prompts():  # one at a time, whichever job calls it
    import fcntl
    with open(O + 'prompts.lock', 'a') as h: fcntl.flock(h, fcntl.LOCK_EX); prompts_()
def prompts_():
    from epithets2_art import FLAG; import warm_art as W; X.O, X.P = O, P
    os.makedirs(P, exist_ok=True); D = J(A.D + 'drawn.json'); ok, left, n = rows(); L = [(r, s) for r, s in ok if r['id'] not in D]; dump(O + 'same.jsonl', LINE(r for r, _ in L)); dump(O + 'same-in.json', [s for _, s in L]); dump(O + 'left.json', left)
    dump(O + 'gate.json', [dict(id=r['id'], concept=f"{s['title']}: {s['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']}; {r['mood']}; {r['hour']}; {r['view']}") for r, s in ok])
    dump(O + 'art-table.json', dict(table='gate.json', reader=f'Fresh Opus readers, 29 and 30 December 2026, every row against its story: {n} faults mended today, {len(left)} rows held back.', approved=dict(point=PT or J(O + 'art-table.json')['approved']['point'], words='go ahead and draw the male/male and female/female events')), 0)
    A.prompts('same/same', '', {r['id'] for r, _ in L}, P + '{id}.part')
    for r, s in L:
        f = P + r['id']; t = open(f + '.part').read(); assert t.count('\n\nThe people: ') + t.count('\n\nNo people') == 1, r['id']; t = re.sub(r'\{((?:[Tt]heir|[Oo]ur|[Tt]he|[Ii]ts|[Aa]n?) [a-z ]+)\}', r'\1', t)
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|shoulders?|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?|tree trunk|masts?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + X.STIFF + '\n\nThe people: ', 1)
        if (w := W.free(r, s)) and w in t: t = t.replace('\n\nThe place: ', f'\n\n{w} was freed long ago and is one of the mercs now: bare neck, bare wrists, dressed as a merc.\n\nThe place: ', 1)
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert not re.search(r'\{\w', t) and 'her own figure' not in t, (r['id'], t); open(f + '.new', 'w').write(t); os.replace(f + '.new', f + '.txt'); os.remove(f + '.part')
    print(time.strftime('%H:%M'), len(L), 'ready to draw, mended', n, 'held back', len(left), flush=True)
def count():
    L = A.load(O + 'same.jsonl')
    for g in ('man', 'woman'):
        Q = [p for r in L for p in r['people'] if p[2] == g]; print(g, len(Q), {b: f"{100 * sum(p[3] == b for p in Q) / len(Q):.0f} (aim {s:.0f})" for b, s in A.T.SHARES[g].items()}, {k: round(100 * v / len(Q), 1) for k, v in collections.Counter(p[1] for p in Q).most_common()})
    print(collections.Counter(r['behind'] for r in L), collections.Counter(r['tone'] for r in L))
def show(n):
    for r, s in random.sample([x for x in rows()[0]], n): print('\n' + r['id'], bad(r, s) or 'ok', '|', cast(s)[:60], '|', s['title'] + ':', s['text'], '\n  ', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
if __name__ == '__main__': a = sys.argv[1:]; globals()[a[0]](*map(int, a[1:]))
