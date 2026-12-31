# E-0553, D-1103 points 3979, 3984: puts table/conditions/retrofit.json, the mended stories (match.py, mend) and the friends-or-lovers events into table/final/four.jsonl.
# RUN=1 python3 retro_apply.py does (Opus turns each outcome into the list's own words -> table/conditions/retro-does.json) | apply
import json, os, re, sys, collections
import swap as S, llm, words as W, retrofit as R
from concurrent.futures import ThreadPoolExecutor
E = S.E; F = json.load(open('table/conditions/retrofit.json')); D = 'table/conditions/retro-does.json'; Z = collections.Counter
L = json.load(open('table/buildings.json')); FIRST = {x[k].lower(): x['first'].lower() for x in L for k in ('first', 'second')}
TYPE = {n: k for k, n in list(R.T.GOOD.items()) + list(R.T.BAD.items())}
FORM = {'work': '{"t":"work","who":"A | B | A and B | squad | mercs | thralls | everybody | guards","by":"%s"}', 'output': '{"t":"output","is":"the building\'s name in small letters, without braces","by":"%s"}', 'morale': '{"t":"morale","who":"A | B | A and B | squad | mercs | thralls | everybody | guards","by":"%s"}', 'xp': '{"t":"xp","who":"A | B | A and B | squad | mercs | thralls | everybody"}', 'need': '{"t":"need","who":"mercs | thralls","need":"food | drink | hygiene | clothing | medicine | leisure | quarters | care | discipline","is":"%s"}', 'favour': '{"t":"favour","f":"wolfkin tribes | catfolk bazaar | elven woods | dragon throne | orc horde | northern jarldom | western kingdom | eastern empire | southern isles","by":"%s"}', 'terror': '{"t":"terror","who":"thralls | A | B | A and B","by":"%s"}', 'bond': '{"t":"bond","is":"%s"}'}
def shape(n): t, x = TYPE[n]; return (FORM[t] % x if '%s' in FORM[t] else FORM[t]) if t in FORM else None
def plain(n): t, x = TYPE[n]; return {'t': t, **({'by': x} if x else {})}
def names(r): return [r['to']] + ([r['second']] if r.get('second') in TYPE else [])
def fault(d):
    try: d = {**d, **({'is': 'atelier'} if d['t'] == 'output' and FIRST.get(d['is']) else {'is': '?'} if d['t'] == 'output' else {})}; return W.ok(d, W.X)
    except Exception as x: return str(x)
def does():
    J = [(i, k, n) for i, r in F.items() for k, n in enumerate(names(r)) if shape(n) and TYPE[n][0] != 'bond']; B = [J[i:i+70] for i in range(0, len(J), 70)]; print(len(J), 'to put in words', len(B), 'calls', flush=True)
    def one(b):
        q = 'Each line below is the outcome of a game event, with its first story. Write it in the given form; the parts with | are a choice. "All mercs" is mercs, "all of us" or "the whole company" is everybody, clothes and laundry are clothing, washing and soap are hygiene, wounds and salve are medicine, games, books and smoking are leisure, candles and beds are quarters. When mercs or thralls is not said, it is mercs. One JSON line for each, in order: {"id":"..","k":0,"does":{..}}\n\n' + '\n'.join(f'{i} k={k} | {n}: {F[i]["what"]} | form: {shape(n)} | story: {F[i]["stories"][0]["text"]}' for i, k, n in b)
        return llm.lines(llm.ask('You put the outcomes of game events into a fixed form, exactly. You add nothing.', q, 'low', writes=False)[0])
    with ThreadPoolExecutor(8) as x: A = {(r['id'], r['k']): r['does'] for l in x.map(one, B) for r in l}
    out = {}; bad = []
    for i, r in F.items():
        out[i] = []
        for k, n in enumerate(names(r)):
            d = plain(n) if not shape(n) else {'t': 'bond', 'is': TYPE[n][1]} if TYPE[n][0] == 'bond' else A.get((i, k), {})
            if d.get('t') == 'output': d['is'] = FIRST.get(d['is'].strip('{}').lower().removeprefix('the '), d['is'])
            f = fault(d) or (R.T.key(d) != TYPE[n] and f'{R.T.key(d)} is not {n}'); f and bad.append((i, n, d, f, r['what'])); out[i].append(d)
    json.dump(out, open(D, 'w'), ensure_ascii=False, indent=0); print('faults', len(bad)); [print(*b) for b in bad]
ADD = {i: ({'t': 'building', 'is': 'farm'}, 'our {farm} stands') for i in ('e3941', 'e5275')} | {'e3813': ({'t': 'quest', 'is': 'this week'}, 'a quest this week'), 'e0364': ({'t': 'captives_in_training'}, 'captives in training')}  # what the new words need of the fort
def apply():
    A = json.load(open(D)); P = 'table/final/four.jsonl'; L = [json.loads(l) for l in open(P)]; mend = {r['id']: r for r in llm.lines(open('table/conditions/retro-mend.txt').read())}; bond = {r['id']: r for r in llm.lines(open('table/conditions/retro-bonds.txt').read())}; n = Z()
    def put(e, st):
        for s in st:
            c = next(c for c in e['cards'] if c['v'] == s['v']); a, b = ({m for m in re.findall(r'\{([AB])\}', t)} for t in (c['text'], s['text'])); assert a == b, (e['id'], s['v'], a, b)
            c['title'], c['text'] = s['title'], s['text']
    for e in L:
        i = e['id']
        if e.get('retro'): continue
        if i in F: put(e, F[i]['stories']); e['effect'], e['does'], e['retro'] = F[i]['what'], A[i], 1; ADD.get(i) and (e['when'].append(ADD[i][0]), e.update(needs=e['needs'] + '; ' + ADD[i][1])); n['changed'] += 1
        elif i in R.SECOND: put(e, bond[i]['stories']); w = {'e5901': 'everybody', 'e6302': 'B', 'e6435': 'A', 'e6525': 'B', 'e6285': 'B'}[i]; e['does'].append({'t': 'xp', 'who': w} if i == 'e6285' else {'t': 'morale', 'who': w, 'by': 'up'}); e['effect'] += '; ' + bond[i]['what']; e['retro'] = 1; n['second reward'] += 1
        elif i in R.DOWN: e['star'] = 2; e['retro'] = 1; n['down to 2 stars'] += 1
        elif i in mend: put(e, mend[i]['stories']); e['retro'] = 1; n['mended'] += 1
    open(P + '.tmp', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); os.rename(P + '.tmp', P); print(dict(n), len(L))
if __name__ == '__main__': dict(does=does, apply=apply)[sys.argv[1]]()
