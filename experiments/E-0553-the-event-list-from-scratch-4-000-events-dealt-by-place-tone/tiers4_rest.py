"""The other 48 buildings' tier-up stories, and the ten tier-ups of the pilot that had the wrong casts (D-1103 points 3263, 3287). After tiers4_check.py.
python3 tiers4_rest.py slots            which cast each standing story takes, and which are missing
RUN=1 python3 tiers4_rest.py write      every group's generic and land stories, four calls at a time -> table/tiers/rest/gN-generic.jsonl, gN-land.jsonl (a finished file is kept)
RUN=1 python3 tiers4_rest.py read       fresh readers over each group -> table/tiers/rest/gN-read.jsonl
python3 tiers4_rest.py show N           group N: what stands, the candidates, the readers' marks"""
import collections, itertools, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import tiers4 as T, tiers4_check as C, guide, lands as L
from llm import ask, lines
O = 'table/tiers/rest/'; os.makedirs(O, exist_ok=True); CAST = ('men', 'women', 'mixed'); SAYS = dict(men='only men', women='only women', mixed='men and women')
CARD = {f"{e['id']}-{k}": T.card(e, k) for e in T.STEP for k in (2, 3, 4)}; THING = {e['id']: e['thing'] for e in T.STEP}
PILOT = {i[:5] for i in C.P1}; REST = [e['id'] for e in T.STEP if e['id'] not in PILOT]; GROUP = [REST[n::10] for n in range(10)] + [sorted(PILOT)]
def slots():  # tier-up -> {cast: standing story or None}; a drawn picture keeps its cast, the other stories go where most of them find a place, single men and women in turn
    K = {r['id']: r for r in T.rd('table/tiers/check.jsonl')}; out = {}; solo = collections.Counter(women=3)
    for i, S in C.standing().items():
        R = []
        for s in S:
            o = next((o for o in K[i]['old'] if o['title'] == s['title']), {}); can = [s['drawn']] if s['drawn'] else [c for c in CAST if c in o.get('can', CAST)]
            R.append({**s, **o.get('new', {}), 'can': can, 'alone': o.get('alone', False), 'mended': bool(o.get('new')), 'was': s['title']})
        best = max((p for p in itertools.product(*[r['can'] + [None] for r in R]) if len([c for c in p if c]) == len({c for c in p if c})), key=lambda p: (sum(bool(c) for c in p), -sum(solo[c] for c, r in zip(p, R) if r['alone'] and c)), default=())
        out[i] = {c: next((r for r, b in zip(R, best) if b == c), None) for c in CAST}
        for c, r in out[i].items(): solo[c] += bool(r and r['alone'])
    return out
def idea(i): r = next((r.get('land') for r in T.rd('table/tiers/check.jsonl') if r['id'] == i), None) or {}; p = C.PICK[i]; return {**p, **{k: v for k, v in r.items() if k in ('idea', 'gift')}}
def told():
    new = [f"{i} {r['title']}: {r['text']}" for D in (C.P1, C.DEMO) for i, R in D.items() for r in R if not r.get('old')]; return T.told() + '\n' + '\n'.join(dict.fromkeys(new))
def generic(n):
    S = slots(); q = ''
    for i in S:
        if i[:5] not in GROUP[n]: continue
        miss = [c for c in CAST if not S[i][c]]; k = {1: 'three', 2: 'two', 3: 'two'}.get(len(miss))
        if miss: q += CARD[i] + ''.join(f"\n   STANDS ({SAYS[c]}): {r['title']}: {r['text']}" for c, r in S[i].items() if r) + '\n   MISSING: ' + ' and '.join(f'{k} with {SAYS[c]} ("cast":"{c}")' for c in miss) + '\n'
    q = told() + '''\n\nThe tier-ups that need more stories, and for which casts. They have no land and no trigger: they fit every fort, so no river, wood, sea or grass outside is named.
- Everybody in a story is of its cast: with "only men" every single one is a man, with "only women" a woman, and the words say so (he, she, or a plain "his friend", "her sister"); "men and women" needs at least one of each, and which one does what is mixed over the table.
- A story of one single person is as good as one of several. More than half of the "only women" stories are about one single woman, and one in four of the "only men" about one single man, because the standing ones have it the other way round.
- Women and men have the same jobs, strength, faults and jokes here: a story of only women is no more about looks, love or tidiness than one of only men.
''' + q + '\nWrite the missing ones. There are more than are needed, so that the best can be chosen: each turns on something else.\nOne JSON line a story, nothing else:\n{"id":"n0001-2","cast":"men","alone":false,"title":"...","text":"..."}'
    return ask(guide.text() + '\n\n---\n' + T.RULES, q, 'medium')[0]
def land(n):
    A = [(i, idea(i)) for i in CARD if i[:5] in GROUP[n]]
    q = T.LANDS + told() + '\n\nThe stories to write come only when our fort stands in the land named. The land is the cause, plain in the words (say the land or the thing of it that matters), and the story says plainly what comes of it. The gift, where there is one, is what our people bring home or get: small, what a few people bring home in a day, said as things, never as a number.\n- Each has at least one man and one woman in it, or leaves room for both ("the miners", "two mercs"); who leads is mixed over the table.\n' + '\n'.join(f"{CARD[i]}\n   LAND: our fort stands {T.NAMES[p['land']]}. IDEA: {p['idea']} GIFT: {p['gift']}" for i, p in A) + '\n\nWrite two different tellings of each: the idea as it stands, made as good as it can be, and a better moment of the same land and building if you know one (its gift may be another).\nOne JSON line a story, nothing else:\n{"id":"n0001-2","gift":"+ fish","title":"...","text":"..."}'
    return ask(guide.text() + '\n\n---\n' + T.RULES, q, 'medium')[0]
def write():
    J = [(f, n) for n in range(11) for f in (generic, land) if not (f is land and n == 10) and not os.path.exists(f'{O}g{n}-{f.__name__}.jsonl')]
    def one(j): f, n = j; R = lines(f(n)); T.put(f'rest/g{n}-{f.__name__}.jsonl', R); print(f.__name__, n, len(R), flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, J))
    print('ALL WRITTEN', flush=True)
def cand(n):
    I = []; c = collections.Counter()
    for f in ('generic', 'land'):
        p = f'{O}g{n}-{f}.jsonl'
        for r in T.rd(p) if os.path.exists(p) else []: c[f, r['id']] += 1; I.append((f"{r['id']}{f[0].upper()}{c[f, r['id']]}", r, f"only when our fort stands {T.NAMES[C.PICK[r['id']]['land']]}; gift: {r.get('gift')}" if f == 'land' else f"any fort; {SAYS.get(r.get('cast'), '?')}"))
    return I
def readers(n):
    I = cand(n); SYS = 'You read little stories for a fantasy RPG in which the player runs a mercenary company in a fort. Each comes when a building grows a tier. Be strict and fair. Answer only with JSON lines.'
    whole = '\n\n'.join(c + '\n' + '\n'.join(f"  {i} [{w}] {r['title']}: {r['text']}" for i, r, w in I if r['id'] == k) for k, c in CARD.items() if any(r['id'] == k for _, r, _ in I))
    sense = 'Report every story that has a fault, and no other: people would not really do that for that reason; it does not work so in nature or in a simple fantasy world; it could as well happen at another building; it uses something that the building does not have; a story of a land could happen in any land; the gift does not come out of the story; somebody in it is not of its cast; a reader does not get it in one reading; the ending is a joke tacked on. {"id":"n0010-2G1","fault":"under 20 words","serious":1-5}\n\n' + whole
    same = 'Name the stories that turn on really the same thing as another one here. {"ids":["..","..."],"alike":"under 15 words","serious":1-5}\n\n' + whole
    near = L.nearest([r['title'] + ': ' + r['text'] for _, r, _ in I]); pair = [f"NEW {i} {r['title']}: {r['text']}\n" + '\n'.join(f'   old {a} {b}' for a, b in m) for (i, r, _), m in zip(I, near)]
    told = 'Each NEW story stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already: the same thing happens for the same reason, so that a player would say "I have read this". The same place, animal or good is not enough. {"new":"n0010-2G1","old":"e0123-2","same":"under 15 words","serious":1-5}\n\n'
    return [('sense', sense), ('sense', sense), ('same', same)] + [('told', told + '\n\n'.join(pair[k::2])) for k in range(2)], SYS
def read():
    N = [n for n in range(11) if not os.path.exists(f'{O}g{n}-read.jsonl')]; J = []
    for n in N: q, SYS = readers(n); J += [(n, k, x) for k, x in q]
    with ThreadPoolExecutor(5) as ex: R = list(ex.map(lambda j: (j[0], j[1], lines(ask(SYS, j[2], 'medium', writes=False)[0])), J))
    for n in N: T.put(f'rest/g{n}-read.jsonl', [dict(kind=k, **x) for m, k, r in R if m == n for x in r if x.get('serious', 5) >= 2])
    print('ALL READ', flush=True)
def show(n):
    n = int(n); S = slots(); I = cand(n); p = f'{O}g{n}-read.jsonl'; M = collections.defaultdict(list)
    for x in T.rd(p) if os.path.exists(p) else []:
        for i in x.get('ids') or [x.get('id') or x.get('new')]: M[i].append(f"{x['kind']}{x.get('serious')}: {x.get('fault') or x.get('alike') or x.get('same')}" + (f" [{x['old']}]" if 'old' in x else '') + (' ~ ' + ' '.join(j for j in x['ids'] if j != i) if 'ids' in x else ''))
    for k, c in CARD.items():
        if k[:5] not in GROUP[n]: continue
        print('\n##', c.split(' Mercs ')[0] if False else c)
        for s, r in S.get(k, {}).items():
            if r: print(f"  STANDS {s}{' drawn' if r['drawn'] else ''}{' MENDED' if r['mended'] else ''}{' alone' if r['alone'] else ''}: {r['title']}: {r['text']}")
        for i, r, w in I:
            if r['id'] == k: l = len(r['text'].split()); print(f"  {i[8:] if i[7].isdigit() and not i[8:9].isdigit() else i} {r.get('cast') or 'land ' + C.PICK[k]['land'] + ' ' + str(r.get('gift'))}{' alone' if r.get('alone') else ''}{'' if C.T.BY[THING[k[:5]]][1]['tiers'][int(k[-1]) - 1] in r['text'] else ' NAME MISSING'}{'' if 18 <= l <= 40 else f' {l} WORDS'}: {r['title']}: {r['text']}" + ''.join('\n       ! ' + m for m in M[i]))
def brief(n):  # the same, short: for choosing
    n = int(n); S = slots(); I = cand(n); M = collections.defaultdict(list)
    for x in T.rd(f'{O}g{n}-read.jsonl'):
        for i in x.get('ids') or [x.get('id') or x.get('new')]: M[i].append(f"{x['kind'][:2]}{x.get('serious')} {x.get('fault') or x.get('alike') or x.get('same')}" + (' ~ ' + ' '.join(j for j in x['ids'] if j != i) if 'ids' in x else ''))
    for k, c in CARD.items():
        if k[:5] not in GROUP[n]: continue
        z = T.BY[THING[k[:5]]][1]['tiers'][int(k[-1]) - 1]; print(f"\n## {k} {z} | {C.PICK[k]['land']}")
        for s, r in S.get(k, {}).items():
            if r: print(f" = {s}{' drawn' if r['drawn'] else ''}: {r['title']}: {r['text']}")
        for i, r, w in I:
            if r['id'] == k: l = len(r['text'].split()); print(f" {i[7:]} {r.get('cast') or '+' + str(r.get('gift')).strip('+ ')}{'*' if r.get('alone') else ''}{'' if z in r['text'] else ' NONAME'}{'' if 18 <= l <= 40 else f' {l}W'}: {r['title']}: {r['text']}" + ''.join('  !' + m for m in M[i] if m[2] >= '3'))
def count():
    S = slots(); n = collections.Counter(c for s in S.values() for c, r in s.items() if not r); print('missing', dict(n), sum(n.values())); print('standing', sum(bool(r) for s in S.values() for r in s.values()), 'of', sum(map(len, C.standing().values()))); print('alone', collections.Counter(c for s in S.values() for c, r in s.items() if r and r['alone']))
if __name__ == '__main__': dict(slots=count, write=write, read=read, show=show, brief=brief)[sys.argv[1]](*sys.argv[2:])
