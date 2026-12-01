"""The effects half of the call, per model: fx-read's own code checks (flags, failed items, fallback points) and, on the idle montage,
the distance of each point to Sol's read (the quality ceiling), as a share of the figure's height."""
import glob, importlib.util, json, os, statistics as st, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '../..'))
spec = importlib.util.spec_from_file_location('fxread', os.path.join(REPO, 'tools/fx-read.py')); fx = importlib.util.module_from_spec(spec); spec.loader.exec_module(fx)
SETS = json.load(open(os.path.join(HERE, 'sets.json')))
def path(kind, name, role):
    K = SETS[kind]; return os.path.join(HERE, K['dir'], *name.split('/')[:-1], f'{name.split("/")[-1]}-{role}.webp')
def checked(model, rep=1, group=None):
    out = {}
    for f in glob.glob(os.path.join(HERE, 'reads', model, f'*-r{rep}.json')):
        d = json.load(open(f))
        if group is not None and d['group'] != group: continue
        for c in d['answer'].get('cells', []):
            r = c.get('cell')
            if r not in d['roles']: continue
            fr, flags = fx.check(r, path(d['kind'], d['set'], r), c)
            out[(d['set'], r)] = (fr, flags)
    return out
def ends(fr):
    pts = {k: v for k, v in fr['points'].items() if k != '_fallback' and k not in fr['points'].get('_fallback', [])}
    for it in fr['items']:
        e = fx.END[it['shape']]
        if e in it: pts[f'{it["slot"]}:{e}'] = it[e]
        if 'grip' in it: pts[f'{it["slot"]}:grip'] = it['grip']
    return pts
if __name__ == '__main__':
    ref = checked('sol-v2', 1, 0)
    res = {}
    for m in sys.argv[1:]:
        C = checked(m, 1)
        n = len(C); flags = sum(len(f) for _, f in C.values()); bad = sum(1 for fr, _ in C.values() for it in fr['items'] if not it['ok'])
        items = sum(len(fr['items']) for fr, _ in C.values()); fb = sum(len(fr['points'].get('_fallback', [])) for fr, _ in C.values())
        srcs = sum(len(fr['sources']) for fr, _ in C.values())
        d = []; miss = 0
        for k, (fr, _) in C.items():
            if k not in ref: continue
            a, b = ends(fr), ends(ref[k][0]); hgt = ref[k][0]['box'][3] - ref[k][0]['box'][1]
            for p in b:
                if p in a: d.append(np.hypot(a[p][0] - b[p][0], a[p][1] - b[p][1]) / hgt)
                else: miss += 1
        res[m] = {'frames': n, 'flags_per_frame': round(flags / n, 2), 'items': items, 'items_failed': bad, 'fallback_points': fb, 'sources': srcs,
                  'vs_sol_median_dist_pct': round(100 * st.median(d), 1) if d else None, 'vs_sol_within_5pct': round(sum(x <= 0.05 for x in d) / len(d), 2) if d else None,
                  'vs_sol_points_missing': miss}
        print(m, res[m])
    json.dump(res, open(os.path.join(HERE, 'out', 'fx-summary.json'), 'w'), indent=1)
