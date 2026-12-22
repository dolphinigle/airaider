"""E-0621: writes the splash and faces of whole tables with E-0620's write.py, in waves so a later batch sees the earlier ones; then three rounds of the text reads, each followed by rewriting what was named. Thralls after their own table's mercs. Resumes: a finished batch or round is skipped.
  python3 all.py AT_ONCE TABLE..   -> E-0620/TABLE-merc|thrall/, log in raw/TABLE.log"""
import concurrent.futures as cf, glob, json, os, subprocess, sys, time
H = os.path.dirname(os.path.abspath(__file__)); W = glob.glob(H + '/../E-0620-*')[0]; os.makedirs(H + '/raw', exist_ok=True)
def table(t):
    t0 = time.time()
    with open(f'{H}/raw/{t}.log', 'a') as log:
        def w(*a):
            p = subprocess.run(['python3', '-B', 'write.py', *a], cwd=W, stdout=log, stderr=subprocess.STDOUT); log.flush()
            if p.returncode: raise RuntimeError(f'{t} {a}')
        for k, nb in (('merc', 9), ('thrall', 5)):
            O = f'{W}/{t}-{k}'; todo = [n for n in range(1, nb + 1) if not os.path.exists(f'{O}/batches/{n}.json')]
            for i in range(0, len(todo), 3): w(t, k, 'batch', *map(str, todo[i:i + 3]))
            for r in (1, 2, 3):
                if os.path.exists(f'{O}/done-{r}'): continue
                if not os.path.exists(f'{O}/alike-{r}.json'): w(t, k, 'alike')
                A = json.load(open(f'{O}/alike-{r}.json')); N = {}
                for q in ('poses', 'mercs', 'sense'):
                    for a in A.get(q, []): N[a['id']] = ('Cannot be drawn: ' if q == 'sense' else 'Too close to another picture: ') + a['why']
                if N: json.dump(N, open(f'{O}/notes-{r}.json', 'w'), indent=1, ensure_ascii=False); w(t, k, 'redo', f'notes-{r}.json')
                if A['faces']: w(t, k, 'faces', f'alike-{r}.json')
                open(f'{O}/done-{r}', 'w').close(); print(t, k, 'round', r, {q: len(v) for q, v in A.items()}, round((time.time() - t0) / 60), 'min', flush=True)
            w(t, k, 'count')
def safe(t):
    try: table(t); print(t, 'DONE', flush=True)
    except Exception as e: print(t, 'STOPPED', e, flush=True)
with cf.ThreadPoolExecutor(int(sys.argv[1])) as e: list(e.map(safe, sys.argv[2:]))
