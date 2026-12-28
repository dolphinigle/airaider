"""Plans the pictures of the whole first run (table/art/first.json, one story an event), 100 a table, four tables side by side (D-1103 points 2098 to 2110).
python3 art_run.py upto 1600 (the first 1,600; then the sanity check, then the next step: 3200, 6557), or r001 r002 .., or nothing for all. Finished tables (table/art/run/rNNN.jsonl) are skipped, a usage limit waits (llm.py, RUN=1), faulty or missing rows are asked for again.
python3 art_run.py rest upto 400 | rest s001 .. | rest: every other story (table/art/rest.json, dealt once by `deal`): the other stories of one event stand in one table and see the picture already planned for it; into table/art/rest/sNNN.jsonl.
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
        if r.get('behind') not in ('nobody', 'a few', 'a crowd') or (r['behind'] == 'nobody') != (not r['others']): return 'who is behind'  # D-1103 point 3261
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
def call(E, seen=''): return A.ask(A.SYS, A.RULES + seen + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {e['who']} | {e['title']}: {e['text']}" for e in E), 'medium', 1200, writes=False)
def deal():  # every story the first run has not planned, events in the order of the first run's list, whole events, about 100 a table
    F = [x['id'] for x in json.load(open(A.D + 'first.json'))]; E = {e['id']: e for e in A.everything()}; T = [[]]
    for f in F:
        ev = f.rsplit('-', 1)[0]; ids = [i for k in range(len(E[ev].get('cards') or [1])) if (i := f'{ev}-{k + 1}') != f]
        if len(T[-1]) + len(ids) > N: T.append([])
        T[-1] += ids
    os.makedirs(A.D + 'rest', exist_ok=True); json.dump(T, open(A.D + 'rest.json', 'w')); print(len(T), 'tables', sum(map(len, T)), 'stories')
def seen(need, plans):  # the pictures already planned for the same events
    ev = {e['id'].rsplit('-', 1)[0] for e in need}; ids = {e['id'] for e in need}
    L = [f"{i}: {r['place']}; {', '.join(f'{p[1]} {p[2]}' for p in r['people']) or 'no people'}; {r['hour']}; {r['view']}" for i, r in plans.items() if i.rsplit('-', 1)[0] in ev and i not in ids]
    return 'Already planned, other stories of the same events. Write nothing for these; give your stories of the same event other people, places, hours and views, as far as the story allows:\n' + '\n'.join(L) + '\n\nThe stories to plan now:\n' if L else ''
def table(k, rest=False):
    n = f'rest/s{k + 1:03}' if rest else f'run/r{k + 1:03}'; out = A.D + n + '.jsonl'
    if os.path.exists(out) or os.path.exists(STOP): return
    t0 = time.time()
    if rest: ALL = {e['id']: e for e in A.everything()}; A.save(n, [A.row(ALL[i.rsplit('-', 1)[0]], int(i.rsplit('-', 1)[1]) - 1) for i in json.load(open(A.D + 'rest.json'))[k]])
    else: A.first(n, k * N, min(TOTAL, (k + 1) * N))
    E = json.load(open(A.D + n + '-in.json')); got = {}; tok = 0; notes = []
    for turn in range(3):
        need = [e for e in E if e['id'] not in got or fault(got[e['id']], e)]
        if not need: break
        if turn: notes.append(', '.join(f"{e['id']} {fault(got[e['id']], e) if e['id'] in got else 'missing'}" for e in need[:6]) + (f' and {len(need) - 6} more' if len(need) > 6 else ''))
        t, c = call(need, seen(need, {**FIRST, **got}) if rest else ''); tok += c; ids = {e['id'] for e in need}
        for r in A.lines(t):
            if r.get('id') in ids: got[r['id']] = r
    bad = [e['id'] for e in E if e['id'] not in got or fault(got[e['id']], e)]
    if any(i not in got for i in bad): print(time.strftime('%H:%M'), n, 'NOT DONE, missing', bad[:8], flush=True); return
    open(out + '.tmp', 'w').write('\n'.join(json.dumps(got[e['id']], ensure_ascii=False) for e in E) + '\n'); os.rename(out + '.tmp', out)
    print(time.strftime('%H:%M'), n, len(E), 'rows', tok, 'tokens', round(time.time() - t0), 's', '| again: ' + ' || '.join(notes) if notes else '', '| LEFT ' + str(bad) if bad else '', flush=True)
def safe(k, rest):
    try: table(k, rest)
    except Exception as x: print(time.strftime('%H:%M'), k + 1, 'FAILED', repr(x)[:200], flush=True)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['deal']: sys.exit(deal())
    rest = a[:1] == ['rest']; a = a[rest:]; sizes = list(map(len, json.load(open(A.D + 'rest.json')))) if rest else [N] * -(-TOTAL // N); FIRST = {}
    if rest: FIRST = {r['id']: r for k in range(-(-TOTAL // N)) for r in A.load(f'{A.D}run/r{k + 1:03}.jsonl')}
    K = [k for k in range(len(sizes)) if sum(sizes[:k]) < int(a[1])] if a[:1] == ['upto'] else [int(x[1:]) - 1 for x in a] or range(len(sizes))
    with ThreadPoolExecutor(int(os.environ.get('LANES', 4))) as ex: list(ex.map(lambda k: safe(k, rest), K))
    d = 'rest/s' if rest else 'run/r'; print('left:', [f'{d}{k + 1:03}' for k in K if not os.path.exists(f'{A.D}{d}{k + 1:03}.jsonl')])
