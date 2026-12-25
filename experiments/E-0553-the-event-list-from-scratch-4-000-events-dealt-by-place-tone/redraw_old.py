"""Did the first picture's mistake come back in the redraws? python3 redraw_old.py ROUND ID .. -> raw/deform/ROUND-o.jsonl"""
import collections, json, os, subprocess, sys
r, ids = sys.argv[1], sys.argv[2:]; W = {}
for f, k in (('v1', 'real_mistake'), ('v3', 'verdict'), ('r1-v', 'verdict')):
    for a in map(json.loads, open(f'raw/deform/{f}.jsonl')):
        if a[k] in (True, 'wrong'): W[a['id']] = a['why']
json.dump({i: ['An earlier drawing of this scene had this mistake; does this one have it or a similar one? ' + W[i][:380]] for i in ids}, open(f'raw/deform/{r}-old.json', 'w'))
subprocess.run([sys.executable, 'deform_verify.py', f'{r}-o', '18', f'raw/deform/{r}-old.json'], env={**os.environ, 'PICS': 'redraw'})
