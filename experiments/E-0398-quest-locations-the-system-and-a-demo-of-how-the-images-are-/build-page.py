# E-0398: inlines assets.js and checks.json into page.src.html -> page.html (the published demo).
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(H, 'page.src.html')).read()
s = s.replace('/*ASSETS*/', open(os.path.join(H, 'assets.js')).read())
s = s.replace('/*CHECKS*/', 'const CHECKS = ' + open(os.path.join(H, 'checks.json')).read() + ';')
s = s.replace('/*LOCS*/', open(os.path.join(H, 'locations.js')).read())
import glob
import subprocess
cu = []
for f in sorted(glob.glob(os.path.join(H, 'curios', 'out', '*', '*.json'))):
    d = json.load(open(f))
    ps = json.loads(subprocess.run(['node', os.path.join(H, 'prompts3.mjs'), f, '--all'], capture_output=True, text=True, check=True).stdout)
    for r, q in zip(d['rooms'], ps): r['prompt'] = q
    cu.append(d)
s = s.replace('/*CURIOS*/', 'const CURIOS = ' + json.dumps(cu) + ';')
open(os.path.join(H, 'page.html'), 'w').write(s)
print('ok page.html', round(len(s) / 1e6, 2), 'MB')
