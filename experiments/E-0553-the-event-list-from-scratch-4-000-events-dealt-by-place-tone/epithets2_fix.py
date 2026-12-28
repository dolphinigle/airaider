"""Weak stories (blind.jsonl) and repeats (across.jsonl) written anew, two candidates each, the better one by a blind read; too long ones trimmed -> table/epithets2/mends.json. RUN=1 python3 epithets2_fix.py [weak] (weak: only blind.jsonl's)"""
import collections, json, re, sys
from concurrent.futures import ThreadPoolExecutor
import epithets as E, epithets2 as X, epithets2_across as C, epithets2_blind as B, guide
from llm import ask, lines
KEEP = {r['key'] for f in ('pt', 'pm', 'yrs', 'p5', 'p6') for r in X.rd(f'{X.O}{f}-pick.jsonl')}; NAME = r'Old Thunder|Lucky One|Quick Hands|Two Spoons|nickname'
CAST = {1: 'only men are in it', 2: 'only women are in it', 3: '{A} is a man, and a woman has a part, plainly a woman by a word for her or she/her', 4: '{A} is a woman, and a man has a part, plainly a man by a word for him or he/him'}
R = C.rows(); D = {r['id']: r for r in R}; free = lambda i: i in D and not D[i].get('old') and D[i]['key'] not in KEEP; W = {}
for r in X.rd(X.O + 'blind.jsonl'):
    i = f"{r.get('key')}/{r.get('cast')}"
    if free(i) and D[i]['text'] == r['text'] and r.get('sense') and (r['sense'] < 3 or r['sense'] == 3 and not re.search(NAME, r['why'] or '') or r.get('gag') or r.get('loose')): W[i] = r['why'] or 'weak'
Z = [] if 'weak' in sys.argv else [x for x in X.rd(X.O + 'across.jsonl') if len(set(x.get('ids', []))) > 1]
for x in sorted(Z, key=lambda x: -x.get('serious', 0)):
    I = [i for i in dict.fromkeys(x['ids']) if i in D and i not in W]
    if x.get('serious', 0) < 4 or len(I) < 2: continue
    for i in sorted((i for i in I if free(i)), key=lambda i: i != x.get('go'))[:len(I) - 1]: W[i] = 'told already elsewhere: ' + x['alike']
PLOTS = sorted({x['alike'] for x in X.rd(X.O + 'across.jsonl') if x.get('serious', 0) >= 4}); K = sorted(W, key=lambda i: X.KEYS.index(D[i]['key'])); print(len(K), 'anew', sum('told already' in v for v in W.values()), 'of them repeats', flush=True)
def anew(P):
    base = {D[i]['key'].split('|')[0] for i in P}
    q = 'Little plots that are told already somewhere, so never again:\n' + '\n'.join('- ' + p for p in PLOTS) + '\n\nWhat stands for the same deeds, never their moments again:\n' + '\n'.join(f"{r['id']} {r['title']}: {r['text']}" for r in R if r['key'].split('|')[0] in base and r['id'] not in W) + '\n\nFor each line below write TWO new stories for that one variant, each with its own idea. They are plain, true to life and easy to understand in one reading.\nOne JSON line a story: {"id":"Cooking|merc/2","title":"...","text":"..."}\n\n' + '\n\n'.join(f"{i} [{CAST[D[i]['cast']]}]: {X.event(D[i]['key'])}\n   the old one is out ({D[i]['title']}): {W[i]}" for i in P)
    return [x for x in lines(ask(guide.text() + '\n\n---\n' + X.RULES, q, 'medium')[0]) if x.get('id') in W]
def trim(P):
    q = 'Mend these stories; change nothing else. Too long: cut words until 32 to 39 stand, and keep who {A} is, the deed and the end. "cast": change one person as asked, or leave the story word for word if it is right already. Title twice: give another title of two to five words that says what happened.\nOne JSON line a story: {"id":"Cooking|merc/2","title":"...","text":"..."}\n\n' + '\n\n'.join(f"{i} [{CAST[r['cast']]}] {r['title']}: {r['text']}\n   FAULTS: {f}" for i, r, f in P)
    return [x for x in lines(ask(guide.text() + '\n\n---\n' + X.RULES, q, 'low')[0]) if x.get('id') in D]
M = json.load(open(X.O + 'mends.json')); save = lambda: json.dump(M, open(X.O + 'mends.json', 'w'), ensure_ascii=False, indent=1); cut = lambda L, n: [L[i:i + n] for i in range(0, len(L), n)]
with ThreadPoolExecutor(5) as ex: N = [dict(x, key=D[x['id']]['key'], cast=D[x['id']]['cast']) for r in ex.map(anew, cut(K, 24)) for x in r]
print(len(N), 'candidates', flush=True); B.judge(N); G = collections.defaultdict(list); [G[x['id']].append(x) for x in N]
for i, L in G.items():
    b = max(L, key=lambda x: (not x.get('gag'), x.get('sense') or 0, not [f for f in X.faults(x) if 'words' not in f], x.get('like') or 0)); D[i].update(title=b['title'], text=b['text'], sense=b.get('sense'), gag=b.get('gag'), why=b.get('why')); M[i] = dict(title=b['title'], text=b['text'])
save(); T = collections.Counter(r['title'].lower() for r in R); seen = set(); P = []
for r in R:
    t = r['title'].lower(); f = [] if r.get('old') or not free(r['id']) else X.faults(r)
    if T[t] > 1 and t in seen and free(r['id']): f = f + ['title twice']
    seen.add(t)
    if f: P.append((r['id'], r, f))
print(len(P), 'to trim', flush=True)
with ThreadPoolExecutor(5) as ex: [M.__setitem__(x['id'], dict(title=x['title'], text=x['text'])) for r in ex.map(trim, cut(P, 24)) for x in r if '{A}' in x['text'] and '{nickname}' in x['text']]
save(); X.put('anew.jsonl', [dict(id=i, **{k: D[i].get(k) for k in ('key', 'cast', 'sense', 'gag', 'why')}, **M[i]) for i in G]); S = [D[i].get('sense') or 0 for i in G]; print('new ones: sense', round(sum(S) / len(S), 2), 'still 3 or less', sum(s <= 3 for s in S), 'gag', sum(bool(D[i].get('gag')) for i in G)); C.check(C.rows())
