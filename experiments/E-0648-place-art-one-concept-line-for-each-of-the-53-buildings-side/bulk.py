"""The rooms still to draw, tier by tier; every step skips what is there, so it may stop and start again. <way>: sub (the Codex subscription) or api (paid; needs SIZE=<w>x<h>, a size the designer has agreed)
  python3 bulk.py todo <tier>                 what is missing: rooms, front pieces, finished files
  python3 bulk.py draw <tier> <way> [n|id…]   the measure picture and prompt, then the drawing; n: only the first n; ids: only these
  python3 bulk.py check <tier> [id…]          Haiku's three reads -> raw/check/tier<t>.txt; only rooms not read yet, or the ids named
  python3 bulk.py again <id…>                 the old picture (and its front piece) moved to old/, so that draw takes it again
  python3 bulk.py front <tier> <way>          the second call for bars, counters and tables; after the rooms are right
  python3 bulk.py finish <tier>               the game's files and the page's pictures"""
import sys, os, re, subprocess, time; from concurrent.futures import ThreadPoolExecutor; import demo as D
H, X = D.H, D.F.X; TALL = X + '/raw/pics/tall/'; LANES = 4; SIZE = os.environ.get('SIZE'); has = lambda n: os.path.exists(f'{TALL}{n}.png'); py = [sys.executable]
def ids(t): return [i for i, r in D.IDS.items() if r['tier'] == t]
def fr(i): return i + ('-bars' if D.IDS[i]['b'] == 'Prison' else '-front')
def rooms(t): return [i for i in ids(t) if not has(i)]
def fronts(t): return [i for i in ids(t) if has(i) and 'front' in D.IDS[i] and not has(fr(i))]
def unfinished(t): return [i for i in ids(t) if has(i) and ('front' not in D.IDS[i] or has(fr(i))) and not (os.path.exists(p := f'{H}/raw/concepts/t/{i}-s.webp') and os.path.getmtime(p) >= max(os.path.getmtime(f'{TALL}{n}.png') for n in (i, fr(i)) if has(n)))]
def each(cmd, L, n=3):
    with ThreadPoolExecutor(n) as ex:
        for r in ex.map(lambda i: subprocess.run([*py, f'{H}/demo.py', cmd, i, *EXTRA], capture_output=True, text=True, cwd=H), L):
            if r.returncode: sys.exit(r.stderr[-800:])
def draw(J, way):   # [(picture's name, its reference)]
    if way == 'api':
        if not SIZE: sys.exit('No size agreed. Propose the size to the designer first (why a smaller one will not do, the price each and in all; D-1103 point 2671), then run with SIZE=<w>x<h>; the prompts (rooms.py, prompt.py) and trim.py name 3072 x 2048 and must be changed with it.')
        return subprocess.run([*py, 'api.py', 'high', SIZE, *[f'{n}:{f}' for n, f in J]], cwd=X, env={**os.environ, 'AT_ONCE': '16'})
    bad = [0]
    def one(j):
        if bad[0] >= 3: return
        r = subprocess.run([H + '/sub.sh', *j], capture_output=True, text=True); print(r.stdout.strip(), flush=True); bad[0] = bad[0]+1 if r.returncode else 0
    with ThreadPoolExecutor(LANES) as ex: list(ex.map(one, J))
    if bad[0] >= 3: sys.exit('STOPPED: three failures in a row; read the last lines above (used up? then wait for the reset and run the same command again)')
if __name__ == '__main__':
    k, a = sys.argv[1], sys.argv[2:]; EXTRA = []
    if k == 'again':
        for i in a:
            assert i in D.IDS, i
            for n in (i, fr(i)):
                if n != i and D.IDS[i]['b'] == 'Prison': continue   # bars do not depend on the cell's take
                if has(n): c = 1 + sum(re.fullmatch(re.escape(n) + r'-take\d+\.png', f) is not None for f in os.listdir(TALL + 'old')); os.rename(f'{TALL}{n}.png', f'{TALL}old/{n}-take{c}.png'); print(n, '-> old, take', c)
            if os.path.exists(f := f'{H}/raw/check/{i}.json'): os.remove(f)
        sys.exit()
    t = int(a[0]); assert t in (1, 2, 3, 4)
    if k == 'todo':
        for n, L in (('rooms to draw', rooms(t)), ('front pieces to draw', fronts(t)), ('to finish', unfinished(t))): print(f'tier {t}: {len(L)} {n}:', *L)
    elif k == 'draw':
        way = a[1]; assert way in ('sub', 'api'); way == 'sub' or SIZE or draw([], way); L = rooms(t); p = a[2:]; L = L[:int(p[0])] if p and p[0].isdigit() else [i for i in L if i in p] if p else L; EXTRA = ['sub'] if way == 'sub' else []
        each('ask', L); draw([(i, f'raw/mercs/{i}.png') for i in L], way)
    elif k == 'front':
        L = fronts(t); each('lift', L); draw([(fr(i), f'raw/mercs/{i}-whole.png') for i in L], a[1])
    elif k == 'check':
        L = a[1:] or [i for i in ids(t) if has(i) and not os.path.exists(f'{H}/raw/check/{i}.json')]; G = [i for i in L if D.IDS[i]['guests']]; f = f'{H}/raw/check/tier{t}.txt'; out = ''
        for s, l in (('check1.py', L), ('ceil.py', [i for i in L if D.IDS[i]['v'] == 'above']), ('ppl.py', G)):
            if l: r = subprocess.run([*py, f'{H}/{s}', *l], capture_output=True, text=True, cwd=H); out += f'=== {s}\n{r.stdout}{r.stderr[-500:]}'
        open(f, 'a').write(out); print(out)
    elif k == 'finish':
        if L := unfinished(t): subprocess.run([*py, f'{H}/finish.py', *L], cwd=H)
