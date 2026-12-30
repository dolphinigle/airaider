"""The final look at every merc and thrall sheet (D-1103 points 3782, 3783, 3787): this folder's question, with the pose table's columns, on E-0737's cut-outs (raw/cut2).
Everything lands in E-0737's raw/: answers raw/raw2/<u>-<row>.json, data raw/data2/<u>.json. Sheets not cut yet are waited for; a person without columns gets them on the way.
  SLOTS=8 python3 -u -B final.py bulk     goes on after a stop; E-0737 raw/STOP ends it (the cutter too), raw/STOP-read only this
  python3 -B final.py names..             only these, read and built
  python3 -B final.py build [names..]     answers -> data"""
import glob; from concurrent.futures import ThreadPoolExecutor as TX, ProcessPoolExecutor as PX; from fxlib import *; import read, columns, closeup
R = os.path.realpath(glob.glob(HERE + '/../E-0737-*/raw')[0]); CUT = R + '/cut2'
read.FX = R; read.RAW, read.DATA, read.OVER = R + '/raw2', R + '/data2', R + '/overlay2'; [os.makedirs(d, exist_ok=True) for d in (read.RAW, read.DATA, read.OVER, R + '/tmp')]
def load(u):
    m = json.load(open(f'{CUT}/{u}.json')); S = Image.open(f'{CUT}/{u}.png').convert('RGBA'); return {n: {'im': S.crop(tuple(f['box'])), 'at': f['at'], 'cell': f['cell']} for n, f in m['frames'].items()}, m['size'], m['notes']
h0 = read.hint; read.load = load; read.hint = lambda u, g: h0(u, g) + columns.told(u, g)
read.struck = columns.struck; STOP = lambda: os.path.exists(R + '/STOP') or os.path.exists(R + '/STOP-read'); full = lambda u: all(os.path.exists(f'{read.RAW}/{u}-{k}.json') for k in range(3)); cut = lambda u: os.path.exists(f'{CUT}/{u}.json')
def one(u):
    if STOP(): return 0
    try: columns.columns(u); fr = load(u)[0]; [read.ask(u, k, fr) for k in range(3)]; return 1
    except (read.Stop, Limit): return 0
    except Exception as e: print('ERR', u, repr(e)[:300], flush=True); return 0
def build(u):
    """the data of one person: what Haiku found, and from the columns what it left out"""
    fr, size, notes = load(u); D = json.loads(json.dumps(read.build(u, '', fr), default=float)); T = columns.columns(u); D['size'] = size; D['flags'] += notes; D['table'] = {k: T[k] for k in ('things', 'attack', 'flies', 'weapon')}
    S = read.struck(u, list(D['frames'])); closeup.put(D, f'{R}/closeup/{u}.json')
    for n, f in D['frames'].items():
        if n not in S: f['contact'] = None      # a spot of the blow only where the text names something struck (point 3924)
    for n, f in D['frames'].items():
        c = T['cells'].get(n, {}); f['sound'] = [c['sound'], columns.how(c['sound'])] if c.get('sound') else None; f['table'] = {k: v for k, v in c.items() if k != 'sound'}
    a = D['frames'].get('attack')
    if a:
        a['attack'] = a.get('attack') if a.get('attack') not in (None, '', 'none') else T['attack']
        if T['flies'] and not a.get('leaves'):
            P = a['points']; at = next((i['emit'] for i in a['items'] if i.get('emit')), None) or P.get('mouth' if a['attack'] == 'breathe' else 'handR') or P.get('handL') or P.get('chest')
            if at: a['leaves'] = [{'at': at, 'what': T['flies']['what'], 'from': 'table'}]
    t = f'{read.DATA}/{u}.json.part'; json.dump(D, open(t, 'w'), ensure_ascii=False, separators=(',', ':')); os.replace(t, t[:-5]); return u, len(D['frames']), D['missing'], bool(a and a['points'])
if __name__ == '__main__':
    A = sys.argv[1:]; w = int(os.environ.get('SLOTS', 6)) + 2
    if A[:1] == ['build']:
        U = A[1:] or [u for u in read.order() if full(u)]
        with PX(2) as X: L = list(X.map(build, U, chunksize=4))
        print(len(L), 'built; missing pictures:', [(u, m) for u, n, m, _ in L if m][:20]); sys.exit()
    if A[:1] != ['bulk']:
        with TX(w) as X: print('read', sum(X.map(one, A)), 'of', len(A), flush=True)
        [print(*build(u)) for u in A]; sys.exit()
    t0 = time.time(); n = 0
    while not STOP():
        todo = [u for u in read.order() if not full(u)]; now = [u for u in todo if cut(u)][:200]; print(time.strftime('%d %H:%M'), len(todo), 'left,', len(now), 'of them next; done now', n, flush=True)
        if not todo: break
        if not now: time.sleep(300); continue
        with TX(w) as X: k = sum(X.map(one, now)); n += k
        if not k: time.sleep(300)
    print('END', time.strftime('%d %H:%M'), n, flush=True)
