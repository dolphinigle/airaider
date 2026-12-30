"""Fetch the library files this experiment uses (E-0729 fetch.py): python3 fetch.py. The list: one piece of a file name a line; the Sonniss packs come from the archive on Google Drive, `bsb NNNN` from bigsoundbank.com (CC0)."""
import concurrent.futures as cf, subprocess, sys
from pathlib import Path
H = Path(__file__).resolve().parent; T = H.parents[1] / 'tools/art-archive'; sys.path.insert(0, str(T)); import cold, drive
want = [l.strip() for l in (H / (sys.argv[1] if len(sys.argv) > 1 else 'want.txt')).read_text().splitlines() if l.strip() and l[0] != '#']; d = cold.load('art-store-sources')
have = [(f[0], f[2]) for f in d['files'] if f[0].startswith('sound/') and '__MACOSX' not in f[0] and '  Whoosh Essentials' not in f[0]]; take = {}
for w in want:
    if w.startswith('bsb '): continue
    m = [f for f in have if w.lower() in f[0].lower()]
    if not m: print('none:', w)
    take.update(m)
todo = [p for p in take if not (H / 'raw/lib' / p).is_file()]; print(len(take), 'files,', len(todo), 'to fetch,', sum(take[p] for p in todo) // 10**6, 'MB')
drive.copy(todo, f"arch:{drive.BASE}/{d['name']}", H / 'raw/lib')
def bsb(n):
    for k in ('flac', 'ogg'):
        f = H / f'raw/bsb/{n}.{k}'
        if f.is_file() or subprocess.run(['curl', '-sf', '-m', '60', '-A', 'Mozilla/5.0', '-o', str(f), f'https://bigsoundbank.com/UPLOAD/{k}/{n}.{k}']).returncode == 0: return
    print('no', n)
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(bsb, [w.split()[1] for w in want if w.startswith('bsb ')]))
