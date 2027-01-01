"""What is heavy for our people after the drawing (cut, pairs, the sway files, the game files, the checks of the cut), in rounds of at most four minutes, so that the other folders' builds go first:
  ./rounds.sh      takes the shared lock for one round at a time, only when nobody else waits for it (at most 30 minutes), until all is done
  python3 -B rounds.py left      what is not done yet"""
import sys, os, glob, json, time, subprocess; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: os.path.realpath(glob.glob(f'{H}/../E-0{n}-*')[0]); R, D = X(737), X(744); E = os.path.exists; t = lambda f: os.path.getmtime(f) if E(f) else 0
N = open(H + '/raw/label.txt').read().split() + open(X(784) + '/raw/label.txt').read().split(); NEW = open(H + '/late.txt').read().split()
def jobs():
    S = {u for f in glob.glob(D + '/raw/bulk/cast-seen/7[68]*.json') for u in json.load(open(f))}; c = lambda u: E(f'{R}/raw/cut2/{u}.json'); rd = lambda u: E(f'{R}/raw/raw2/{u}-2.json') and E(f'{R}/raw/raw2/{u}-0.json') and E(f'{R}/raw/raw2/{u}-1.json'); pr = lambda u: E(f'{R}/raw/pairs/{u}.json'); cast = lambda u: f'{D}/raw/game/cast/{u}.json'
    yield 'cut', R, 'cutter.py', 5, [u for u in N if not c(u)], False
    yield 'pairs', R, 'pairs_all.py', 12, [u for u in N if not pr(u) and rd(u)], [u for u in N if not pr(u)]
    for s in ('lines', 'lost', 'gaps'): yield s, R, s + '.py', 20, NEW if all(map(c, NEW)) and not E(f'{H}/raw/check2-{s}.txt') else [], not E(f'{H}/raw/check2-{s}.txt')
    sw = lambda u: f'{D}/raw/swaycut/{u}.json'; yield 'sway files', D, 'swaygame.py', 24, [u for u in N if E(sw(u)) and t(f'{D}/raw/game/sway/{u}.json') < t(sw(u)) and json.load(open(sw(u)))['parts']], False
    old = lambda u: t(cast(u)) < max(t(f'{R}/raw/data2/{u}.json'), t(f'{R}/raw/pairs/{u}.json')); yield 'game files', D, 'unitgame.py cast', 60, [u for u in N if pr(u) and u in S and E(f'{R}/raw/data2/{u}.json') and old(u)], [u for u in N if old(u)]
if __name__ == '__main__':
    if sys.argv[1:] == ['left']:
        L = {n: len(L if w is False else w if isinstance(w, list) else ['x'] * w) for n, *_, L, w in jobs()}; print({k: v for k, v in L.items() if v}); sys.exit(0 if any(L.values()) else 1)
    if sys.argv[1:] == ['ready']: sys.exit(0 if any(L for *_, L, _ in jobs()) else 1)
    t0 = time.time(); bad = set()
    while time.time() - t0 < 240:
        j = next(((n, d, s, k, L) for n, d, s, k, L, _ in jobs() if L and n not in bad), None)
        if not j: break
        n, d, s, k, L = j; a = time.time(); r = subprocess.run(['python3', '-B', *s.split(), *L[:k]], cwd=d, capture_output=True, text=True); 
        if n in ('lines', 'lost', 'gaps'): open(f'{H}/raw/check2-{n}.txt', 'w').write(r.stdout + r.stderr)
        if r.returncode: bad.add(n)
        print(time.strftime('%H:%M'), n, len(L[:k]), 'of', len(L), f'{time.time() - a:.0f} s', r.stdout.strip()[-120:].replace('\n', ' | ') if not r.returncode else 'FAILED ' + r.stderr[-300:], flush=True)
