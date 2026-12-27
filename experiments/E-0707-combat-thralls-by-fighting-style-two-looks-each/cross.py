"""E-0707: the repeat read over one gender (unit-art section 9, the way of E-0564 gender_read.py), after its nine tables are written: Opus low reads by fighting style (mercs and thralls together), then by archetype (all thralls). Only the new looks are ever the one to change.
  python3 cross.py man|woman read [ROUND]  -> raw/cross-GEN[-ROUND].json; tables/TABLE/redo-notes.json (a person) and mend.json (an outfit only); with ROUND 2 only pairs that touch a look changed since round 1
  python3 cross.py man|woman count         -> code only: one style's archetype in more than 3 races among the thralls, a weapon variant or old life that comes back, names or sentences twice
Then for each table: combat.py redo TABLE, combat.py mend TABLE (fix.sh GEN)."""
import glob, json, os, re, sys, concurrent.futures as cf
from collections import Counter, defaultdict
GEN = sys.argv[1]; WHAT = sys.argv[2]; ROUND = sys.argv[3] if len(sys.argv) > 3 else ''
a = sys.argv; sys.argv = ['combat.py', 'x', f'elf-{GEN}']; import combat as C; U = C.U; SYS = re.search(r"SYS = \((.*?)\)\ndef read", open(C.E + '/gender_read.py').read(), re.S).group(1); SYS = eval('(' + SYS + ')')
R = []
for t in C.TABLES:
    if not t.endswith('-' + GEN): continue
    for x in C.old(t): R.append(x | {'race': t.split('-')[0], 'key': f'{t.split("-")[0]}/{x["id"]}', 'new': 0, 'style': C.style(t, x) or (x['group'] if 'fighting style' in x['job'] else '')})
    for x in C.new(t): R.append(x | {'race': t.split('-')[0], 'key': f'{t.split("-")[0]}/{x["id"]}', 'new': 1, 'style': C.BACK[x['group']]})
BY = {x['key']: x for x in R}
def line(x): return f'{x["key"]}{" NEW" if x["new"] else ""} | {x["archetypeFamily"]} | {x["twist"]} | {("before: " + x["before"]) if x.get("before") else "mercenary"} | {x["body"]} | {x["face"][:150]} | {x["clothingFamily"] or "rags"}: {x["clothes"][:170]} | {x["variant"]}'
def chunks(L, field, size=230):
    g = defaultdict(list); [g[x[field]].append(x) for x in L]; out, cur = [], []
    for k in g:
        if cur and len(cur) + len(g[k]) > size: out.append(cur); cur = []
        cur = cur + g[k]
    return out + [cur]
def read(a):
    n, what, b = a; msg = f'Sorted by {what}; compare inside each {what} first. Only pairs with at least one look marked NEW count, and only a NEW look can be the one to change.\n' + '\n'.join(line(x) for x in b) + '\n\nA person is also a repeat when two thralls share the same old life in the same fighting style. Reply with one JSON object per repeat, each on ONE line: {"change": the key of the NEW look to change, "like": the key it repeats, "what": "person" or "outfit", "why": up to 20 words}. Then one last line: END'
    def go():
        txt, tok = U.ask(SYS, msg, effort='low'); assert 'END' in txt[-200:], 'no END'; f = lambda k: str(k).replace(' NEW', '').strip(); L = [x | {'change': f(x.get('change')), 'like': f(x.get('like'))} for x in U.P_lines(txt)]; return [x for x in L if x['change'] in BY and x['like'] in BY and x['change'] != x['like']]
    r = U.tries(go, f'{GEN} {what} {n}'); print(f'  {len(b)} looks, {len(r)} repeats', flush=True); return r
def count():
    N = [x for x in R if x['kind'] == 'thrall' and x['style']]; g = defaultdict(set); [g[x['style'], x['archetypeFamily']].add(x['race']) for x in N]; print('one archetype of a style in more than 3 races:', [(k, sorted(v)) for k, v in g.items() if len(v) > 3])
    v = defaultdict(list); [v[x['variant'].lower()].append(x['key']) for x in N]; print('one weapon more than twice:', {k: x for k, x in v.items() if len(x) > 2})
    for f in ('name', 'twist', 'before', 'clothes', 'face'): c = defaultdict(list); [c[x[f].lower()].append(x['key']) for x in R if x.get(f)]; print(f, 'twice:', {k[:70]: x for k, x in c.items() if len(x) > 1 and any(BY[y]['new'] for y in x)})
    w = Counter(m for x in N if x['new'] for m in set(re.findall(r'[a-z\'-]{4,}', x['before'].lower()))); print('words of the old lives:', w.most_common(40))
if __name__ == '__main__':
    print(len(R), 'looks', sum(x['new'] for x in R), 'new'); count()
    if WHAT == 'read':
        F_ = f'{C.ME}/raw/cross-{GEN}{"-" + ROUND if ROUND else ""}.json'; snap = f'{C.ME}/raw/cross-{GEN}-rows.json'; was = json.load(open(snap)) if ROUND else {}
        W = [(n, 'fighting style', b) for n, b in enumerate(chunks([x for x in R if x['style']], 'style'))] + [(n, 'archetype', b) for n, b in enumerate(chunks([x for x in R if x['kind'] == 'thrall'], 'archetypeFamily'))]; print(len(W), 'reads', flush=True)
        if not os.path.exists(F_):
            with cf.ThreadPoolExecutor(3) as ex: json.dump([x for r in ex.map(read, W) for x in r], open(F_, 'w'), indent=1, ensure_ascii=False)
        F = json.load(open(F_)); P, O, seen = defaultdict(dict), defaultdict(dict), set(); changed = {k for k, x in BY.items() if x['new'] and was.get(k) != x['twist'] + x['clothes']}
        for x in F:
            a, b = x['change'], x['like']
            if not BY[a]['new']: a, b = b, a
            if not BY[a]['new'] or frozenset((a, b)) in seen or ROUND and not {a, b} & changed: continue
            if ROUND and a not in changed and BY[b]['new'] and b in changed: a, b = b, a
            seen.add(frozenset((a, b))); rc, i = a.split('/'); o = BY[b]; (P if x['what'] == 'person' else O)[rc].setdefault(i, []).append(f'the same {x["what"]} as the {o["race"]} {o["name"]} ({o["twist"]} {o["clothes"][:110]}): {x["why"]}')
        for t in C.TABLES:
            rc, gn = t.split('-'); d = f'{C.ME}/tables/{t}'
            if gn != GEN: continue
            p = {i: '; '.join(v) + '. Make another person.' for i, v in P[rc].items()}; o = {i: '; '.join(v) for i, v in O[rc].items() if i not in p}
            json.dump(p, open(d + '/redo-notes.json', 'w'), indent=1, ensure_ascii=False); json.dump(o, open(d + '/mend.json', 'w'), indent=1, ensure_ascii=False); [os.remove(d + '/' + f) for f in ('redo.done', 'mend.done') if os.path.exists(d + '/' + f)]; print(t, len(p), 'persons', len(o), 'outfits')
        json.dump({k: x['twist'] + x['clothes'] for k, x in BY.items() if x['new']}, open(snap, 'w'))
