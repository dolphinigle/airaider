# E-0398: inlines assets.js and checks.json into page.src.html -> page.html (the published demo).
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(H, 'page.src.html')).read()
s = s.replace('/*ASSETS*/', open(os.path.join(H, 'assets.js')).read())
s = s.replace('/*CHECKS*/', 'const CHECKS = ' + open(os.path.join(H, 'checks.json')).read() + ';')
s = s.replace('/*LOCS*/', open(os.path.join(H, 'locations.js')).read())
import glob
cu = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(H, 'curios', 'out', '*', '*.json')))]
s = s.replace('/*CURIOS*/', 'const CURIOS = ' + json.dumps(cu) + ';')
open(os.path.join(H, 'page.html'), 'w').write(s)
print('ok page.html', round(len(s) / 1e6, 2), 'MB')
