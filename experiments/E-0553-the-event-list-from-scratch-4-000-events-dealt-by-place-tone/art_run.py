"""Plans the pictures of the whole first run (table/art/first.json, one story an event), 100 a table, four tables side by side (D-1103 points 2098 to 2110).
python3 art_run.py upto 1600 (the first 1,600; then the sanity check, then the next step: 3200, 6557), or r001 r002 .., or nothing for all. Finished tables (table/art/run/rNNN.jsonl) are skipped, a usage limit waits (llm.py, RUN=1), faulty or missing rows are asked for again.
To stop: touch raw/run/STOP-art (the tables in hand are finished first)."""
import json, os, re, sys, time
os.environ['RUN'] = '1'
from concurrent.futures import ThreadPoolExecutor
import art_lean as A
N = 100; TOTAL = len(json.load(open(A.D + 'first.json'))); STOP = 'raw/run/STOP-art'
def fault(r, e):  # what the prompt cannot be built from, or breaks a rule code can see
    try:
        if not all(isinstance(r[k], str) and r[k] for k in ('place', 'mood', 'hour', 'view')) or r['tone'] not in A.TONES or len(r['people']) > 3: return 'fields'
        for p in r['people']:
            if len(p) != 5 or p[1] not in A.T.RACES or p[2] not in ('man', 'woman') or (p[1] in A.ANIMAL and not p[4]): return f'person {p}'
        mine = {p[4].lower() for p in r['people'] if p[4]}
        for o in r['others']:
            if isinstance(o, str):
                if o not in A.MANY: return f'behind {o}'
            elif o[0] not in A.ANIMAL or len({x.strip() for x in o[1].split(',')}) < 3 or mine & {x.strip().lower() for x in o[1].split(',')}: return f'behind {o}'
        if r['tone'] == 'hot' and 'thrall' in (e['why'] + e['text']).lower(): return 'hot thrall'
        if re.search(r'\b(child|children|kids?|boys?|girls?|teen\w*|toddlers?|bab(y|ies))\b', json.dumps([r['people'], r['place'], r['view']]).lower()): return 'a child'
        if any(re.search(r'\bgiant\b', p[0].lower()) for p in r['people']): return 'a giant'
        for L in 'AB':
            g = re.search(r'\{%s\} a (man|woman)' % L, e['who']); n = (r['names'] or {}).get(L)
            if g and n and any(n in p[0] and p[2] != g[1] for p in r['people']): return f'{L} is a {g[1]}'
    except Exception as x: return f'broken: {x!r}'
def call(E): return A.ask(A.SYS, A.RULES + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {e['who']} | {e['title']}: {e['text']}" for e in E), 'medium', 1200, writes=False)
def table(k):
    n = f'run/r{k + 1:03}'; out = A.D + n + '.jsonl'
    if os.path.exists(out) or os.path.exists(STOP): return
    t0 = time.time(); A.first(n, k * N, min(TOTAL, (k + 1) * N)); E = json.load(open(A.D + n + '-in.json')); got = {}; tok = 0; notes = []
    for turn in range(3):
        need = [e for e in E if e['id'] not in got or fault(got[e['id']], e)]
        if not need: break
        if turn: notes.append(', '.join(f"{e['id']} {fault(got[e['id']], e) if e['id'] in got else 'missing'}" for e in need[:6]) + (f' and {len(need) - 6} more' if len(need) > 6 else ''))
        t, c = call(need); tok += c; ids = {e['id'] for e in need}
        for r in A.lines(t):
            if r.get('id') in ids: got[r['id']] = r
    bad = [e['id'] for e in E if e['id'] not in got or fault(got[e['id']], e)]
    if any(i not in got for i in bad): print(time.strftime('%H:%M'), n, 'NOT DONE, missing', bad[:8], flush=True); return
    open(out + '.tmp', 'w').write('\n'.join(json.dumps(got[e['id']], ensure_ascii=False) for e in E) + '\n'); os.rename(out + '.tmp', out)
    print(time.strftime('%H:%M'), n, len(E), 'rows', tok, 'tokens', round(time.time() - t0), 's', '| again: ' + ' || '.join(notes) if notes else '', '| LEFT ' + str(bad) if bad else '', flush=True)
def safe(k):
    try: table(k)
    except Exception as x: print(time.strftime('%H:%M'), k + 1, 'FAILED', repr(x)[:200], flush=True)
if __name__ == '__main__':
    a = sys.argv[1:]; K = range(-(-min(TOTAL, int(a[1])) // N)) if a[:1] == ['upto'] else [int(x[1:]) - 1 for x in a] or range(-(-TOTAL // N))
    with ThreadPoolExecutor(4) as ex: list(ex.map(safe, K))
    print('left:', [f'r{k + 1:03}' for k in K if not os.path.exists(f'{A.D}run/r{k + 1:03}.jsonl')])
