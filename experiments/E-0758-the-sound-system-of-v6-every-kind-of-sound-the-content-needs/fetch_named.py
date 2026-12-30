"""Copy from the archive the recordings a recipe names that are not here yet (the big ones).  raw/ears/venv/bin/python fetch_named.py [go PIECE…]"""
import recipes as r, sys, pathlib, cut
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H.parents[1] / 'tools/art-archive')); import cold, drive
A = cold.load('art-store-sources'); F = [(f[0], f[2], cut.NORM(f[0])) for f in A['files'] if f[0].startswith('sound/') and '__MACOSX' not in f[0] and f[0].lower().endswith(('.wav', '.ogg', '.flac'))]
W = {}
for k, v in r.R.items():
    for f in v['files'] + [p['k'] for T in v.get('mix', []) for p in T] + [x for l in v.get('layers', []) if l[0] in ('bed', 'now') for x in (l[1] if isinstance(l[1], list) else [l[1]])]:
        f = f[0] if isinstance(f, tuple) else f
        if callable(f) or f.startswith('note '): continue
        for p, n, m in F:
            if cut.NORM(f.removeprefix('v6/')).strip() in m and not (H / 'raw/lib' / p).is_file(): W[p] = (n, k)
for p, (n, k) in sorted(W.items(), key=lambda x: x[1]): print(f'{n / 1e6:7.1f} MB  {k:34} {p[-90:]}')
print(len(W), 'files,', round(sum(n for n, _ in W.values()) / 1e6), 'MB')
if 'go' in sys.argv: drive.copy([p for p, (n, k) in W.items() if n < 130e6 and any(a in p for a in sys.argv[2:])], f"arch:{drive.BASE}/{A['name']}", H / 'raw/lib')
