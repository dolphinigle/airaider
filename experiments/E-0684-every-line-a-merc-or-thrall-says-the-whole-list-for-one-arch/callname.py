"""The writer's habit at the envoys: a third of the lines to three of them ended in ", hunter", ", sailor", ", orc". Taken out of all but about one line in twelve, evenly over the voices (never where the line would be too short or a copy of another).
python3 callname.py TAG [go]"""
import json, re, sys, hashlib, collections
import lines as L, rules as Q
from write import RAW, slug
N = 'hunter|sailor|orc|warrior|northerner|elf|cat|trader|dragon|scholar|partner|wolf|jarldom|envoy|dragonkin'; KEEP = dict(orc=.12, cat=.25, elf=.35, dragon=.35); go = 'go' in sys.argv; d = RAW / sys.argv[1]
MID = re.compile(rf", (?:my |dear |good |brave |old |little )?({N})(?=[,.!?]|$)", re.I); FIRST = re.compile(rf"(?:(?<=^)|(?<=[.!?] ))(?:my |dear |good |brave |old )?({N}), (\w)", re.I)
c = collections.Counter(); show = []
for v in L.SPEAK:
    p = d / f'{slug(v)}.jsonl'
    if not p.exists(): continue
    rows = [json.loads(l) for l in p.read_text().splitlines()]; has = {(L.base(r['k']), r['t']) for r in rows}
    for r in rows:
        t = r['t']; m = MID.search(t) or FIRST.search(t)
        if not r['k'].startswith('envoy') or not m: continue
        w = m[1].lower(); c['had ' + w] += 1; h = int(hashlib.md5((v + r['k'] + t).encode()).hexdigest(), 16) % 1000 / 1000
        if h < KEEP.get(w, .22): continue
        n = MID.sub(lambda m: '', t); n = FIRST.sub(lambda m: m[2].upper(), n)
        if n == t or Q.words(n) < max(3, Q.LOW[v]) or (L.base(r['k']), n) in has or Q.bad(n, r['k'], v): c['left'] += 1; continue
        c['out ' + w] += 1; show.append((v, t, n)); r['t'] = n; r['was'] = t
    if go: q = p.with_suffix('.tmp'); q.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rows)); q.replace(p)
print(dict(c)); import random; random.seed(4); [print(*x, sep=' | ') for x in random.sample(show, min(25, len(show)))]
