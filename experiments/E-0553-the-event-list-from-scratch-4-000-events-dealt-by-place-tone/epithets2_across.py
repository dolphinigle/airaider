"""The read over ALL epithet events for the same joke or the same title twice. RUN=1 python3 epithets2_across.py -> table/epithets2/across.jsonl; `python3 epithets2_across.py check` = only what code can see (counts, faults, double titles)."""
import collections, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import epithets as E, epithets2 as X
from llm import ask, lines
def rows():
    G = ['pt', 'pm', 'yrs'] + [n for n in (f'g{i:02d}' for i in range(1, 28)) if os.path.exists(f'{X.O}{n}-pick.jsonl')]
    R = [dict(r, id=f"{r['key']}/{r['cast']}") for g in G for r in X.picks(g)]; seen = {r['key'] for r in R}
    for k, v in X.DONE.items():
        if k not in seen: R += [dict(key=k, cast=c['v'], id=f"{k}/{c['v']}", title=c['title'], text=c['text'], old=1) for c in v]
    return R
def check(R):
    n = collections.Counter(r['key'] for r in R); print(len(n), 'events', len(R), 'stories; not four:', [k for k, v in n.items() if v != 4], 'missing:', len([k for k in X.KEYS if k not in n]))
    for r in R:
        if not r.get('old') and (f := X.faults(r)): print('  fault', r['id'], f, '|', r['text'])
    T = collections.defaultdict(list); [T[r['title'].lower()].append(r['id']) for r in R]; [print('  title twice:', t, i) for t, i in T.items() if len(i) > 1]
if __name__ == '__main__':
    R = rows(); check(R)
    if sys.argv[1:] != ['check']:
        B = {r['id']: r for r in R}; T = '\n'.join(f"{r['id']} {r['title']}: {r['text']}" for r in R)
        q = 'All the stories of a fantasy game about a mercenary fort in which somebody earns a nickname. A player sees many of them in one game. Find those that tell the same little plot or the same joke as another one: a player would say "I have read this one". The same deed, room, thing or kind of person is not enough, and four stories of one event may share its deed. Name the one that should be written anew.\n{"ids":["Cooking|merc/2","Cooking|thrall/3"],"go":"Cooking|merc/2","alike":"under 15 words","serious":1-5}\n\n' + T
        with ThreadPoolExecutor(3) as ex: Z = [x for r in ex.map(lambda _: lines(ask('You are a careful reader of game stories. Answer only with JSON lines.', q, 'medium', writes=False)[0]), range(3)) for x in r]
        X.put('across.jsonl', Z); print(len(Z), 'marks')
        for x in sorted(Z, key=lambda x: -x.get('serious', 0)):
            print(f"\n{x.get('serious')} {x.get('alike')} -> {x.get('go')}", *(f"\n   {i} {B[i]['title']}: {B[i]['text']}" for i in x.get('ids', []) if i in B))
