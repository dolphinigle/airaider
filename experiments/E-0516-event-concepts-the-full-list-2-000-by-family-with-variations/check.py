# E-0516: check every concept in list/*.jsonl against the brief's machine-checkable rules; print counts and problems.
import json, glob, collections, re, sys
FAMS = ['The company: mood and work','One unit','Pairs and relationships','Mercs and thralls','Gifts by story','Buildings, seasons and biomes','Needs','Items and potions','Factions','Quests','Unknowns and recruits']
ROWS = set(range(1, 21)) | {22, 23, 24, 28, 31, 32, 33, 34, 36, 37, 38}
BAD = [r'\bboth (at|on|in)\b', r'at one building', r'gender', r'\binjur', r'epithet', r'orientation', r'answer']
ev, probs = [], []
for p in sorted(glob.glob('list/p*.jsonl')):
    for n, l in enumerate(open(p, encoding='utf-8'), 1):
        if not l.strip(): continue
        try: e = json.loads(l)
        except Exception as x: probs.append(f'{p}:{n} bad json'); continue
        e['_p'] = p; ev.append(e)
ids = collections.Counter(e.get('id') for e in ev)
byid = {e.get('id'): e for e in ev}
titles = collections.Counter((e.get('family'), e.get('title')) for e in ev)
for e in ev:
    i = e.get('id')
    if ids[i] > 1: probs.append(f'{i} duplicate id')
    if e.get('family') not in FAMS: probs.append(f'{i} family {e.get("family")!r}')
    if e.get('star') not in (1,2,3,4,5): probs.append(f'{i} star')
    if e.get('side') not in ('good','bad'): probs.append(f'{i} side')
    if e.get('picture') not in ('slice','middle','hot'): probs.append(f'{i} picture {e.get("picture")!r}')
    t = e.get('triggers') or []
    if len(t) > 3: probs.append(f'{i} {len(t)} triggers')
    if not e.get('effects'): probs.append(f'{i} no effects')
    for f in e.get('effects') or []:
        if f.get('row') not in ROWS: probs.append(f'{i} row {f.get("row")}')
    if not e.get('moment'): probs.append(f'{i} no moment')
    v = e.get('variant_of')
    if v and v not in byid: probs.append(f'{i} variant_of {v} missing')
    if v and e.get('variant') not in ('trigger','rung','mirror'): probs.append(f'{i} variant {e.get("variant")!r}')
    if titles[(e.get('family'), e.get('title'))] > 1: probs.append(f'{i} duplicate title {e.get("title")!r}')
    txt = ' '.join(t).lower()
    for b in BAD:
        if re.search(b, txt): probs.append(f'{i} trigger {b}: {t}')
print(len(ev), 'concepts;', len(probs), 'problems')
for x in probs[:int(sys.argv[1]) if len(sys.argv) > 1 else 40]: print(' ', x)
g = collections.OrderedDict((f, collections.Counter()) for f in FAMS)
for e in ev:
    if e.get('family') in g: g[e['family']][e['star']] += 1
for f, c in g.items(): print(f'  {f[:32]:32}', [c[s] for s in range(1, 6)], sum(c.values()))
print('  by star', [sum(1 for e in ev if e.get('star') == s) for s in range(1, 6)])
print('  variations', sum(1 for e in ev if e.get('variant_of')), collections.Counter(e.get('variant') for e in ev if e.get('variant_of')))
print('  good', round(100*sum(e.get('side')=='good' for e in ev)/max(1,len(ev))), '%; pictures', collections.Counter(e.get('picture') for e in ev), '; guaranteed', sum(1 for e in ev if e.get('guaranteed')))
