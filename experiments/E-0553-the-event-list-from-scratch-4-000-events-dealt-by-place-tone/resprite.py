"""The sprites of the four-variant pilot picked again from the new list (pilot_all.SPRITES: talk, angry, surprised). Six Opus calls side by side. The last step after four_fix.py and ones_fix.py: it changes four-final.jsonl and ones-final.jsonl in place."""
import json, collections, sys
from concurrent.futures import ThreadPoolExecutor
from pilot_all import SPRITES; from llm import ask, lines
P = {f: [json.loads(l) for l in open(f'table/p100/{f}-final.jsonl')] for f in ('four', 'ones')}; C = [c for e in P['four'] for c in e['cards']] + P['ones']; Q = [(i, c) for i, c in enumerate(C) if c['sprites']]
SYS = 'You choose sprites for the event cards of a fantasy mercenary game. Small animated figures of the player\'s own units ({A}, {B}, or "all" for the unnamed mercs or thralls) stand in front of each card\'s picture. Give each the ONE sprite that shows what that person does or feels in the main moment of the story, the moment of the concept. There are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items()) + '\nTwo people in one story usually need two different ones. Whoever is speaking talks; whoever listens is idle. A sad, ill or wounded person rests. Keep the present sprite where it is still the best one; "serious" and "hurt" are gone.\nAnswer with one JSON line a card and nothing else: {"i": 12, "sprites": {"A": "talk", "B": "idle"}}, with exactly the same keys in "sprites" as the card has.'
def one(k):
    q = Q[k::6]; t, n = ask(SYS, '\n'.join(json.dumps(dict(i=i, title=c['title'], text=c['text'], concept=c['concept'], sprites=c['sprites']), ensure_ascii=False) for i, c in q), effort='low', writes=False); return lines(t), n
R = {}; N = 0
with ThreadPoolExecutor(6) as X:
    for r, n in X.map(one, range(6)): N += n; R.update({x['i']: x['sprites'] for x in r})
was = collections.Counter(v for _, c in Q for v in c['sprites'].values()); bad = [i for i, c in Q if set(R.get(i, {})) != set(c['sprites']) or set(R[i].values()) - set(SPRITES)]; print('bad', bad); move = collections.Counter()
for i, c in Q:
    if i in bad: continue
    for k in c['sprites']: move[c['sprites'][k], R[i][k]] += 1
    c['sprites'] = {k: R[i][k] for k in c['sprites']}
for f, L in P.items(): open(f'table/p100/{f}-final.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
print(N, 'tokens'); print('was', was); print('now', collections.Counter(v for _, c in Q for v in c['sprites'].values())); print({f'{a}>{b}': n for (a, b), n in move.most_common() if a != b})
import random; random.seed(5)
for i, c in random.sample(Q, 24): print(c['sprites'], c['title'], '|', c['text'][:210])
