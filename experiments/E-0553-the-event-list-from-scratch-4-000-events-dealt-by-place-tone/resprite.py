"""The sprites of finished tables picked again from the list (pilot_all.SPRITES; sad is new, D-1103 point 2054): python3 resprite.py NAME .... Six Opus calls side by side. The last step after the _fix.py of a table: it changes NAME-final.jsonl in place."""
import json, collections, sys
from concurrent.futures import ThreadPoolExecutor
from pilot_all import SPRITES; from llm import ask, lines
P = {f: [json.loads(l) for l in open(f'table/p100/{f}-final.jsonl')] for f in sys.argv[1:]}; C = [c for L in P.values() for e in L for c in e.get('cards', [e])]; Q = [(i, c) for i, c in enumerate(C) if c['sprites']]
SYS = 'You choose sprites for the event cards of a fantasy mercenary game. Small animated figures of the player\'s own units ({A}, {B}, or "all" for the unnamed mercs or thralls) stand in front of each card\'s picture. Give each the ONE sprite that shows what that person does or feels in the main moment of the story, the moment of the concept. There are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items()) + '\nTwo people in one story usually need two different ones. Whoever is speaking talks; whoever listens is idle. An ill, wounded or worn out person rests; a sad, homesick, ashamed or disappointed one is sad. Keep the present sprite where it is still the best one.\nAnswer with one JSON line a card and nothing else: {"i": 12, "sprites": {"A": "talk", "B": "idle"}}, with exactly the same keys in "sprites" as the card has.'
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
