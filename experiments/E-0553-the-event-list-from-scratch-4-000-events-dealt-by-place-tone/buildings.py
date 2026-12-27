"""The buildings' v6 names in the event list (D-1103 point 2468, E-0666). finalize.py calls main() last.
A building is named by a slot, and the game shows its name by its level: levels 1 to 3 the first name, 4 to 6 the second.
  {arena}                  -> Arena | Colosseum          (the slot is the first name in small letters; table/buildings.json lists all 53)
  {beast pens|are|is}      -> are | is                   (a word that goes with the name: the first word with the first name, the second with the second)
The same small first name stands for the building in "when", "does" and "thing"; a switch has its v6 name.
Stories told anew or mended for the new buildings: table/buildings/stories.jsonl, already with slots; event lines (general, effect, does): table/buildings/lines.jsonl.
python3 buildings.py shows what is left to look at."""
import glob, json, os, re
P48 = glob.glob('../E-0648*/')[0]
def table():
    out = {}; today = [l.split('\t')[0] for l in open(P48 + 'today.tsv').read().split('\n')[1:] if l]; cur = None
    for l in open(P48 + 'tiers.txt'):
        if m := re.match(r"= (.+?) > (.+?) / (.+?) \| (.+?) \| (.+?) \|", l): cur = m[1]; out[cur] = dict(v5=m[1], first=m[2], second=m[3], what=m[4], where=m[5], tiers=[], switches={})
        elif cur and (m := re.match(r'[1-6] (.+?) \|', l)): out[cur]['tiers'].append(m[1])
    for l in open(P48 + 'upgrades.txt'):
        if l.startswith('= '): cur = l[2:].strip()
        elif '|' in l and l[0] != '#':
            p = [x.strip() for x in l.split('|')]
            if p[0] != 'gold': out[cur]['switches'][p[1]] = p[1] if p[2] == '=' else p[2]
    assert set(out) == set(today) and all(len(b['tiers']) == 6 for b in out.values()), set(out) ^ set(today); return out
if not os.path.exists('table/buildings.json'): json.dump(list(table().values()), open('table/buildings.json', 'w'), ensure_ascii=False, indent=1)
B = {b['v5']: b for b in json.load(open('table/buildings.json'))}; key = lambda v5: B[v5]['first'].lower(); LOW = {v.lower(): v for v in B}; K = {key(v): b for v, b in B.items()}
OTHER = {'Carpets': 'Fine Carpets', 'Glassware': 'Glass Retorts', 'Copying': 'Copy Desks', 'Blasting': 'Blasting Charges', 'Feeding': 'Feeding Time', 'Fertilizing': 'Manure Carts', 'Iron Tools': 'Iron Chisels'}
NAME = re.compile(r"(?<![A-Za-z'’])(" + '|'.join(re.escape(v) for v in sorted(B, key=len, reverse=True)) + r")(?![A-Za-z])")
SLOT = re.compile(r'\{(' + '|'.join(map(re.escape, K)) + r')(?:\|([^|{}]*)\|([^|{}]*))?\}')
def show(t, second=False):  # the text as the player reads it
    return SLOT.sub(lambda m: (m[2 + second] if m[2] is not None else K[m[1]]['second' if second else 'first']), t)
def both(t): return SLOT.sub(lambda m: f"[{m[2]}/{m[3]}]" if m[2] is not None else f"[{K[m[1]]['first']}/{K[m[1]]['second']}]", t)
def slots(t, only=None): return NAME.sub(lambda m: '{%s}' % key(m[1]) if only is None or m[1] in only else m[1], t)
def linked(e):
    L = {LOW[x] for w in e.get('when', []) + e.get('does', []) for x in [w.get('b') if w['t'] == 'switch' else w.get('is') if w['t'] in ('job', 'building', 'opens', 'output') else None] if x in LOW}
    t = (e.get('thing') or '').split(':')[0]; return L | ({t} if t in B and not e['row'].startswith(('What they were', 'A merc joins')) else set())
def ours(e, L, t):  # which capital names in a story are our building
    out = set(L)
    for m in NAME.finditer(t):
        before = t[:m.start()].rstrip().split(' ')[-3:]
        if 'our' in [w.lower().strip(',.') for w in before] or e.get('row', '').startswith(('Winter', 'Spring', 'The first autumn', 'The season')): out.add(m[1])
    return out
def switch(v5, s):
    s = 'Altar Fire' if (v5, s.lower()) == ('Shrine', 'incense') else OTHER.get(s, s); return next((n for o, n in B[v5]['switches'].items() if o.lower() == s.lower()), None)
def event(e, left):
    L = linked(e); e = dict(e)
    if e.get('row') != 'A building grows a step':
        for c in e.get('cards') or [e]:
            o = ours(e, L, c['text']); c['text'] = slots(c['text'], o); c['title'] = slots(c['title'], o)
            for f in ('title', 'text'):
                if (m := NAME.search(c[f])) and f == 'text': left.append((e['id'], f, m[1], c[f]))
    for f in ('general', 'needs', 'effect'):
        if e.get(f): e[f] = slots(e[f])
    for w in e.get('when', []) + e.get('does', []):
        if w['t'] == 'switch':
            v = LOW[w['b']]; n = switch(v, w['is']); old = OTHER.get(w['is'], w['is'])
            if not n: left.append((e['id'], 'switch', w['b'], w['is'])); continue
            if e.get('needs') and n != w['is']:
                a = re.sub(re.escape(w['is']), n, e['needs'], flags=re.I); a = a if a != e['needs'] else re.sub(re.escape(old), n, a, flags=re.I)
                if a == e['needs']: left.append((e['id'], 'needs', w['is'], e['needs']))
                e['needs'] = a
            w.update(b=key(v), **{'is': n})
        elif w['t'] in ('job', 'building', 'opens', 'output') and w['is'] in LOW: w['is'] = key(LOW[w['is']])
    if L and e.get('thing'):
        t, _, s = e['thing'].partition(': ')
        if t in B: n = switch(t, s) if s else ''; s and not n and left.append((e['id'], 'thing', e['thing'], '')); e['thing'] = B[t]['first'] + (': ' + (n or s) if s else '')
    return e
def main():
    left = []; done = 0; N = {}
    for f in sorted(glob.glob('table/buildings/stories.jsonl')):
        for r in map(json.loads, open(f)): assert r['id'] not in N, r['id']; N[r['id']] = r
    LN = {r['id']: r for r in map(json.loads, open('table/buildings/lines.jsonl'))} if os.path.exists('table/buildings/lines.jsonl') else {}
    STEP2 = {r['id'][:5]: r for r in map(json.loads, open('table/buildings/steps2.jsonl'))} if os.path.exists('table/buildings/steps2.jsonl') else {}  # a building reaching tier 2: the first deal had left it out
    for name in ('four', 'one', 'fame'):
        p = f'table/final/{name}.jsonl'; out = []
        for e in map(json.loads, open(p)):
            for k, c in enumerate(e.get('cards') or [e], 1): c['_'] = c['text']
            e = event(e, left)
            for k, c in enumerate(e.get('cards') or [e], 1):
                r = N.get(f"{e['id']}-{k}"); was = c.pop('_')
                if r: assert r['was'] == was, (r['id'], was); c.update({x: r[x] for x in ('title', 'text', 'sprites', 'to') if x in r}); done += 1
            if e['id'] in LN: e.update({x: v for x, v in LN[e['id']].items() if x not in ('id', 'why')})
            if 'needs' in LN.get(e['id'], {}):  # the parts follow the words
                w = e.setdefault('when', [])
                for t, say in (('captives_in_training', 'captives in training'), ('have_thralls', 'at least one thrall')):
                    if say in e['needs'] and not any(p['t'] == t for p in w): w.append({'t': t})
                    if say not in e['needs']: w[:] = [p for p in w if p['t'] != t]
            if e['id'] in STEP2: r = STEP2[e['id']]; e['cards'].append({**{x: v for x, v in e['cards'][0].items() if x not in ('title', 'text', 'sprites', 'to', 'src')}, 'src': 'steps2', **{x: r[x] for x in ('title', 'text', 'sprites', 'to')}})
            out.append(e)
        open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in out))
    assert done == len(N), (done, len(N)); print(done, 'stories told anew or mended for the new buildings;', len(left), 'names left as they are (raw/buildings-left.txt)'); open('raw/buildings-left.txt', 'w').write('\n'.join(map(str, left)))
if __name__ == '__main__':
    F = [json.loads(l) for n in ('four', 'one', 'fame') for l in open(f'table/final/{n}.jsonl')]; print(sum(bool(SLOT.search(c['text'] + c['title'])) for e in F for c in e.get('cards') or [e]), 'stories with a slot')
