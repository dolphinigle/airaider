"""A blind read of groups beside ordinary events: python3 epithets2_blind.py g01 g02 .. -> table/epithets2/blind.jsonl"""
import json, random, sys, collections
from concurrent.futures import ThreadPoolExecutor
import epithets2 as X
from llm import ask, lines
src = open('epithets2_why.py').read(); V = {}; exec(src[src.index('SYS = '):src.index('def part')], V); ROWS = ('What they were before', 'Personality', 'One thrall, by disposition', 'Two traits together', 'Their people', 'Two mercs, any mix that makes a good story')
def judge(L):  # L: dicts with title, text; the marks are added
    N = ['Old Thunder', 'the Lucky One', 'Quick Hands', 'Two Spoons']; I = [f"{n}. {r['title']}: {r['text'].replace('{nickname}', N[n % 4])}" for n, r in enumerate(L)]
    with ThreadPoolExecutor(5) as ex: [L[z['n']].update({k: z.get(k) for k in ('sense', 'gag', 'loose', 'like', 'why')}) for r in ex.map(lambda s: lines(ask(V['SYS'], V['Q'] + '\n'.join(I[s:s + 40]), 'low', writes=False)[0]), range(0, len(I), 40)) for z in r if z.get('n', -1) < len(L)]
    return L
if __name__ == '__main__':
    random.seed(9); O = [dict(c, group='ordinary') for e in map(json.loads, open('table/final/four.jsonl')) if e['row'] in ROWS for c in e['cards']]
    L = [dict(r, group=g) for g in sys.argv[1:] for r in X.picks(g)]; L += random.sample(O, min(40, len(L))); random.shuffle(L); judge(L); G = collections.defaultdict(list); [G['ordinary' if r['group'] == 'ordinary' else 'epithet'].append(r) for r in L if r.get('sense')]
    X.put('blind.jsonl', L)
    for n, R in G.items(): m = lambda k: round(sum(r[k] for r in R) / len(R), 2); print(n, len(R), 'sense', m('sense'), 'like', m('like'), 'gag', m('gag'), 'loose', m('loose'))
    for r in L:
        if r['group'] != 'ordinary' and r.get('sense') and (r['sense'] < 4 or r['gag'] or r['loose']): print(r['sense'], 'GAG' if r['gag'] else '', r['key'], r['cast'], '|', r['title'] + ':', r['text'], '|', r['why'])
