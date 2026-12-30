"""The bulk run of the accepted sets (D-1103 points 3804, 3806): mark.py's words, look and checks, then verify.py's close-up look; "no" goes out.
  python3 -B bulk.py fort season back quest curio other     -> raw/bulk/<set>/<n>.json, 60 pictures a file; goes on after a stop; raw/STOP-bulk ends it
  python3 -B bulk.py --count fort ..                  what is done, no call made
A picture whose look failed is never kept: its file waits and is tried again, so a used-up limit only pauses the run."""
import sys, time; from mark import *; import mark, verify; N, SL = 60, int(os.environ.get('SLOTS', '5')); STOP = H + '/raw/STOP-bulk'
def good(k, f):     # as keep(), but a failed answer is not written down
    p = f'{H}/raw/a/{k}.json'
    if os.path.exists(p) and not (r := json.load(open(p))).get('failed'): return r
    r = f(); assert not r.get('failed'), k; json.dump(r, open(p + '.part', 'w')); os.replace(p + '.part', p); return r
mark.keep = good
def look(s, o):
    if s in ('curio', 'other'): import curio2; return curio2.mark(o)
    return check(o, good('l-' + o['id'], lambda: ask(s, o)))
def sides(s, o): m = o['marks']; return [('pic', m)] if s not in ('curio', 'other') else [('pic', m['before']), ('pic2', m['after'])]
def chunk(s, n, O):
    f = f'{H}/raw/bulk/{s}/{n:03}.json'
    if s == 'back': [o.update(told={'effects': [], 'sways': []}) for o in O]
    elif s in ('curio', 'other'): import curio2; curio2.say(O)
    else: words(s, O)
    with X(SL) as ex:
        for o, r in zip(O, ex.map(lambda o: look(s, o), O)): o['marks'] = r
    A = [(o, k, e) for o in O for k, m in sides(s, o) for e in m['effects']]; G = [A[i:i + 12] for i in range(0, len(A), 12)]
    with X(SL) as ex: V = sum(ex.map(verify.sheet, [(f'{s}{n}-{i}', g) for i, g in enumerate(G)]), [])
    assert V.count('?') <= .05 * len(V) + 1, 'the second look failed'
    for (_, _, e), v in zip(A, V): e['seen'] = v
    for o in O:
        for _, m in sides(s, o): m['dropped'] += [(e['kind'] + ' on ' + str(e.get('on')), 'not there, second look') for e in m['effects'] if e['seen'] == 'no']; m['effects'] = [e for e in m['effects'] if e['seen'] != 'no']
        o.pop('off', None); [o.update({k: os.path.relpath(o[k], W)}) for k in ('pic', 'pic2', 'front') if o.get(k)]; s in ('curio', 'other') and o.update(marks=o['marks'])
    json.dump(O, open(f + '.part', 'w'), ensure_ascii=False); os.replace(f + '.part', f); return len(V), sum(v == 'no' for v in V)
if __name__ == '__main__':
    A = sys.argv[1:]; cnt = '--count' in A
    for s in [a for a in A if a != '--count']:
        os.makedirs(f'{H}/raw/bulk/{s}', exist_ok=True); O = sorted(pick(s, 10 ** 9, 17), key=lambda o: o['id']); random.seed(17); random.shuffle(O); C = [O[i:i + N] for i in range(0, len(O), N)]; left = [n for n in range(len(C)) if not os.path.exists(f'{H}/raw/bulk/{s}/{n:03}.json')]; print(s, len(O), 'pictures,', len(C) - len(left), 'of', len(C), 'files done', flush=True); fails = 0
        while left and not cnt:
            if os.path.exists(STOP): sys.exit('stopped')
            n = left[0]; t = time.time()
            try: a, b = chunk(s, n, json.loads(json.dumps(C[n]))); left.pop(0); fails = 0; print(time.strftime('%H:%M'), s, n, f'{a} marks, {b} out, {time.time() - t:.0f} s,', len(left), 'files left', flush=True)
            except Exception as e:
                fails += 1; print(time.strftime('%H:%M'), 'AGAIN', s, n, repr(e)[:200], flush=True); time.sleep(min(1200, 60 * 2 ** fails))
                if fails == 8: left.append(left.pop(0)); fails = 4
