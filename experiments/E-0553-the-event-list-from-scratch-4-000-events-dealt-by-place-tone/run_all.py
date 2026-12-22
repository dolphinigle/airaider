"""Runs the full writing, table by table, two side by side (D-1103 points 2059, 2062). A finished table is skipped, a started one goes on where it stopped, a usage limit waits (llm.py). python3 run_all.py [TABLES, e.g. f01 f02, or all]. To stop: touch raw/run/STOP (the tables in hand are finished first)."""
import glob, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
D = 'table/run/'; ENV = {**os.environ, 'RUN': '1', 'EVD': D, 'PYTHONUNBUFFERED': '1'}; os.makedirs('raw/run', exist_ok=True)
done = lambda t: os.path.exists(f'{D}{t}-events.jsonl' if t[0] == 'f' else f'{D}{t}.jsonl')
def table(t):
    if done(t) or os.path.exists('raw/run/STOP'): return
    t0 = time.time(); steps = [(f'{D}{t}-raw.jsonl', ['six.py' if t[0] == 'f' else 'full.py', t]), (None, ['six_check.py' if t[0] == 'f' else 'full_check.py', t, '2'])]
    with open(f'raw/run/{t}.log', 'a') as log:
        for out, cmd in steps:
            if out and os.path.exists(out): continue
            for again in range(2):
                if subprocess.run([sys.executable, *cmd], stdout=log, stderr=log, env=ENV).returncode == 0: break
            else: print(time.strftime('%H:%M'), t, 'FAILED at', cmd[0], flush=True); return
    print(time.strftime('%H:%M'), t, 'done in', round((time.time() - t0) / 60), 'min;', open(f'raw/run/{t}.log').read().strip().splitlines()[-1][:120], flush=True)
def lanes(T, n):
    """n lanes; the o tables one after the other, so that each sees the one before"""
    import threading
    L = threading.Lock(); left = list(T); busy = []
    def lane(_):
        while True:
            with L:
                t = next((x for x in left if x[0] == 'f' or not busy), None)
                if t is None:
                    if not left: return
                else: left.remove(t); busy.append(t) if t[0] == 'o' else None
            if t is None: time.sleep(20); continue
            try: table(t)
            finally:
                if t[0] == 'o': busy.remove(t)
    with ThreadPoolExecutor(n) as ex: list(ex.map(lane, range(n)))
if __name__ == '__main__':
    a = sys.argv[1:]; T = [f[len(D):-10] for f in sorted(glob.glob(D + '*-deal.json'))]; O = [t for t in T if t[0] == 'o']; F4 = [t for t in T if t[0] == 'f']
    if a[:1] != ['all']: T, n = a, 2
    else: T = [t for i in range(len(F4)) for t in (F4[i:i + 1] + (O[i // 2:i // 2 + 1] if i % 2 == 0 else []))]; n = int(a[1]) if a[1:] else 2  # an o table after every second f table
    T = [t for t in T if not done(t)]; print(len(T), 'tables,', n, 'side by side', flush=True); lanes(T, n); print('left:', [t for t in T if not done(t)])
