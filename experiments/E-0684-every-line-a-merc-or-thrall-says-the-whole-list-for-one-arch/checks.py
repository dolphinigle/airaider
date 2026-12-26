"""The code checks on every line kept (E-0684 BRIEF.md step 4): python3 checks.py TAG [fix] [--voices "a;b"] [--group a,b] [--skills "a;b"]
gaps, rules.bad, near-copies in a voice and across voices, openings above 4%, four-word phrases above 1%, lengths. fix: what fails goes out to dropped.jsonl, write.py run writes it again."""
import json, sys, collections
import lines as L, rules as Q
from write import RAW, A, opt, slug, habit, HABIT
d = RAW / A[1]; V = opt('--voices'); V = V.split(';') if V else L.SPEAK; G = opt('--group'); G = G and G.split(','); K = opt('--skills'); K = K and K.split(';')
near = Q.Near(); tot = collections.Counter(); fix = 'fix' in A; content = collections.Counter()
for v in V:
    p = d / f'{slug(v)}.jsonl'
    if not p.exists(): print(v, 'nothing'); continue
    rows = [json.loads(l) for l in p.read_text().splitlines()]; want = [k for k in L.keys(v, K) if not G or k.split('/')[0] in G]; c = collections.Counter(r['k'] for r in rows); gone = {}
    n = len(rows); op = collections.Counter(' '.join(Q.W(r['t'])[:3]) for r in rows if len(Q.W(r['t'])) > 2); two = collections.Counter(' '.join(Q.W(r['t'])[:2]) for r in rows if len(Q.W(r['t'])) > 1); ph = collections.Counter(' '.join(x) for r in rows for x in Q.grams(r['t'], 4) if len(x) == 4); seen = collections.Counter()
    for i, r in enumerate(rows):
        o = ' '.join(Q.W(r['t'])[:3]); w = Q.bad(r['t'], r['k'], v)
        if not w and (x := near.add(r['t'], r['k'], v)): w = f'too like: {x[0]}, {x[1]}: {x[2]}'
        if not w and op[o] > max(5, .04 * n): seen[o] += 1; w = 'opening worn' if seen[o] > .04 * n else None
        if w: gone[i] = w
    gap = sum(max(0, L.wants(k) - c[k]) for k in want); stray = sum(k not in set(want) for k in c); b = collections.Counter(w.split(':')[0] for w in gone.values()); tot.update(lines=n, gaps=gap, stray=stray, **{f'bad {k}': m for k, m in b.items()})
    P = lambda c, k: '; '.join(f'"{x}" {m * 100 / n:.1f}%' for x, m in c.most_common(k))
    print(f"{v}: {n} lines, gaps {gap}, faults {dict(b)}, mean {sum(Q.words(r['t']) for r in rows) / n:.1f} words\n   openings {P(op, 3)} | two words {P(two, 4)}\n   phrases {P(ph, 4)}" + (f" | the habit {sum(habit(v, r['t']) for r in rows) * 100 / n:.1f}%" if v in HABIT else ''))
    if fix and gone:
        with open(d / 'dropped.jsonl', 'a') as h: h.writelines(json.dumps(dict(v=v, k=rows[i]['k'], t=rows[i]['t'], why='code, ' + w), ensure_ascii=False) + '\n' for i, w in gone.items())
        q = p.with_suffix('.tmp'); q.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for i, r in enumerate(rows) if i not in gone)); q.replace(p)
print(dict(tot))
