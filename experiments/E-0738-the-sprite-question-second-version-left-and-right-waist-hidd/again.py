"""Those read before the two prompts came (D-1103 point 3924): prompt 2 again for the effects (without the swaying: E-0744 bulk_sway.py looks at that by itself), and the close-up of every weapon outside the work pictures. The first answers stay; final.py build puts these over them.
  SLOTS=8 python3 -u -B again.py bulk | names..   -> E-0737 raw/moves/<u>-<row>.json, raw/closeup/<u>.json; goes on after a stop; raw/STOP-again ends it; WAIT=unit,unit: starts when these have ended"""
import subprocess; from final import *; import closeup, question as QU
MV, CU = R + '/moves', R + '/closeup'; [os.makedirs(d, exist_ok=True) for d in (MV, CU)]; STOPS = lambda: STOP() or os.path.exists(R + '/STOP-again')
OLD = R + '/raw2-first'; os.makedirs(OLD, exist_ok=True); when = os.path.getmtime
def new(u, k):
    """this row's effects were asked for with the columns as they are now"""
    p, f, c = f'{read.RAW}/{u}-{k}.json', f'{MV}/{u}-{k}.json', f'{columns.OUT}/{u}.json'; return when(p) > when(c) and json.load(open(p)).get('parts') == 2 or os.path.exists(f) and when(f) > when(c)
def moves(u, k, fr):
    p = f'{read.RAW}/{u}-{k}.json'; r = json.load(open(p)); f = f'{MV}/{u}-{k}.json'
    if new(u, k): return
    if not os.path.exists(f'{OLD}/{u}-{k}.json') and columns.lacks(u, r['answer']): os.replace(p, f'{OLD}/{u}-{k}.json'); read.ask(u, k, fr); os.path.exists(p) or os.replace(f'{OLD}/{u}-{k}.json', p); return      # both prompts again, with Opus's columns
    g = read.G[k]; j = f'{read.FX}/tmp/mv-{u}-{k}.jpg'; at = montage([(n, fr[n]['im']) for n in g], j); assert at.keys() == r['at'].keys() and all(abs(p - q) < .01 for n in g for p, q in zip(at[n], r['at'][n])), 'the picture changed'
    e = read.moved(j, k, g, Image.open(j).size, read.hint(u, g), sway=False); os.remove(j)
    if e: json.dump({'answer': e[0], 'meta': e[1]}, open(f + '.part', 'w')); os.replace(f + '.part', f)
CELLS = ('idle', 'windup', 'attack', 'surprised', 'angry', 'celebrate', 'walk', 'walk-b')      # where an enchanted weapon can be seen
def weapons(u, fr):
    if not os.path.exists(f'{CU}/{u}.json'): closeup.weapons(json.loads(json.dumps(read.build(u, '', fr), default=float)), fr, f'{CU}/{u}.json', CELLS, call, js, F.END, read.SLOTS)
def more(u):
    if STOPS(): return 0
    try: fr = load(u)[0]; [moves(u, k, fr) for k in range(3)]; weapons(u, fr); return 1
    except (read.Stop, Limit): return 0
    except Exception as e: print('ERR', u, repr(e)[:300], flush=True); return 0
ready = lambda u: os.path.exists(f'{CU}/{u}.json') and all(new(u, k) for k in range(3))
if __name__ == '__main__':
    A = sys.argv[1:]; w = int(os.environ.get('SLOTS', 6)) + 2
    if A[:1] != ['bulk']:
        with TX(w) as X: print(sum(X.map(more, A)), 'of', len(A))
        [print(*build(u)) for u in A]; sys.exit()
    while any(subprocess.run(['systemctl', '--user', 'is-active', '-q', n]).returncode == 0 for n in os.environ.get('WAIT', '').split(',') if n): time.sleep(120)
    miss = 0; t0 = time.time(); n = 0
    while not STOPS() and miss < 3:
        now = [u for u in read.order() if full(u) and cut(u) and not ready(u)]; print(time.strftime('%d %H:%M'), len(now), 'left, done now', n, flush=True)
        if not now: break
        with TX(w) as X: k = sum(X.map(more, now[:200])); n += k
        if not k: miss += 1; time.sleep(300)
    print('END', time.strftime('%d %H:%M'), n, flush=True)
