"""Idle-frame head line: each read against Claude's eye label (labels.json) and the template line; cm, + = under."""
import glob, json, os, statistics as st, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SETS = json.load(open(os.path.join(HERE, 'sets.json'))); L = json.load(open(os.path.join(HERE, 'labels.json')))
def info(name):
    for kind, K in SETS.items():
        if name in K['sets']: return kind, K, K['ground'] - min(K['sets'][name]['cm'], K.get('cap', 999)) * K['ppc']
PPC = 2.2773
print('line system (drawn skull top vs template line):', {n: round((L[n] - info(n)[2]) / PPC, 1) for n in L if n[0] != '_'})
ls = [(L[n] - info(n)[2]) / PPC for n in L if n[0] != '_']; print(f'  mean {st.mean(ls):.1f} cm, MAE {st.mean(map(abs, ls)):.1f}')
for model in sys.argv[1:] or ['haiku', 'luna', 'sol']:
    errs = {}
    for f in glob.glob(os.path.join(HERE, 'reads', model, '*.json')):
        d = json.load(open(f)); kind, K, line = info(d['set']); H = 512 if kind == 'mercs' else 768
        for c in d['answer'].get('cells', []):
            if c.get('cell') == 'idle' and c.get('stand'): errs.setdefault(d['set'], []).append((c['stand'][1] * H - L[d['set']]) / PPC)
    if not errs: continue
    allv = [v for vs in errs.values() for v in vs]
    print(model, {n: [round(x, 1) for x in v] for n, v in sorted(errs.items())})
    print(f'  {model}: idle read vs label MAE {st.mean(map(abs, allv)):.1f} cm, bias {st.mean(allv):.1f}, n={len(allv)}')
