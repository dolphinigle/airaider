"""Slender men in the undrawn image concepts from 7.4 to the locked 4.8 in 100 (body-shares.json since D-1103 point 3614; bodies.py ran on the older 7.3): elves and humans only; the others become Hunk, Beefy, Burly or Lean, chosen by the story.
RUN=1 python3 slim.py ask -> table/art/bodies/slim.json ; python3 slim.py apply (concepts, the men-only tables and their undrawn prompts)"""
import collections, glob, json, os, random, re, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, bodies, llm
F = A.D + 'bodies/slim.json'; TO = ('hunk', 'musclegut', 'bear', 'lean'); HUM = ('elf', 'northerner', 'westerner', 'easterner', 'southerner'); SAID = re.compile(r'\b(slender|slim|willowy|graceful|frail|delicate|thin|skinny)\b', re.I)
def men(H): return [(i, k, p, r, s) for i, (_, r, s) in sorted(H.items()) for k, p in enumerate(r['people']) if p[2] == 'man']
def ask(n=6):
    H = bodies.rows(); M = men(H); T = len(M); S = json.load(open(bodies.DOC + 'body-shares.json'))['man']; C = collections.Counter(p[3] for _, _, p, _, _ in M); L = [x for x in M if x[2][3] == 'slender']; must = [x for x in L if x[2][1] not in HUM]; go = round(len(L) - T * S['slender'] / 100); need = {b: max(0, T * S[b] / 100 - C[b]) for b in TO}; q = sum(need.values()); aim = {b: need[b] / q * go for b in TO}
    random.Random(8).shuffle(L); P = [L[k::n] for k in range(n)]; print(T, 'men', len(L), 'slender', len(must), 'of peoples that have none,', go, 'to change', {b: round(v) for b, v in aim.items()}, flush=True)
    def one(B):
        g = round(go / n); a = {b: round(v / n) for b, v in aim.items()}; ids = {f'{i}#{k}' for i, k, *_ in B}
        q = bodies.types().split('## Women')[0] + '\n' + open(bodies.DOC + 'body-types.md').read().split('## Men')[1].split('Rules that stay')[0] + f'''
All these men are planned as slender, and that is too many. Give about {g} of the {len(B)} another body: about {', '.join(f'{v} {b}' for b, v in a.items())} (hunk; musclegut = Beefy; bear = Burly; lean).
- Every wolfkin, catfolk, orc and dragonkin must change: only elves and humans are slender.
- Of the elves and humans keep the beautiful, graceful and princely ones, the courtiers, singers, scholars, healers and dancers, and everybody whose story or description calls him slender, slim, thin, frail or weak; change those with a strong or rough job, and others by chance. A story that calls a man thin or frail and must change: lean. The body comes from the shares, not from the job alone: a cook, a clerk or a thief is as readily a hunk.
One JSON line for each man who changes, nothing else: {{"id":"e0001-1#0","body":"hunk"}}

The men:
''' + '\n'.join(f'{i}#{k} | {p[0]} | {p[1]}{", " + p[4] if p[4] else ""} | {s}' for i, k, p, r, s in B)
        R = [x for x in llm.lines(llm.ask('You are the art director of a fantasy RPG. You choose only the body type of people in planned pictures. Answer with JSON lines only.', q, 'low', writes=False)[0]) if x.get('id') in ids and x.get('body') in TO]; print(len(B), len(R), dict(collections.Counter(x['body'] for x in R)), flush=True); return R
    with ThreadPoolExecutor(n) as ex: R = {x['id']: x['body'] for r in ex.map(one, P) for x in r}
    left = [f'{i}#{k}' for i, k, *_ in must if f'{i}#{k}' not in R]; print(len(R), 'changes; beasts and orcs not changed:', left[:9]); json.dump(R, open(F, 'w'), indent=0)
def apply():
    R = json.load(open(F)); H = bodies.rows(); by = collections.defaultdict(dict); [by[x.rsplit('#', 1)[0]].__setitem__(int(x.rsplit('#', 1)[1]), b) for x, b in R.items()]; D = json.load(open(A.D + 'drawn.json')); n = 0; w = 0
    files = {H[i][0] for i in by if i in H} | {A.D + 'men/men.jsonl', A.D + 'men/new-men.jsonl', A.D + 'men/all.jsonl', A.D + 'men/extra.jsonl'} | set(glob.glob(A.D + 'men/new/*.jsonl'))
    for f in files:
        L = A.load(f)
        for r in L:
            if r['id'] in by and r['id'] not in D:
                for k, b in by[r['id']].items():
                    if k < len(r['people']) and r['people'][k][3] == 'slender': r['people'][k][3] = b; n += 1
        open(f + '.tmp', 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in L) + '\n'); os.replace(f + '.tmp', f)
    M = {r['id']: r for f in ('men', 'new-men') for r in A.load(f'{A.D}men/{f}.jsonl')}; W = A.WORDS['man']
    for i in by:
        p = f'raw/men/prompts/{i}.txt'
        if i not in M or i in D or not os.path.exists(p): continue
        t = open(p).read(); a = t.index('\n\nThe people: '); q = t[a:]; parts = [x for x in re.split('(' + '|'.join(map(re.escape, W.values())) + ')', q)]; at = [j for j, x in enumerate(parts) if x in W.values()]; men_ = [k for k, z in enumerate(M[i]['people']) if z[2] == 'man' and not z[4].startswith(A.CROC)]
        if len(at) != len(men_): print('look', i, len(at), len(men_)); continue
        for j, k in zip(at, men_):
            if k in by[i]: assert parts[j] == W['slender'], i; parts[j] = W[by[i][k]]; w += 1
        open(p, 'w').write(t[:a] + ''.join(parts))
    print(n, 'places in the tables,', w, 'men in the undrawn prompts')
if __name__ == '__main__': globals()[sys.argv[1]]()
