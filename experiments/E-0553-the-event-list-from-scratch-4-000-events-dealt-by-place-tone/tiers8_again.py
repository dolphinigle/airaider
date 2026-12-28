"""New stories where the side-by-side read found one told twice (table/tiers8/across.jsonl, 4 and 5): RUN=1 python3 tiers8_again.py [LEAST] -> again.jsonl, two candidates each, then an editor's pick into mends.json"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import tiers8 as E, guide, tiers4 as T
X = json.load(open(E.O + 'final.json')); least = int((sys.argv + ['4'])[1]); cl = lambda k: k.rstrip('+').strip(); go = []; seen = set()
def ok(k): i, _, s = k.partition('/'); return i in X and s in X[i]
for x in sorted(E.rd(E.O + 'across.jsonl'), key=lambda x: -x.get('serious', 0)):
    I = [cl(k) for k in x['ids'] if ok(cl(k))]; left = [k for k in I if k not in go]; g = cl(x['go'])
    if x.get('serious', 0) < least or len(left) < 2: continue
    new = [k for k in left if X[k.split('/')[0]][k.split('/')[1]]['new']]
    if not new: print('both old:', left); continue
    go.append(g if g in new else new[-1])
    if len(left) > 2: go += [k for k in new if k not in go][:len(left) - 2]
print(len(go), 'go'); whole = '\n'.join(f"{i}/{s} {r['title']}: {r['text']}" for i, D in X.items() for s, r in D.items() if f'{i}/{s}' not in go)
def one(g):
    q = 'Every line of this kind that stands already; none of their plots or jokes may come again, at whatever building:\n' + whole + '\n\nThese places are free. Write two different new stories for each, with a plot that is nowhere above.\n' + '\n'.join(E.CARD[k.split('/')[0]] + f'\n   FREE: {k} ({E.SAYS[k[-1]]}). Was, and is out: {X[k.split("/")[0]][k.split("/")[1]]["title"]}' for k in g) + '\n\nOne JSON line a story, nothing else:\n{"id":"n0001-2/b1","title":"...","text":"..."}'
    r, k = E.ask(guide.text() + '\n\n---\n' + T.RULES.replace("4 is the land's.", ''), q, 'medium'); print(k, 'tokens', flush=True); return E.lines(r)
with ThreadPoolExecutor(4) as ex: N = [x for r in ex.map(one, [go[k::4] for k in range(4)]) for x in r]
E.put(E.O + 'again.jsonl', N)
q = 'Every line of this kind that stands:\n' + whole + '\n\nFor each free place take the better of its two new stories: true to its room, clear at once, and with a plot or joke that is nowhere above and not in another taken one. If neither will do, write one yourself. A title is used once.\n' + '\n'.join(f"{E.CARD[k.split('/')[0]]}\n   {k} ({E.SAYS[k[-1]]})" + ''.join(f"\n      - {x['title']}: {x['text']}" for x in N if x['id'] == k) for k in go) + '\n\nOne JSON line for each place, nothing else:\n{"id":"n0001-2/b1","title":"...","text":"..."}'
r, k = E.ask(guide.text() + '\n\n---\n' + T.RULES.replace("4 is the land's.", ''), q, 'medium'); P = {x['id']: x for x in E.lines(r)}; print(k, 'tokens; without one:', [k for k in go if k not in P])
M = json.load(open(E.O + 'mends.json'))
for k in go:
    if k in P: M[k] = dict(title=P[k]['title'], text=P[k]['text']); print(k, '|', P[k]['title'], '|', P[k]['text'])
json.dump(M, open(E.O + 'mends.json', 'w'), ensure_ascii=False, indent=1)
