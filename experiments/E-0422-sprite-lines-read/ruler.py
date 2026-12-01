"""v2: skull_top read off the ruler against Claude's labels; cm."""
import glob, json, os, statistics as st, sys
HERE = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(os.path.join(HERE, 'labels.json'))); PPC = 2.2773
for model in sys.argv[1:]:
    e = {}
    for f in sorted(glob.glob(os.path.join(HERE, 'reads', model, '*-g0-*.json'))):
        d = json.load(open(f)); v = d['answer'].get('skull_top')
        if isinstance(v, (int, float)): e.setdefault(d['set'], []).append(round((v - L[d['set']]) / PPC, 1))
    a = [x for v in e.values() for x in v]
    if not a: continue
    print(model, e)
    print(f'  MAE {st.mean(map(abs, a)):.1f} cm, median abs {st.median(map(abs, a)):.1f}, within 5 cm {sum(abs(x) <= 5 for x in a)}/{len(a)}, worst {max(a, key=abs)}')
