"""From E-0658: every sheet keyed once, in read.py's order: FX/cut/<sheet>.png is the whole sheet with a clear background, <sheet>.json the box of each frame in it.
  python3 -B cuts.py [WORKERS]   resumable; load(u) gives fxlib.cut()'s frames back (and makes them when missing)"""
from fxlib import *
C = FX + '/' + os.environ.get('CUT', 'cut'); os.makedirs(C, exist_ok=True)
def make(u):
    if os.path.exists(f'{C}/{u}.json'): return
    fr, size, notes = cut(PEOPLE[u.replace('--', '/', 1)]['sheet']); S = Image.new('RGBA', tuple(size)); B = {}
    for n, f in fr.items(): S.paste(f['im'], tuple(f['at'])); B[n] = {'box': [int(f['at'][0]), int(f['at'][1]), int(f['at'][0]) + f['im'].width, int(f['at'][1]) + f['im'].height], 'cell': f['cell']}
    t = f'{C}/{u}.{os.getpid()}'; S.save(t, 'PNG', compress_level=3); os.replace(t, f'{C}/{u}.png'); json.dump({'size': [int(v) for v in size], 'notes': notes, 'frames': B}, open(t, 'w')); os.replace(t, f'{C}/{u}.json')
def load(u):
    make(u); m = json.load(open(f'{C}/{u}.json')); S = Image.open(f'{C}/{u}.png').convert('RGBA')
    return {n: {'im': S.crop(tuple(f['box'])), 'at': f['box'][:2], 'cell': f['cell']} for n, f in m['frames'].items()}, m['size'], m['notes']
def go(u):
    try: os.path.exists(FX + '/STOP') or make(u)
    except Exception as e: print('ERR', u, repr(e)[:200], flush=True)
if __name__ == '__main__':
    import read; from concurrent.futures import ProcessPoolExecutor
    U = read.order(); print(len(U), flush=True)
    with ProcessPoolExecutor(int(sys.argv[1]) if len(sys.argv) > 1 else 2) as X:
        for i, _ in enumerate(X.map(go, U), 1): i % 50 == 0 and print(time.strftime('%H:%M'), i, flush=True)
    print('END', flush=True)
