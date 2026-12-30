"""The women-only pictures (variant 2), first of the events whose men-only picture is drawn already, so that no event has the men's alone (D-1103 points 3836, 3862). The steps and the readers of mixed.py.
python3 women.py build ; RUN=1 python3 women.py read ; python3 women.py prompts ; python3 women.py count       -> table/art/women/, raw/women/prompts/ID.txt
Drawn by: SET=women GATE=table/art/women python3 men_draw.py LANES MAX"""
import collections, glob, json, os, re, sys
import art_lean as A, mixed as X, bodies, final_pic as FP, warm
O = A.D + 'women/'; X.O = O; X.P = P = 'raw/women/prompts/'; J, dump, LINE = X.J, X.dump, X.LINE
X.cast = lambda s: s['who'] + '; everybody else in the picture is a woman too'
X.ONE = X.ONE.replace('those behind are men and women.', 'in these pictures everybody is a woman, those behind too.').replace('a person is a man where the story or the cast says woman or the other way round', 'a person in front or behind is a man')
was = X.good; X.good = lambda k, v: was(k, v) and (k != 'people' or all(p[2] == 'woman' for p in v))
def build():
    os.makedirs(O, exist_ok=True); D = J(A.D + 'drawn.json'); B = bodies.rows(); T = warm.tags(); R, I, no = [], [], collections.Counter()
    for e in A.everything():
        V = {c.get('v'): k for k, c in enumerate(e.get('cards') or [e])}
        if not {1, 2} <= set(V) or f"{e['id']}-{V[1] + 1}" not in D: continue
        i = f"{e['id']}-{V[2] + 1}"
        if i in D or FP.found(i): no['drawn'] += 1; continue
        if i not in B: no['no plan'] += 1; continue
        r = json.loads(json.dumps(B[i][1]))
        if any(p[2] != 'woman' for p in r['people']): no['a man in it'] += 1; continue
        if T.get(i) == 2: r['tone'] = 'heartwarming'
        R.append(r); I.append(A.row(e, V[2]))
    dump(O + 'all.jsonl', LINE(R)); dump(O + 'all-in.json', I); print(len(R), 'rows', dict(no), collections.Counter(r['tone'] for r in R))
    N = collections.Counter(p[3] for r in R for p in r['people']); t = sum(N.values()); print('women', t, {b: f"{100 * N[b] / t:.1f} (aim {s:.1f})" for b, s in A.T.SHARES['woman'].items()}); N = collections.Counter(p[1] for r in R for p in r['people']); print({k: round(100 * v / t, 1) for k, v in N.most_common()})
def read(): L = X.table(); X.readers(L, O + 'read', 100, 0, len(L) // 100 + 1, 'Report a thrall whose plan makes her a free person, or a merc with a collar.\n\n')
def prompts():
    from epithets2_art import FLAG
    os.makedirs(P, exist_ok=True); D = J(A.D + 'drawn.json'); L = X.table(); M = {r['id']: (r, s) for r, s in L}; HAND = J(O + 'hand.json') if os.path.exists(O + 'hand.json') else {}; Q = [J(f) for f in sorted(glob.glob(O + 'read/*.json'))]; seen = {i for q in Q for i in q['ids']}; hurt, left, n = set(), [], 0
    for x in (x for q in Q for x in q['faults']):
        i = x['id']
        if i in HAND or i not in M or i == 'e3832-2': continue
        r, s = M[i]; m = {k: v for k, v in (x.get('set') or {}).items() if k in X.KEYS}
        if m and all(X.good(k, v) for k, v in m.items()): r.update(m); n += 1
        else: left.append(x); hurt.add(i)
    ok = []
    for i in sorted(seen & set(M)):
        r, s = M[i]; r.update(HAND.get(i, {}))
        if r['behind'] == 'nobody': r['others'] = []
        if i in hurt: continue
        try: [A.body(p) for p in r['people']]
        except AssertionError as x: left.append(dict(id=i, fault=str(x)[:120])); continue
        if any('{%s}' % L in s['title'] + s['text'] and not (r['names'] or {}).get(L) for L in 'AB'): left.append(dict(id=i, fault='no name')); continue
        ok.append((r, s))
    dump(O + 'women.jsonl', LINE(r for r, _ in ok)); dump(O + 'women-in.json', [s for _, s in ok]); dump(O + 'left.json', left); new = {r['id'] for r, _ in ok if r['id'] not in D}; A.prompts('women/women', '', new, P + '{id}.part')
    for r, s in ok:
        if r['id'] not in new: continue
        f = P + r['id']; t = open(f + '.part').read(); assert t.count('\n\nThe people: ') + t.count('\n\nNo people') == 1, r['id']; t = re.sub(r'\{((?:[Tt]heir|[Oo]ur|[Tt]he|[Ii]ts|[Aa]n?) [a-z ]+)\}', r'\1', t)
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|shoulders?|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?|tree trunk|masts?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + X.STIFF + '\n\nThe people: ', 1)
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert not re.search(r'\{\w', t) and 'her own figure' not in t, (r['id'], t); open(P + r['id'] + '.txt', 'w').write(t); os.remove(f + '.part')
    dump(O + 'gate.json', [dict(id=r['id'], concept=f"{s['title']}: {s['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']}; {r['mood']}; {r['hour']}; {r['view']}") for r, s in ok])
    dump(O + 'art-table.json', dict(table='gate.json', reader=f"Fresh Opus readers, 2026-12-30, every row against today's story: {n} faults mended, {len(left)} rows held back.", approved=dict(point=3836, words='ok sounds good.')), 0); print(len(ok), 'ready,', len(new), 'prompts,', n, 'mended, held back', len(left)); [print(json.dumps(x, ensure_ascii=False)[:300]) for x in left[:12]]
if __name__ == '__main__': globals()[sys.argv[1]]()
