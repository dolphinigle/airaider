"""saveat.py <kingdom> <agent output file> [the picture's number]: keeps a reading of a painting (id | box | how well | what) -> read/<kingdom>-<n>.txt"""
import sys, json, re, os
k, f = sys.argv[1:3]; os.makedirs('read', exist_ok=True); best = ''
for l in open(f):
    try: j = json.loads(l)
    except Exception: continue
    c = (j.get('message') or {}).get('content')
    if (j.get('message') or {}).get('role') == 'assistant' and isinstance(c, list):
        t = '\n'.join(x.get('text', '') for x in c if x.get('type') == 'text')
        if t.count('|') > 20: best = t
n = int(sys.argv[3]) if len(sys.argv) > 3 else 1   # the picture's own number
while len(sys.argv) < 4 and os.path.exists(f'read/{k}-{n}.txt'): n += 1
open(f'read/{k}-{n}.txt', 'w').write(best.strip() + '\n'); print(k, n, best.count('\n'), 'lines; not good:', [l.split('|')[0].strip() for l in best.split('\n') if re.search(r'\| *(weak|wrong|missing) *\|', l)])
