"""Haiku places the company's people in each fresh room, one room at a time (E-0651 spots.py: numbered dots, open floor, each job at its thing, size).
  python3 place.py tavern-T1 torture-T2 ...  -> raw/shown/free-<id>.jpg and -empty.jpg"""
import sys, os, pathlib
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; O = next(H.parent.glob('E-0651-*')); ids = sys.argv[1:]; os.chdir(O); sys.path.insert(0, str(O)); sys.argv = sys.argv[:1]+['']
import spots as S; from PIL import Image
D = O/'raw/pics/rooms'; (H/'raw/shown').mkdir(exist_ok=True)
CAST = {'tavern': ('tavern', [('Barkeep', 'serves the drinks at the bar', 'southerner-man--negotiation-5', S.A), ('Off duty 1', 'a mercenary relaxing here', 'orc-woman--mining-2', S.L), ('Off duty 2', 'a mercenary relaxing here', 'northerner-man--fae-1', S.L)]),
 'torture': ('torture chamber', [(f'Torturer {i+1}', 'at work with one of the things of this room', u, f) for i, (u, f) in enumerate((('westerner-man--intimidation-2', S.B), ('elf-woman--intimidation-7', S.A), ('orc-man--intimidation-3', S.B)))])}   # three people: the usual case (pt 2215)
def go(i):
    r, n = i.split('-T'); k = f'six-{i}'; f = f'free-{i}n2'; Image.open(H/f'raw/pics/free/{i}.png').convert('RGB').resize((1672, 941), Image.LANCZOS).save(D/f'{f}.png')
    what, cast = CAST[r]; S.ROOMS[k] = (f, 48, what, cast); S.room(k)[0].convert('RGB').save(H/f'raw/shown/free-{i}-empty.jpg', quality=92)
    try: k, F, a, b, P, Z = S.one(k)
    except Exception as e: return f'{i} FAILED {e!r}'
    S.stage(k).convert('RGB').save(H/f'raw/shown/free-{i}.jpg', quality=92); return f"{i}: {a} of {b} dots floor; "+'; '.join(f"{q['who']} x{q['x']:.0f} y{q['y']} {q['size']}% at {q['at'][:40]}" for q in P[:len(cast)])
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(go, ids): print(r, flush=True)
