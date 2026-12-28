"""The two events of every tier-up put together (after tiers8.py): table/tiers8/final.json {"n0161-2": {"a1": {title, text, was?}, .. "b4"}}
python3 tiers8_final.py join                 the sample and `all`, with the hand mends of mends.json ("n0161-2/b3": {"title","text"}); what the code finds wrong
RUN=1 python3 tiers8_final.py across         all 1,272 read side by side, twice: the same joke in two buildings -> across.jsonl
RUN=1 python3 tiers8_final.py sprites        poses for the new ones -> sprites.jsonl
python3 tiers8_final.py pics                 once: pictures to their new variant and event ids"""
import collections, json, os, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import tiers8 as E
O = E.O; PB = ['n0266', 'n0010', 'n0241', 'n0250', 'n0022']; REST = [b for b in dict.fromkeys(i[:5] for i in E.CARD) if b not in PB]; F = O + 'final.json'
def join():
    X = {**E.full('p', PB), **E.full('all', REST)}; M = json.load(open(O + 'mends.json')) if os.path.exists(O + 'mends.json') else {}; X = {i: X[i] for i in E.CARD}
    for k, m in M.items(): i, s = k.split('/'); X[i][s].update(m)
    json.dump(X, open(F, 'w'), ensure_ascii=False, indent=1); L = [(i, s, r) for i, D in X.items() for s, r in D.items()]
    print(len(X), 'tier-ups', len(L), 'stories', sum(r['new'] for _, _, r in L), 'new', 'short:', [i for i, D in X.items() if len(D) != 8])
    old = collections.Counter(c['title'].lower() for f in ('four', 'one') for e in E.rd(f'table/final/{f}.jsonl') if e.get('row') != 'A building reaches tier 2, 3 or 4' for c in e['cards']); seen = collections.Counter(r['title'].lower() for _, _, r in L)
    for i, s, r in L:
        f = E.fault(i, dict(cast=s, **{k: r[k] for k in ('title', 'text')})) if r['new'] else []
        if r['new'] and old[r['title'].lower()] or seen[r['title'].lower()] > 1: f.append('title twice')
        if f: print(f"{i}/{s}{'+' if r['new'] else ''} {f} {r['title']}: {r['text']}")
def across():
    X = json.load(open(F)); T = '\n'.join(f"{i}/{s}{'+' if r['new'] else ''} {r['title']}: {r['text']}" for i, D in X.items() for s, r in D.items())
    q = 'All the little newspaper lines of a game about a mercenary fort, one for each time a building grows a tier; a player sees many of them in one game. Find those that tell the same little plot or the same joke as another one, at whatever building: a player would say "I have read this one". The same room, thing or kind of person is not enough. Name only groups where one should go, and say which (one marked + if there is one).\n{"ids":["n0010-2/b1","n0161-3/a2"],"go":"n0010-2/b1","alike":"under 15 words","serious":1-5}\n\n' + T
    with ThreadPoolExecutor(2) as ex: R = [x for r in ex.map(lambda _: E.lines(E.ask(E.SYS, q, 'medium', writes=False)[0]), range(2)) for x in r]
    E.put(O + 'across.jsonl', R); print(len(R)); N = lambda k: X[k.rstrip('+').split('/')[0]][k.rstrip('+').split('/')[1]]
    for x in sorted(R, key=lambda x: -x.get('serious', 0)):
        try: print(f"\n{x['serious']} {x['alike']} -> {x['go']}", *(f"\n   {k} {N(k)['title']}: {N(k)['text']}" for k in x['ids']))
        except Exception as e: print('?', x)
def sprites():
    from pilot_all import SPRITES; from llm import ask, lines
    N = [(f'{i}/{s}', r) for i, D in json.load(open(F)).items() for s, r in D.items() if r['new'] or r.get('was') == 4]
    S = 'You choose the poses of small animated figures that stand in front of a story picture in a fantasy RPG. Answer only with JSON lines.'; Q = 'The poses, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items()) + '\n\nFor each story the pose in which our people stand there: what they feel or do at its end. {} when none of our people are in it. Use the whole range as the stories ask for it.\n{"id":"n0005-2/b1","all":"walk"} , one line a story, in order.\n\n'
    with ThreadPoolExecutor(4) as ex: R = {x['id']: x['all'] if isinstance(x.get('all'), str) else None for r in ex.map(lambda n: lines(ask(S, Q + '\n'.join(f"{i} {r['title']}: {r['text']}" for i, r in N[n::4]), 'low', writes=False)[0]), range(4)) for x in r}
    print(len(R), 'of', len(N), 'bad', [i for i, _ in N if i not in R or (R[i] and R[i] not in SPRITES)][:20], collections.Counter(R.values())); E.put(O + 'sprites.jsonl', [dict(id=i, all=R.get(i)) for i, _ in N])
def pics():
    X = json.load(open(F)); B = '/mnt/work/airaider-events/'; P = 'table/art/drawn.json'; D = json.load(open(P)); n = collections.Counter()
    for i, S in X.items():
        t = i.replace('-', 't')
        for s, r in S.items():
            w = r.get('was'); new = f"{t}{'b' if s[0] == 'b' else ''}-{s[1]}"
            if w == 3 and new != f'{t}-3' and f'{t}-3' in D and new not in D:
                for d, x in (('pics', 'webp'), ('prompts', 'txt')): shutil.move(f'{B}{d}/{t}-3.{x}', f'{B}{d}/{new}.{x}')
                D[new] = D.pop(f'{t}-3'); n['to variant 4'] += 1
            if w == 4 and new not in D:
                for d, x in (('pics', 'webp'), ('prompts', 'txt')): shutil.copy2(f'{B}taken-out/{t}-4.{x}', f'{B}{d}/{new}.{x}')
                D[new] = 'tiers'; n['region picture for the second event'] += 1
    json.dump(D, open(P, 'w'), indent=1); print(dict(n), len(D), 'marked')
if __name__ == '__main__': dict(join=join, across=across, sprites=sprites, pics=pics)[sys.argv[1]]()
