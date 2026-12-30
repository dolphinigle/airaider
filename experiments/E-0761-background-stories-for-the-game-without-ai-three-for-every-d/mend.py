"""Mends the finished job tables: jobs far over the thirty go down to about thirty, odd or misplaced ones go, a wrong row is made whole; nothing else changes.
python3 mend.py [Background ...]: raw/jobs/table -> raw/jobs/final (a background with a final file is left alone); then python3 mend.py --keep copies all to table/jobs"""
import json, os, subprocess, sys, tempfile
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from jobs import A, BG, H, NOTE, KEYS, cast, keys, check
F = H + '/raw/jobs/final'; os.makedirs(F, exist_ok=True); OVER, AIM = 38, 30
ODD = {'Mercenary': ["bride's escort", 'potato digger'], 'Courtier': ['page'], 'Noble': ['young king', 'young queen']}
def ask(b):
    f = f'{F}/{b}.json'
    if os.path.exists(f): return json.load(open(f))
    R = json.load(open(f'{H}/raw/jobs/table/{b}.json')); J = Counter(j.lower() for r in R.values() for v in r.values() for j in v); W = defaultdict(list)
    for a, r in R.items():
        for k, v in r.items():
            for j in v: W[j.lower()].append(f'{a}/{k}')
    big = [j for j, n in J.most_common() if n > OVER]; odd = ODD.get(b, [])
    hole = [f'{a}/{k} (has {R.get(a, {}).get(k, [])})' for a in A for k in keys(a) if len(R.get(a, {}).get(k, [])) != 2]
    dup = [f'{a}/{k}: {j}' for a, r in R.items() for j, n in Counter(x.lower() for v in r.values() for x in v).items() if n > 1 for k in [[k for k, v in r.items() if j in [x.lower() for x in v]][-1]]]
    u = f"""You mend a table for a fantasy game about a mercenary company. The background is **{b}**: {BG[b][0]} For each archetype (the kind of person) and each of four columns (mw = merc woman, mm = merc man, cw = captive woman, cm = captive man) the table names two jobs the person once had. A writer will later write a short story about each. {NOTE.get(b, '')}
All jobs in the table, with how often each stands there: {', '.join(f'{j} {n}' for j, n in J.most_common())}.
Titles of the game's own people of this background, for inspiration: {', '.join(cast(b)[:150])}.
The game's other backgrounds have jobs of their own{'' if b in NOTE else ', so stay out of theirs'}: {', '.join(x for x in BG if x != b)}.

**1. These jobs come far too often. Bring each down to about {AIM}:** choose the cells where it suits the archetype least, and give those cells another job.
""" + '\n'.join(f"- {j} ({J[j]}, so change about {J[j] - AIM}): {', '.join(W[j])}" for j in big) + f"""

**2. These must change:** {'; '.join([f'every "{j}": ' + ', '.join(W[j]) for j in odd] + [f'the same job twice for one archetype, change this one: {x}' for x in dup]) or 'none'}.
**3. These cells have no two jobs yet, fill them:** {'; '.join(hole) or 'none'}.
**4. Any job in the list above that is odd, modern, for a child, or plainly belongs to another background** also changes, unless one of the game's own people has it. There may be none.

The new job:
- is what somebody answers when asked what they do, in one to three plain, everyday words, not too particular; a player who hears only the job can picture it;
- suits that archetype, as the job they were made for or as the last one they should have;
- is mostly one that stands in the table fewer than 15 times now, spread widely, so that no other job goes over {AIM}; a new job only if the table clearly misses it;
- is not already in the same archetype's row (all its jobs: below), and is far from the other job of its cell;
- is a word for a woman in mw and cw, for a man in mm and cm, where the job has one.

The rows:
""" + '\n'.join(f"{a} ({A[a]['who']}): {json.dumps(R.get(a, {}), ensure_ascii=False)}" for a in sorted(A)) + """

Answer with JSON lines only, one for each change: {"a": "airhead", "k": "mw", "old": "the job that goes, exactly as in the row, or empty for a cell of point 3", "new": "the new job"}"""
    o = f'{F}/{b}.out'
    if not os.path.exists(o):
        open(f'{F}/{b}.txt', 'w').write(u)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout)
        if d.get('is_error'): raise RuntimeError(d['result'][:200])
        open(o, 'w').write(d['result']); print(b, f"${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s", flush=True)
    C = [json.loads(l) for l in open(o).read().splitlines() if l.startswith('{')]; n = 0; no = []
    for c in C:
        cell = R.setdefault(c['a'], {}).setdefault(c['k'], []) if c['a'] in A and c['k'] in keys(c['a']) else None
        row = [x.lower() for v in R.get(c['a'], {}).values() for x in v]
        i = next((i for i, x in enumerate(cell or []) if c['old'] and x.lower() == c['old'].lower()), None)
        if cell is None or c['new'].lower() in row or (c['old'] and i is None) or (not c['old'] and len(cell) > 1): no.append(c); continue
        if i is None: cell.append(c['new'])
        else: cell[i] = c['new']
        n += 1
    json.dump(R, open(f, 'w'), indent=0, ensure_ascii=False); print(b, 'changed', n, 'not possible', len(no), flush=True)
    return R
if __name__ == '__main__':
    if '--keep' in sys.argv:
        os.makedirs(H + '/table/jobs', exist_ok=True)
        for b in BG: open(f'{H}/table/jobs/{b}.json', 'w').write(open(f'{F}/{b}.json').read())
        sys.exit(print('kept', len(BG)))
    B = [x for x in sys.argv[1:]] or list(BG)
    def safe(b):
        for k in range(3):
            try: return ask(b)
            except Exception as x: print(b, 'failed', k, str(x)[:200], flush=True)
    with ThreadPoolExecutor(4) as ex: R = dict(zip(B, ex.map(safe, B)))
    print('not written:', [b for b in B if not R[b]])
    for b in B:
        if R[b]: check(b, R[b])
    print('MENDED', len(B))
