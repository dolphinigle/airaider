"""E-0809: rows.py: every drawn place's row in the form of assets v6/quest-ui/titles.json, key place/<place> -> raw/titles-places.json. Corrections of single places: fixes.json (see moves.py).
A row is built anew only when its table line, its correction, its pictures or moves.py changed (raw/rows/<place>.json), two places at a time. rows.py all: every row anew."""
import glob, hashlib, json, os, sys; from multiprocessing import Pool; import moves as V; from table import rows
S = V.here + '/raw/rows/'; OUT = V.here + '/raw/titles-places.json'
def one(a):
    r, fix, turn, mark = a; f = S + r['id'] + '.json'
    if os.path.exists(f) and json.load(open(f))['mark'] == mark: return 0
    row = {'plate': 'place/' + r['kind'], **V.build(r, None, fix, turn)}; json.dump({'mark': mark, 'row': row}, open(f, 'w')); return 1
def all_rows(anew=False):
    R, *_ = rows(); n = {}; F = json.load(open(V.here + '/fixes.json')); os.makedirs(S, exist_ok=True); todo = []; code = open(V.here + '/moves.py').read()
    for r in R:
        turn = n.get(r['kind'], 0); n[r['kind']] = turn + 1; need = 4 + V.count(r); P = [f"{V.CUT}{r['id']}-{k}.webp" for k in range(1, need + 1)]
        if all(map(os.path.exists, P)): todo.append((r, F.get(r['id']), turn, hashlib.md5(json.dumps([code, r, F.get(r['id']), turn, [(os.path.getsize(p), os.path.getmtime(p)) for p in P]]).encode()).hexdigest() + str(anew or '')))
    os.nice(0)
    with Pool(2) as pool: done = sum(pool.imap_unordered(one, todo, 4))
    print(done, 'rows built anew'); out = {'place/' + r['id']: json.load(open(S + r['id'] + '.json'))['row'] for r, *_ in todo}; json.dump(out, open(OUT, 'w'), separators=(',', ':')); return out
def saved(): return json.load(open(OUT))
if __name__ == '__main__': Q = all_rows('all' in sys.argv[1:]); print(len(Q), 'rows,', round(os.path.getsize(OUT) / max(1, len(Q))), 'bytes a row')
