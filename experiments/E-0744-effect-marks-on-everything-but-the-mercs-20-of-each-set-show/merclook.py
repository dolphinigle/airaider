"""The second look for mercs and thralls, as the enemies had it (unitcheck.py: "is this the right spot for it?"): the first look's effects, six a sheet, on E-0737's cut pictures. What gets "no" is left out by unitgame.py.
  SLOTS=10 python3 -u -B merclook.py [--count | ID ..]   -> raw/bulk/cast-seen/<n>.json {sheet: {picture: [verdict of each effect, in order]}}, 60 sheets a file; goes on after a stop; raw/STOP-merclook ends it"""
import os, sys, glob, json, random, time, collections; H = os.path.dirname(os.path.abspath(__file__)); PICS = os.path.realpath(H + '/raw') + '/mercpics'; os.environ['UPICS'] = PICS; os.makedirs(PICS + '/i', exist_ok=True)
from PIL import Image; Y = glob.glob(H + '/../E-0737-*')[0] + '/raw'; ARG, sys.argv = sys.argv[1:], sys.argv[:1]; import unitcheck as C; from concurrent.futures import ThreadPoolExecutor as X
N, SL, OUT = 60, int(os.environ.get('SLOTS', '6')), H + '/raw/bulk/cast-seen'; os.makedirs(OUT, exist_ok=True)
def cut(u):
    D = json.load(open(f'{Y}/data2/{u}.json'))['frames']; B = json.load(open(f'{Y}/cut2/{u}.json'))['frames']; A = [({'k': u, 'name': u}, n, i, e) for n, f in D.items() for i, e in enumerate(f['effects']) if e['kind'] in C.K]
    if A: im = Image.open(f'{Y}/cut2/{u}.png').convert('RGBA'); [im.crop(tuple(B[n]['box'])).save(f'{PICS}/i/{u}-{n}.webp', quality=80, method=2) for n in {a[1] for a in A}]
    return A
def chunk(n, L):
    with X(3) as ex: A = sum(ex.map(cut, L), [])
    G = [A[i:i + 6] for i in range(0, len(A), 6)]
    with X(SL) as ex: V = sum(ex.map(C.sheet, [(f'm{n}-{i}', [(a[0], a[1], None, a[3]) for a in g]) for i, g in enumerate(G)]), [])
    assert V.count('?') <= .03 * len(V) + 1, 'the look failed'; O = {u: {} for u in L}
    for (u, p, i, _), v in zip(A, V): O[u['k']].setdefault(p, {})[i] = v
    f = f'{OUT}/{n:03}.json'; json.dump(O, open(f + '.part', 'w')); os.replace(f + '.part', f); [os.remove(p) for u in L for p in glob.glob(f'{PICS}/i/{u}-*.webp')]; return collections.Counter(V)
def again(L):
    """people new or drawn again: what was said of their old pictures goes out of its file, the new answer stands in a file of its own"""
    for f in glob.glob(OUT + '/*.json'):
        D = json.load(open(f)); old = [D.pop(u) for u in L if u in D]
        if old: json.dump(D, open(f + '.part', 'w')); os.replace(f + '.part', f)
    n = 1 + max([9000] + [int(os.path.basename(f)[:-5]) for f in glob.glob(OUT + '/*.json')]); return chunk(n, L)
if __name__ == '__main__':
    W = [a for a in ARG if not a.startswith('--')]
    if W: print(dict(again(W))); sys.exit()
    U = sorted(os.path.basename(f)[:-5] for f in glob.glob(Y + '/data2/*.json')); random.seed(17); random.shuffle(U); P = [U[i:i + N] for i in range(0, len(U), N)]; left = [n for n in range(len(P)) if not os.path.exists(f'{OUT}/{n:03}.json')]; print(len(U), 'sheets,', len(P) - len(left), 'of', len(P), 'files done', flush=True); fails = 0
    while left and '--count' not in ARG:
        if os.path.exists(H + '/raw/STOP-merclook'): sys.exit('stopped')
        n, t = left[0], time.time()
        try: v = chunk(n, P[n]); left.pop(0); fails = 0; print(time.strftime('%d %H:%M'), n, dict(v), f'{time.time() - t:.0f} s,', len(left), 'files left', flush=True)
        except Exception as e:
            fails += 1; print(time.strftime('%d %H:%M'), 'AGAIN', n, repr(e)[:200], flush=True); time.sleep(min(1200, 60 * 2 ** fails))
            if fails == 8: left.append(left.pop(0)); fails = 4
    if not left: print('END', time.strftime('%d %H:%M'), flush=True)
