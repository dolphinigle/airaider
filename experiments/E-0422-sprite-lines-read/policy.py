"""The final drawn height under each system, against Claude's label (cm; + = the unit ends up drawn too tall... sign: error of the head
line used for scaling, + = the line used sits under the true skull, so the unit is drawn that much TALLER than its cm).
  line:    the template line (today)
  read:    the ruler read alone
  hybrid:  the ruler read, unless it is more than T cm from the template line (then the line)"""
import glob, json, os, statistics as st, sys
HERE = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(os.path.join(HERE, 'labels.json'))); SETS = json.load(open(os.path.join(HERE, 'sets.json'))); PPC = 2.2773
def line(n):
    for K in SETS.values():
        if n in K['sets']: return K['ground'] - min(K['sets'][n]['cm'], K.get('cap', 999)) * K['ppc']
T = float(os.environ.get('T', 30))
rows = {}
for model in sys.argv[1:]:
    r, h = [], []
    for f in glob.glob(os.path.join(HERE, 'reads', model, '*-g0-*.json')):
        d = json.load(open(f)); v = d['answer'].get('skull_top'); n = d['set']
        if not isinstance(v, (int, float)): v = line(n)
        r.append((v - L[n]) / PPC)
        h.append(((v if abs(v - line(n)) / PPC <= T else line(n)) - L[n]) / PPC)
    rows[model] = (r, h)
ln = [(line(n) - L[n]) / PPC for n in L if n[0] != '_']
f = lambda v: f'MAE {st.mean(map(abs, v)):4.1f}  worst {max(map(abs, v)):5.1f}  within 5 cm {sum(abs(x) <= 5 for x in v)}/{len(v)}'
print(f'line system        {f(ln)}')
for m, (r, h) in rows.items():
    print(f'{m:12s} read   {f(r)}'); print(f'{m:12s} hybrid {f(h)}')
