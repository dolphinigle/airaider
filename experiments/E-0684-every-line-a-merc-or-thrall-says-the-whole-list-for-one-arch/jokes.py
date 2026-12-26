"""The same joke in many voices at one moment: python3 jokes.py TAG GROUP [N]
For each moment: the words most voices use there though the prompt's own sentence does not have them (share of voices, against their share at the group's other moments); and lines that share two or more rare words with lines of 4+ other voices."""
import json, sys, os, re, collections, itertools
import lines as L, rules as Q
from write import RAW, slug
d = RAW / sys.argv[1]; G = sys.argv[2]
if 'trim' in sys.argv:  # python3 jokes.py TAG GROUP trim: what more than CAP voices say or open with at a moment goes out, first from the voices that have a spare there
    F = {v: [json.loads(l) for l in (d / f'{slug(v)}.jsonl').read_text().splitlines()] for v in L.SPEAK if (d / f'{slug(v)}.jsonl').exists()}; J = Q.Jokes(); by = collections.defaultdict(list); n = collections.Counter(); gone = {}
    for v, rs in F.items():
        for r in rs:
            if r['k'].startswith(G + '/'):
                n[v, r['k']] += 1; b, ps = J.pairs(r['t'], r['k'])
                for p in ps: by[b, p].append((v, r))
    for (b, p), x in sorted(by.items(), key=lambda q: -len(q[1])):
        x = [(v, r) for v, r in x if id(r) not in gone]; vs = {v for v, _ in x}
        while len(vs) > J.CAP:
            v = max(sorted(vs), key=lambda v: max(n[v, r['k']] - L.wants(r['k']) for w, r in x if w == v)); vs.discard(v)
            for w, r in x:
                if w == v and id(r) not in gone: gone[id(r)] = f'everybody says it here: {p[0]} + {p[1]}'; n[v, r['k']] -= 1
    with open(d / 'dropped.jsonl', 'a') as h:
        for v, rs in F.items():
            out = [r for r in rs if id(r) in gone]
            if out:
                h.writelines(json.dumps(dict(v=v, k=r['k'], t=r['t'], why=gone[id(r)]), ensure_ascii=False) + '\n' for r in out)
                q = d / f'{slug(v)}.tmp'; q.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rs if id(r) not in gone)); q.replace(d / f'{slug(v)}.jsonl')
    print(len(gone), 'put out,', sum(max(0, L.wants(k) - m) for (v, k), m in n.items()), 'to write again'); sys.exit()
N = int(sys.argv[3]) if len(sys.argv) > 3 else 6
STOP = set("the a an and or but of to in on at for with from by is are was were be been am do does did have has had i i'm i've i'll i'd you you're your we we're we've we'll us our my me it it's its he she they them their this that that's these those not no don't didn't can't won't if so as all just now then there here what who when how why up out one get got go going still even more most like than will would could can should into about over some any every ever never too very much many only again back know think say said see let's let make made new come came".split())
def st(w): w = re.sub(r"'s$|'$", '', w); return re.sub(r'(?<=\w{3})(ing|ed|es|s)$', '', w)
STOP |= {st(w) for w in STOP}
T = collections.defaultdict(list)
for v in L.SPEAK:
    p = d / f'{slug(v)}.jsonl'
    if p.exists():
        for r in map(json.loads, p.read_text().splitlines()):
            if r['k'].startswith(G + '/'): T[L.base(r['k'])].append((v, r['t'], {st(w) for w in Q.W(r['t'].lower())} - STOP - {''}))
nv = len({v for x in T.values() for v, _, _ in x}); use = {k: collections.defaultdict(set) for k in T}
for k, x in T.items():
    for v, _, ws in x:
        for w in ws: use[k][w].add(v)
print(nv, 'voices'); big = 0
for k, x in T.items():
    g, t = k.split('/', 1); own = {st(w) for w in Q.W((t + ' ' + L.M[g][1][t]).lower())}
    top = sorted(((len(vs) / nv, w) for w, vs in use[k].items() if w not in own), reverse=True)[:N]
    pair = collections.defaultdict(set); ex = {}
    for v, l, ws in x:
        for p in itertools.combinations(sorted(w for w in ws if w not in own), 2): pair[p].add(v); ex.setdefault(p, []).append(f'{v}: {l}')
    pt = sorted(((len(vs), p) for p, vs in pair.items() if len(vs) >= max(4, .04 * nv)), reverse=True)[:N]
    n = sum(any(len(pair[p]) >= max(4, .04 * nv) for p in itertools.combinations(sorted(w for w in ws if w not in own), 2)) for _, _, ws in x); big += n
    print(f"\n{t[:60]} ({len(x)} lines, {n} share a pair)\n  words: " + ', '.join(f'{w} {a:.0%}' for a, w in top) + '\n  pairs: ' + '; '.join(f"{'+'.join(p)} {c} voices" for c, p in pt))
    for c, p in pt[:2]: print('    ' + ' | '.join(ex[p][:4]))
print('\nlines that share a pair:', big, 'of', sum(map(len, T.values())))
