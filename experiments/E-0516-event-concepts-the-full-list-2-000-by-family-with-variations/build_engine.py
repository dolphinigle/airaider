# E-0516 step 6: the engine's event list, from the concepts (list/), the compiled triggers and effects (compiled/), the texts (derive/)
# and the takes' genders (takes/). python3 build_engine.py -> v5/src/engine/data/events-list.json
# Per event: id, fam, star, good, key (a guaranteed milestone's words, else absent), title, cast ({"A": "...", "B": "..."}, or "all"),
# when (conditions, each with its role), give (effects), ai (the AI's one line), texts (four {t: title, l: line}, take order), takes
# (four {A, B} genders 'm'|'f' of the cast in that take's picture, null where the take has no such figure; "only" m|f|mixed for the
# figures as a whole), tone (slice|middle|hot).
import json, glob, os, re
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', '..', 'v5', 'src', 'engine', 'data', 'events-list.json')
C = {}
for f in glob.glob(os.path.join(here, 'list', 'p*.jsonl')):
    for l in open(f, encoding='utf-8'): e = json.loads(l); C[e['id']] = e
X = {json.loads(l)['id']: json.loads(l) for l in open(os.path.join(here, 'compiled', 'events.jsonl'), encoding='utf-8')}
D, T = {}, {}
for f in glob.glob(os.path.join(here, 'derive', 'c*.jsonl')):
    for l in open(f, encoding='utf-8'): d = json.loads(l); D[d['id']] = d
for f in glob.glob(os.path.join(here, 'takes', 'c*.jsonl')):
    for l in open(f, encoding='utf-8'): d = json.loads(l); T[d['id']] = d
G = {'man': 'm', 'woman': 'f'}
def cast(c):
    roles = dict(re.findall(r'\{([AB])\}:\s*([^·]+)', c))
    return {k: v.strip() for k, v in roles.items()} if roles else 'all'
def take(t):
    fig = {f['role']: G.get(f.get('gender')) for f in t.get('figures', [])}
    gs = {G.get(f.get('gender')) for f in t.get('figures', []) if f.get('gender')}
    only = 'm' if gs == {'m'} else 'f' if gs == {'f'} else 'mixed'
    if t.get('picture', '').rstrip().endswith('Only men.'): only = 'm'
    elif t.get('picture', '').rstrip().endswith('Only women.'): only = 'f'
    elif t.get('picture', '').rstrip().endswith('Men and women.'): only = 'mixed'
    return {'A': fig.get('{A}'), 'B': fig.get('{B}'), 'only': only}
rows, miss = [], []
for i, c in C.items():
    x, d, t = X.get(i), D.get(i), T.get(i)
    if not (x and d and t) or x.get('unparsed') or x.get('ungiven'): miss.append(i); continue
    e = {'id': i, 'fam': c['family'], 'star': c['star'], 'good': c['side'] == 'good', 'title': c['title'], 'cast': cast(c['cast']),
         'when': x['when'], 'give': x['give'], 'ai': d['ai'], 'texts': [{'t': z['title'], 'l': z['line']} for z in d['texts']],
         'takes': [take(z) for z in t['takes']], 'tone': c['picture']}
    if c.get('guaranteed'): e['key'] = c['guaranteed']
    rows.append(e)
rows.sort(key=lambda e: e['id'])
json.dump(rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'events written;', len(miss), 'left out:', miss[:10], f'{os.path.getsize(out) // 1024} KB')
