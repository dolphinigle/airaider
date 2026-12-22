"""The sound bench page (artifact 557f8b58): page.html + sys.* + the clips of E-0610 and of clips.py -> raw/page/index.html"""
import json, glob, os
H = os.path.dirname(os.path.abspath(__file__)); R = lambda f: open(f'{H}/{f}').read()
old = json.load(open(glob.glob(H + '/../E-0610*')[0] + '/raw/clips.json')); mine = json.load(open(H + '/raw/clips.json'))
used = ('swing-', 'hit-', 'cast-', 'loot-', 'bone', 'kill', 'miss', 'stun', 'poison', 'prestige', 'level-up')
import re; done = set(re.findall(r"'([a-z-]+)','[A-Z]',-", R('page.html')))
old = [o for o in old if o['slot'].startswith(used) or o['slot'] in done and o['letter'] != 'Now']
J = lambda a, ks: json.dumps([{k: o[k] for k in ks} for o in a], separators=(',', ':'))
p = R('page.html')
for k, v in {'/*SYSCSS*/': R('sys.css'), '/*SYSHTML*/': R('sys.html'), '/*SYSJS*/': R('sys.js')}.items(): assert p.count(k) == 1, k; p = p.replace(k, v)
p = p.replace('/*CLIPS*/[]', J(old, ('slot', 'letter', 'note', 'vol', 'peak', 'sec', 'env', 'b64'))).replace('/*SYS*/[]', J(mine, ('slot', 'sec', 'peak', 'b64')))
os.makedirs(H + '/raw/page', exist_ok=True); open(H + '/raw/page/index.html', 'w').write(p); print(len(p) // 1024, 'KB')
