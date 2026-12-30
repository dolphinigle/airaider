"""Does every file piece named in recipes.py exist, here or in the archive?  raw/ears/venv/bin/python check_names.py"""
import recipes as r, sys, pathlib, cut, ears
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tools/art-archive')); import cold
F = [cut.NORM(f[0]) for f in cold.load('art-store-sources')['files'] if f[0].startswith('sound/')] + [n for n, _ in cut.names()]; miss = {}
def look(k, f):
    f = f[0] if isinstance(f, tuple) else f
    if not callable(f) and not f.startswith('note ') and not any(cut.NORM(f.removeprefix('v6/')).strip() in x for x in F): miss.setdefault(k, []).append(f)
for k, v in r.R.items():
    [look(k, f) for f in v['files']]; [look(k, p['k']) for T in v.get('mix', []) for p in T]; [look(k, f) for l in v.get('layers', []) if l[0] in ('bed', 'now') for f in (l[1] if isinstance(l[1], list) else [l[1]])]
[print(k, v) for k, v in miss.items()]
