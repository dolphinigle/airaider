"""python3 finish.py   raw/lines.json -> lines.json, and voices.json: the kind of clip for each line, read by Haiku as in E-0754 expr.py. Both {disposition: {skill: {man, woman}}}."""
import sys, json, re; sys.argv = ['x', 'none']; sys.dont_write_bytecode = True
import captives as C; from concurrent.futures import ThreadPoolExecutor
import expr
S = {d: {s: {g: C.S[d][f'{s}/{g}'] for g in ('man', 'woman')} for s in C.SKILL} for d in C.DISP}
def one(d):
    T = [(s, g) for s in C.SKILL for g in ('man', 'woman')]; got = {}
    for _ in range(4):
        L = [k for k in T if k not in got]
        if not L: break
        o, _c = C.trial.ask(expr.SYS, f'The speaker: {d}, a captive just taken. {C.entry(d)[:600]}\n\n[A captive, seen by the leader for the first time]\n' + '\n'.join(f'{i}. {S[d][s][g]}' for i, (s, g) in enumerate(L, 1)), 'haiku')
        got.update({L[int(m[1]) - 1]: m[2] for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+?)\s*$', o, re.M) if m[2] in C.trial.KINDS and 1 <= int(m[1]) <= len(L)})
    return d, {s: {g: got[s, g] for g in ('man', 'woman')} for s in C.SKILL}
with ThreadPoolExecutor(10) as ex: V = dict(ex.map(one, C.DISP))
for n, x in (('lines', S), ('voices', V)): (C.H / f'{n}.json').write_text(json.dumps(x, ensure_ascii=False, indent=1))
import collections; A = [t for x in S.values() for y in x.values() for t in y.values()]
print(len(A), 'lines, doubled', len(A) - len(set(A)), 'openings', collections.Counter(' '.join(t.split()[:2]) for t in A).most_common(8)); print(collections.Counter(k for x in V.values() for y in x.values() for k in y.values()).most_common())
