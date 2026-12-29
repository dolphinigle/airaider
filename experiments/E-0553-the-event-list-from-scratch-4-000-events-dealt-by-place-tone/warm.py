"""The fourth art mood, heartwarming (D-1103 point 3836), over the stories without a picture (men only, women only).
RUN=1 python3 warm.py tag    fresh Opus readers (low), 120 stories each -> table/art/warm/NNN.json {id: 0|1|2}; goes on after a stop      python3 warm.py count [N examples]"""
import collections, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, bodies
from llm import ask, lines
O = 'table/art/warm/'; N = 120
def drawn():  # the stories that have a picture, all variants
    D = json.load(open('table/art/drawn.json')); return [(i, e, c, None) for e in A.everything() for k, c in enumerate(e.get('cards') or [e], 1) for i in [f"{e['id']}-{k}"] if i in D]
def stories():  # [(id, event, card, plan or None)] of variant 1 and 2 without a picture
    D = json.load(open('table/art/drawn.json')); P = bodies.rows(); M = {r['id']: r for f in ('men', 'new-men', 'extra') for r in A.load(f'table/art/men/{f}.jsonl')}
    return [(i, e, c, M.get(i) or (P[i][1] if i in P else None)) for e in A.everything() for k, c in enumerate(e.get('cards') or [e], 1) for i in [f"{e['id']}-{k}"] if c.get('v') in (1, 2) and i not in D]
ASK = '''Below are small stories from the newspaper of a mercenary company in a fantasy game. Each gets one picture. A new mood for the pictures is "heartwarming": the player looks at it and feels warm inside, because people are close or good to each other: comfort, kindness, gratitude, friendship, family, a reunion, tenderness, somebody taken care of, an animal loved, being welcome.
Judge every story:
2 = this is what the story is about. Its best picture is a heartwarming one.
1 = the story is about something else (a joke, work, a win), but it holds a real moment of closeness or kindness that a picture could show truthfully.
0 = everything else: funny, tense, proud, sad, cruel, hot, or simply an ordinary day. Kindness to a thrall counts like any other; cruelty never does. A cheerful scene alone is 0, a gift given as payment too.
Answer only with the stories that are 2 or 1, one JSON line for each number, nothing else: {"2":["id","id"]} and {"1":["id"]}

'''
def tag(S=None, pre=''):
    S = S or stories(); G = [S[i::(len(S) + N - 1) // N] for i in range((len(S) + N - 1) // N)]; json.dump([i for i, *_ in S], open(O + pre + 'ids.json', 'w'))
    def go(k):
        f = f'{O}{pre}{k:03d}.json'
        if os.path.exists(f): return
        T = {}; [T.update({i: int(v) for i in ids}) for x in lines(ask('You sort small stories. Answer only with JSON lines.', ASK + '\n'.join(f"{i} | {c['title']}: {c['text']}" for i, e, c, _ in G[k]), 'low', 600, writes=False)[0]) for v, ids in x.items()]
        ok = {i for i, *_ in G[k]}; json.dump({i: v for i, v in T.items() if i in ok}, open(f, 'w')); print(k, len(G[k]), collections.Counter(T.values()), len(set(T) - ok) or '', flush=True)
    with ThreadPoolExecutor(6) as ex: list(ex.map(go, range(len(G))))
def tags(): return {i: v for f in sorted(os.listdir(O)) if f[-8:-5].isdigit() for i, v in json.load(open(O + f)).items()}
def count(n=0):
    T = tags(); S = stories(); C = collections.Counter
    for v in (1, 2):
        L = [x for x in S if x[2]['v'] == v]; print({1: 'men only', 2: 'women only'}[v], len(L), 'stories', dict(C(T.get(i, 0) for i, *_ in L)), 'plans now', dict(C((p or {}).get('tone') for *_, p in L)), 'the 2s now', dict(C((p or {}).get('tone') for i, _, _, p in L if T.get(i) == 2)))
        print('   by star', {s: f"{sum(T.get(i) == 2 for i, e, *_ in L if e.get('star') == s)}/{sum(e.get('star') == s for _, e, *_ in L)}" for s in (1, 2, 3, 4, 5)})
    random.seed(9)
    for t in (2, 1): [print(t, i, (p or {}).get('tone'), '|', (p or {}).get('mood'), '|', c['title'] + ':', c['text']) for i, e, c, p in random.sample([x for x in S if T.get(x[0]) == t], n)]
def report():
    """shares by star, in stories, drawn and not; then the 1★ events by how many of their stories are heartwarming, and by row"""
    T = tags(); D = [x for x in drawn() if x[1]['id'][0] == 'e']; S = [x for x in stories() if x[1]['id'][0] == 'e']; seen = set(json.load(open(O + 'ids.json'))) | set(json.load(open(O + 'drawn-ids.json'))); assert all(x[0] in seen for x in D + S)
    def line(n, L): t = [T.get(x[0], 0) for x in L]; print(f"{n:34} {len(L):6} stories | heartwarming {t.count(2):5} {t.count(2) / max(1, len(L)):6.1%} | could be {t.count(1):5} {t.count(1) / max(1, len(L)):6.1%}")
    for name, L in (('drawn: mixed', [x for x in D if x[2]['v'] in (3, 4)]), ('drawn: men or women only', [x for x in D if x[2]['v'] in (1, 2)]), ('not drawn: men only', [x for x in S if x[2]['v'] == 1]), ('not drawn: women only', [x for x in S if x[2]['v'] == 2])):
        line(name, L); [line(f'   {s}★', [x for x in L if x[1]['star'] == s]) for s in (1, 2, 3, 4, 5)]
    E = collections.defaultdict(dict); [E[x[1]['id']].update({x[2]['v']: T.get(x[0], 0)}) for x in D + S]; ev = {e['id']: e for _, e, *_ in D + S}
    for s in (1, 2, 3, 4, 5):
        L = [v for i, v in E.items() if ev[i]['star'] == s]; print(f"{s}★ {len(L)} events: at least two of four stories heartwarming {sum(list(v.values()).count(2) >= 2 for v in L)}, at least one {sum(2 in v.values() for v in L)}, one that could be {sum(max(v.values()) == 1 for v in L)}; the good ones {sum(ev[i]['side'] == 'good' for i in E if ev[i]['star'] == s)}")
    R = collections.defaultdict(list); [R[ev[i]['row']].append(2 in v.values()) for i, v in E.items() if ev[i]['star'] == 1]; [print(f'   1★ {len(L):5} {sum(L) / len(L):5.0%} {r}') for r, L in sorted(R.items(), key=lambda x: -len(x[1]))[:22]]
    n = [x for x in drawn() if x[1]['id'][0] != 'e']; line('news and fame, drawn', n)
if __name__ == '__main__': report() if sys.argv[1] == 'report' else tag() if sys.argv[1] == 'tag' else tag(drawn(), 'drawn-') if sys.argv[1] == 'tagdrawn' else count(int((sys.argv + ['0'])[2]))
