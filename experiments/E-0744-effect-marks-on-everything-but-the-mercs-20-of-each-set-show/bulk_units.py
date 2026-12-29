"""All envoys and enemies (D-1103 point 3811: "enemies are good", "the rest are fine"): units.py's reading, unitcheck.py's second look; whoever has a wrong mark is read once more and keeps, for each picture and effect, the mark that passes.
  SET=envoy|enemy python3 -B bulk_units.py [--count]    -> raw/bulk/<set>/<n>.json, 24 a file; goes on after a stop; raw/STOP-bulk ends it
  The cut-out pictures stay in raw/units/cut/<id>-<pose>.png: the points are pixels of these, with 8 clear pixels added on every side (units.py load())."""
import os, sys, time, json, glob, random; SET = os.environ['SET']; H = os.path.dirname(os.path.abspath(__file__)); os.environ['UPICS'] = f'{H}/raw/upics/effect-marks'; os.makedirs(os.environ['UPICS'] + '/i', exist_ok=True)
import units as Un, unitcheck as Ck; from concurrent.futures import ThreadPoolExecutor as X; Un.PG = f'{H}/raw/upics'; N, SL = 24, int(os.environ.get('SLOTS', '5')); read = Un.read
def everyone():
    if SET == 'envoy': return Un.people(72, 17)
    for f in sorted(glob.glob(Un.EN + '/drawn/*.json')):
        for k, v in json.load(open(f)).items():
            if any(os.path.exists(f'{Un.SHEET}{k}.{e}') for e in ('png', 'webp')) and v['art']: c = v['concept']; Un.PEOPLE[k] = {'name': f"{c['archetype']} of the {c['faction']} ({c['rank']})", 'who': c['who'], 'kit': str(c.get('weapon')), 'heightCm': 180, 'art': {**v['art'], 'surprised': ''}}
    return sorted(k for k in Un.PEOPLE if '-' in k and '/' not in k)
def look(L):
    """[(unit data)] -> every mark gets 'seen'"""
    A = [(u, n, f, e) for u in L for n, f in u['f'].items() for e in f['fx'] if e['kind'] in Ck.K]; G = [A[i:i + 6] for i in range(0, len(A), 6)]
    with X(SL) as ex: V = sum(ex.map(Ck.sheet, [(f'{SET}{os.getpid()}-{i}', g) for i, g in enumerate(G)]), [])
    assert V.count('?') <= .05 * len(V) + 1, 'the second look failed'; [a[3].update(seen=v) for a, v in zip(A, V)]
def again(u):
    fr = Un.load(u)[0]; [read.ask(u, k, fr, '-r') for k in range(3) if read.G[k]]; return Un.data(u, '-r')
def chunk(n, L):
    with X(SL) as ex: K = [u for u in ex.map(Un.one, L) if u]
    assert len(K) >= .8 * len(L), 'most readings failed'; O = []
    for u in K:
        try: O.append(Un.data(u))
        except Exception as e: print('BUILD', u, repr(e)[:160], flush=True)
    look(O); bad = [o for o in O if any(e.get('seen') == 'no' for f in o['f'].values() for e in f['fx'])]; no = sum(e.get('seen') == 'no' for o in O for f in o['f'].values() for e in f['fx']); R = {}
    def try2(o):
        try: return again(o['k'])
        except Exception as e: print('AGAIN failed', o['k'], repr(e)[:120], flush=True)
    with X(SL) as ex: R = {r['k']: r for r in ex.map(try2, bad) if r}
    look(list(R.values())); won = 0
    for o in O:
        for p, f in o['f'].items():
            new = [e for e in (R.get(o['k'], {}).get('f', {}).get(p, {}).get('fx') or []) if e.get('seen') in ('yes', 'near')]; keep = []
            for e in f['fx']:
                if e.get('seen') != 'no': keep.append(e); continue
                m = next((x for x in new if x['kind'] == e['kind'] and x not in keep), None); keep += [m] if m else []; won += bool(m)
            f['fx'] = keep
        o['read'] = o['k'] in {u['k'] for u in bad} and 2 or 1
    f = f'{H}/raw/bulk/{SET}/{n:03}.json'; json.dump(O, open(f + '.part', 'w'), ensure_ascii=False); os.replace(f + '.part', f); [os.remove(p) for u in L for p in glob.glob(f"{os.environ['UPICS']}/i/{u}-*")]
    return len(O), sum(len(f['fx']) for o in O for f in o['f'].values()), no, won, [u for u in L if u not in {o['k'] for o in O}]
if __name__ == '__main__':
    U = everyone(); Un.SET = SET; Un.setup(); random.seed(17); U = sorted(U); random.shuffle(U); os.makedirs(f'{H}/raw/bulk/{SET}', exist_ok=True); C = [U[i:i + N] for i in range(0, len(U), N)]; left = [n for n in range(len(C)) if not os.path.exists(f'{H}/raw/bulk/{SET}/{n:03}.json')]; print(SET, len(U), 'units,', len(C) - len(left), 'of', len(C), 'files done', flush=True); fails = 0
    while left and '--count' not in sys.argv:
        if os.path.exists(H + '/raw/STOP-bulk'): sys.exit('stopped')
        n, t = left[0], time.time()
        try: a, m, no, won, out = chunk(n, C[n]); left.pop(0); fails = 0; print(time.strftime('%H:%M'), SET, n, f'{a} units, {m} marks, {no} were wrong, {won} found again, {time.time() - t:.0f} s,', len(left), 'files left', out or '', flush=True)
        except Exception as e:
            fails += 1; print(time.strftime('%H:%M'), 'AGAIN', SET, n, repr(e)[:200], flush=True); time.sleep(min(1200, 60 * 2 ** fails))
            if fails == 8: left.append(left.pop(0)); fails = 4
