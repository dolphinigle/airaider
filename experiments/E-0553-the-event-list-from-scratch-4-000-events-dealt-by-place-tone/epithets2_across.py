"""The read over ALL epithet events for the same joke or the same title twice. RUN=1 python3 epithets2_across.py -> table/epithets2/across.jsonl; `python3 epithets2_across.py check` = only what code can see (counts, faults, double titles)."""
import collections, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import epithets as E, epithets2 as X
from llm import ask, lines
def rows():
    G = ['pt', 'pm', 'yrs', 'p5'] + [n for n in (f'g{i:02d}' for i in range(1, 99)) if os.path.exists(f'{X.O}{n}-pick.jsonl')]
    R = [dict(r, id=f"{r['key']}/{r['cast']}") for g in G for r in X.picks(g)]; seen = {r['key'] for r in R}
    for k, v in X.DONE.items():
        if k not in seen: R += [dict(key=k, cast=c['v'], id=f"{k}/{c['v']}", title=c['title'], text=c['text'], old=1) for c in v]
    return R
def check(R):
    n = collections.Counter(r['key'] for r in R); print(len(n), 'events', len(R), 'stories; not four:', [k for k, v in n.items() if v != 4], 'missing:', len([k for k in X.KEYS if k not in n]))
    for r in R:
        if not r.get('old') and (f := X.faults(r)): print('  fault', r['id'], f, '|', r['text'])
    T = collections.defaultdict(list); [T[r['title'].lower()].append(r['id']) for r in R]; [print('  title twice:', t, i) for t, i in T.items() if len(i) > 1]
def mend(R):  # too long, a man or woman missing, a repeat or a double title -> table/epithets2/mends.json (hand mends there win)
    import guide; p = X.O + 'mends.json'; M = json.load(open(p)); B = {r['id']: r for r in R}; W = collections.defaultdict(list)
    for r in R:
        if r.get('old'): continue
        for f in X.faults(r): W[r['id']].append({'cast': 'variant %d: %s' % (r['cast'], {1: 'only men may be in it', 2: 'only women may be in it', 3: '{A} is a man, and a woman must have a part, said by her word or by she/her', 4: '{A} is a woman, and a man must have a part, said by his word or by he/him'}[r['cast']])}.get(f, f + ' (at most 40)' if 'words' in f else f))
    keep = {r['id'] for r in R if r.get('old')} | {f"{r['key']}/{r['cast']}" for g in ('pt', 'pm', 'yrs', 'p5') for r in X.picks(g)} | {'Once Upon a Time|thrall/4', 'Sea Legs|merc/4', 'Mining|merc/4', 'lazy|thrall/3', 'northerner|thrall/3'}  # accepted, or its picture is drawn
    Z = [x for x in map(json.loads, open(X.O + 'across.jsonl')) if len([i for i in x.get('ids', []) if i in B]) > 1]; n = collections.Counter(frozenset(x['ids']) for x in Z); new = {}
    for x in sorted(Z, key=lambda x: (-n[frozenset(x['ids'])], -x.get('serious', 0))):
        I = [i for i in x['ids'] if i in B and i not in new]
        if x.get('serious', 0) < 4 and n[frozenset(x['ids'])] < 2 or len(I) < 2: continue
        for g in sorted(I, key=lambda i: (i in keep, i != x.get('go')))[:len(I) - 1]:
            if g not in keep: new[g] = x['alike']
    for g in new: W.pop(g, None)
    def anew(N):
        q = 'All the stories that stand, so that you tell none of them again:\n' + '\n'.join(f"{r['title']}: {r['text']}" for r in R if r['id'] not in new) + '\n\nEach event below needs ONE new story for one variant (1 only men, 2 only women, 3 {A} a man and a woman has a part, 4 {A} a woman and a man has a part). Its old story told the same joke as another one, so think of something quite different, as good or better: its own idea from this deed and these people. 30 to 40 words, never more.\nOne JSON line a story: {"id":"Cooking|merc/2","title":"...","text":"..."}\n\n' + '\n\n'.join(f"{k}: {X.event(B[k]['key'])}\n   gone, because of: {new[k]}" for k in N)
        return lines(ask(guide.text() + '\n\n---\n' + X.RULES, q, 'medium')[0])
    K = list(W); G = list(new); print(len(K), 'to mend,', len(G), 'anew')
    def one(n):
        q = 'Mend these stories. After each stand its faults. Too long: cut words, never the joke, who {A} is or the deed; 32 to 39 words is best. A fault about men and women: change one person, or leave the story word for word if it is right already. Keep {A} and {nickname}, each as the rules say, and the title when it still fits.\nOne JSON line a story: {"id":"Cooking|merc/2","title":"...","text":"..."}\n\n' + '\n\n'.join(f"{k} (event: {X.event(B[k]['key'])}) {B[k]['title']}: {B[k]['text']}\n   FAULTS: {'; '.join(W[k])}" for k in K[n::N])
        return lines(ask(guide.text() + '\n\n---\n' + X.RULES, q, 'low')[0])
    N = -(-len(K) // 30)
    with ThreadPoolExecutor(5) as ex: J = [ex.submit(anew, G[k::3]) for k in range(3)] + [ex.submit(one, k) for k in range(N)]; Z = [x for j in J for x in j.result() if x.get('id') in W or x.get('id') in new]; json.dump(new, open(X.O + 'anew.json', 'w'), ensure_ascii=False, indent=1)
    for x in Z: M[x['id']] = dict(title=x['title'], text=x['text'])
    json.dump(M, open(p, 'w'), ensure_ascii=False, indent=1); print(len(Z), 'mended')
if __name__ == '__main__' and sys.argv[1:] == ['mend']: mend(rows()); check(rows())
elif __name__ == '__main__':
    R = rows(); check(R)
    if sys.argv[1:] != ['check']:
        B = {r['id']: r for r in R}; T = '\n'.join(f"{r['id']} {r['title']}: {r['text']}" for r in R)
        q = 'All the stories of a fantasy game about a mercenary fort in which somebody earns a nickname. A player sees many of them in one game. Find those that tell the same little plot or the same joke as another one: a player would say "I have read this one". The same deed, room, thing or kind of person is not enough, and four stories of one event may share its deed. Name the one that should be written anew.\n{"ids":["Cooking|merc/2","Cooking|thrall/3"],"go":"Cooking|merc/2","alike":"under 15 words","serious":1-5}\n\n' + T
        with ThreadPoolExecutor(3) as ex: Z = [x for r in ex.map(lambda _: lines(ask('You are a careful reader of game stories. Answer only with JSON lines.', q, 'medium', writes=False)[0]), range(3)) for x in r]
        X.put('across.jsonl', Z); print(len(Z), 'marks')
        for x in sorted(Z, key=lambda x: -x.get('serious', 0)):
            print(f"\n{x.get('serious')} {x.get('alike')} -> {x.get('go')}", *(f"\n   {i} {B[i]['title']}: {B[i]['text']}" for i in x.get('ids', []) if i in B))
