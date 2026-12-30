"""The sway look on everybody whose other marks are done (D-1103 point 3898: "for the finished just ask them to only mark the swaying stuffs"): swaylook.py's two questions about the standing picture. The other marks are not touched.
  SLOTS=8 python3 -u -B bulk_sway.py [--count]   -> raw/a/loose2-<id>.json: each loose thing's name, side (behind/front), curve of seven points, outline; in pixels of the cut idle picture. Goes on after a stop; raw/STOP-sway ends it.
  WAIT=unit,unit: starts only when these user units have ended (4 cores)"""
import sys, os, glob, time, json, shutil, subprocess; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); T = f'{H}/raw/sway-tmp'; os.makedirs(T + '/tmp/sw', exist_ok=True); os.environ['CLAUDE_JOB_DIR'] = T; SL = int(os.environ.get('SLOTS', '5'))
import swaylook as L; from PIL import Image; L.print = lambda *a, **k: print(*a, **k, flush=True); people = L.idle; CUT = f'{H}/raw/units/cut/'
def idle(u):
    f = f'{CUT}{u}-idle.png'; return (Image.open(f).convert('RGBA'),) if os.path.exists(f) else people(u)
L.idle = idle; Y = glob.glob(H + '/../E-0737-*/raw')[0]
def todo():
    U = [os.path.basename(f)[:-7] for f in glob.glob(Y + '/raw2/*-0.json')]; U = [u for u in U if os.path.exists(f'{Y}/cut2/{u}.json')]
    for f in glob.glob(H + '/raw/bulk/e*/*.json'):
        if '/enemy/' in f or '/envoy/' in f: U += [o['k'].replace('/', '--') for o in json.load(open(f)) if 'k' in o]
    return sorted({u for u in U if not os.path.exists(f'{H}/raw/a/loose2-{u}.json')})
def second(P):
    """cut, bend, look again; what is bad stays still (swaycheck.py), in three processes"""
    Q = [u for u in P if os.path.exists(f'{H}/raw/a/loose2-{u}.json') and json.load(open(f'{H}/raw/a/loose2-{u}.json')) and not os.path.exists(f'{H}/raw/swaycut/{u}.json')]
    R = [subprocess.Popen([sys.executable, '-B', H + '/swaycheck.py', *Q[i::3]], stdout=subprocess.DEVNULL, stderr=open(H + '/raw/sway-check.err', 'a')) for i in range(3) if Q[i::3]]; [r.wait() for r in R]
    S = [json.load(open(f)) for u in Q for f in [f'{H}/raw/a/seen-{u}.json'] if os.path.exists(f)]; V = [v[:3].upper() for s in S for v in s.values()]; return len(Q), sum(os.path.exists(f'{H}/raw/swaycut/{u}.json') for u in Q), {k: V.count(k) for k in ('GOO', 'SMA', 'BAD')}
def one(u):
    try: return len(L.loose(u))
    except Exception as e: print('FAILED', u, repr(e)[:120], flush=True); return None
    finally: [os.remove(f) for f in glob.glob(f'{T}/tmp/sw/lk-{u}.png') + glob.glob(f'{T}/tmp/sw/lk-{u}-[0-9].png')]
if __name__ == '__main__':
    U = todo(); print(len(U), 'to look at', U[:2], U[-2:], flush=True)
    if '--count' in sys.argv: sys.exit()
    up = lambda n: subprocess.run(['systemctl', '--user', 'is-active', '-q', n]).returncode == 0
    while any(up(n) for n in os.environ.get('WAIT', '').split(',') if n): time.sleep(120)
    miss = 0
    while (U := todo()) and miss < 3:
        if os.path.exists(H + '/raw/STOP-sway'): print('stopped'); break
        t = time.time(); P = U[:200]
        with X(SL) as ex: R = list(ex.map(one, P))
        bad = R.count(None); miss = miss + 1 if bad > 20 else 0; print(time.strftime('%d %H:%M'), len(P), 'looked at,', sum(r or 0 for r in R), 'loose things,', R.count(0), 'with none,', bad, 'failed,', round(time.time() - t), 's,', len(U) - len(P) + bad, 'left', flush=True)
        t = time.time(); n, ok, v = second(P); print('   checked', ok, 'of', n, 'people', v, round(time.time() - t), 's', flush=True)
        if len(U) <= 200 and bad == len(U): break
    L = [os.path.basename(f)[7:-5] for f in glob.glob(H + '/raw/a/loose2-*.json')]
    for i in range(0, len(L), 300):      # whoever was looked at before the check existed, or fell out of it
        if os.path.exists(H + '/raw/STOP-sway'): break
        r = second(L[i:i + 300]); r[0] and print('   late', r, flush=True)
    print('done', len(todo()), 'left', flush=True)
