"""python3 standjs.py <name in taiga.js>=<P> ...   puts raw/earth/stand-<P>.json into STAND in taiga.js"""
import sys, json; t = open('taiga.js').read(); i = t.index('const STAND = {'); j = t.index(' };', i); L = [l.rstrip().rstrip(',') for l in t[i:j].split('\n')]
for a in sys.argv[1:]:
    n, p = a.split('='); new = f' {n}: ' + json.dumps(json.load(open(f'raw/earth/stand-{p}.json')), separators=(',', ':')); at = [q for q, l in enumerate(L) if l.startswith(f' {n}:')]
    if at: L[at[0]] = new
    else: L.append(new)
open('taiga.js', 'w').write(t[:i] + L[0] + '\n' + ',\n'.join(L[1:]) + t[j:])
