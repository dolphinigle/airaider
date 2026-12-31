"""The enemies' cries and falls cut (recipes.py CRIES): raw/ears/venv/bin/python cries.py 0 | 1 | 2 (a third each, side by side), then `cries.py join`"""
import sys, json, cut, recipes
W = [k for k in recipes.R if k.split('/')[0] in ('cry', 'fall')]; a = sys.argv[1]; J = {}
if a == 'join':
    f = cut.O/'cuts.json'; J = json.loads(f.read_text()); [J.pop(k) for k in list(J) if k.split('/')[0] in ('cry', 'fall')]
    for i in range(3): J.update(json.loads((cut.O/f'cries-{i}.json').read_text()))
    f.write_text(json.dumps(J, indent=1)); print(sum(k in J and bool(J[k]) for k in W), 'of', len(W), 'have a recording')
else: cut.R = recipes.R; cut.go(W[int(a)::3], J); (cut.O/f'cries-{a}.json').write_text(json.dumps(J))
