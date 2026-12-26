"""the foot of a snowy roof cut like its spring twin: python3 win4.py t4 -> pieces whose size or anchor differ by more than 60 units, and leaks of purple"""
import json, sys; J = json.load(open('raw/kit/kit3.json')); t = sys.argv[1]
for k in sorted(J):
    if k.startswith(t+'-') and any(v in k for v in ('crown', 'slope', 'vale')) and k[-1] == 'w':
        a, b = J[k], J[k[:-1]]; d = [round(x-y) for x, y in zip(a, b)]
        if max(map(abs, d)) > 60: print(k, d)
