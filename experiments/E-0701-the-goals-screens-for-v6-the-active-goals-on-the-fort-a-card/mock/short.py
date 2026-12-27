"""The goals' accepted words (E-0696 paths.py) for the mock: raw/page/data.js. Run after assets.py."""
import glob, os, sys, json; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../../E-0696-*')[0]); import paths as G
n = lambda L: sum(len(x.split()) for x in L); print(len(G.PATHS), 'goals', sum(len(p[5]) for p in G.PATHS), 'steps; words: explanations', n([t for p in G.PATHS for _, t in p[5]] + list(G.TOP.values())), 'steps', n(x for p in G.PATHS for x, _ in p[5]))
open(H + '/../raw/page/data.js', 'w').write('const FAM=%s,\nP=%s;\n' % tuple(json.dumps(x, ensure_ascii=False) for x in ([[f[0], f[1], '', G.UNLOCK[f[0]]] for f in G.FAM], [[p[0], p[1], p[2].split(), p[3], p[4], p[5], G.TOP[p[0]]] for p in G.PATHS])))
