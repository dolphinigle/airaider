"""Reads the same people with the question whole and in parts, twice each: python3 -B run.py  -> raw/ans/<u>-<k>-<part>-<read>.json ; part: all, bodyhands, body, hands, life (sway: E-0744's swaylook.py). Goes on after a stop"""
import os, sys, json, glob, time; os.environ['CUT'] = 'cut2'; H = os.path.dirname(os.path.abspath(__file__)); V = glob.glob(H + '/../E-0738-*')[0]; sys.path[:0] = [H, V]; here = os.getcwd(); os.chdir(V); sys.argv, ARG = sys.argv[:1], sys.argv[1:]
from demo16 import *; from concurrent.futures import ThreadPoolExecutor as X; import parts as P, question as Qm; os.makedirs(H + '/raw/ans', exist_ok=True)
U = list(GAME) + ['wolfkin-man--mining-5', 'westerner-woman--frost-2', 'westerner-man--thrall-smithing-2', 'southerner-woman--thrall-ranged-4', 'dragonkin-man--crossbow-3', 'southerner-man--thrall-dual-wield-2', 'orc-woman--unarmed-3', 'westerner-man--thrall-cooking-5']
ASK = {'all': None, 'bodyhands': ['body', 'hands'], 'body': ['body'], 'hands': ['hands'], 'life': ['life']}
def one(z):
    u, k, a, n = z; f = f'{H}/raw/ans/{u}-{k}-{a}-{n}.json'
    if os.path.exists(f): return 1
    fr = load(u)[0]; g = read.G[k]; j = f'{H}/raw/ans/{u}-{k}-{a}-{n}.jpg'; at = montage([(m, fr[m]['im']) for m in g], j); size = Image.open(j).size; h = read.hint(u, g) + told(u, g); q = Qm.question(k, g, size, F.TYPES, h) if a == 'all' else P.text(ASK[a], k, g, size, F.TYPES, h)
    for t in range(4):
        m = {}
        try: d = js(call([(j, '')], q, m))
        except Exception as e: print('wait', z, repr(e)[:90], flush=True); time.sleep(20); continue
        if d and len({c.get('cell') for c in d.get('cells') or []} & set(g)) == len(g): json.dump(dict(answer=d, at=at, size=size, meta=m, words=len(q.split()), tries=t + 1), open(f, 'w')); os.remove(j); return 1
    print('FAILED', z, flush=True); return 0
if __name__ == '__main__':
    [fields(u) for u in U]; T = [(u, k, a, n) for n in (1, 2) for u in U for k in range(3) for a in ASK]; t0 = time.time()
    with X(int(os.environ.get('SLOTS', 8))) as ex: print(sum(ex.map(one, T)), 'of', len(T), round(time.time() - t0), 's ALLDONE', flush=True)
