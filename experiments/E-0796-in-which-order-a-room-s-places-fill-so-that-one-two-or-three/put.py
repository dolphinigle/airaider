"""E-0796: put.py: writes the order of the places and which way each faces into the game's rooms.json. Run once: a second run would turn the order again, so it stops if the file is no longer the one it was made for."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); F = '/mnt/work/airaider/assets/v6/fort/rooms/rooms.json'
raw = open(F).read(); R = json.loads(raw); D = json.load(open(H + '/orders.json'))
assert R['library-t2']['people'][0] == [10, 78, 95, 0], 'already put in'
for k, v in D.items():
    P = R[k]['people']; assert sorted(v['order']) == list(range(len(P)))
    R[k]['people'] = [[*P[i][:3], int(v['mirrored'][i])] for i in v['order']]
out = '{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in R.items()) + '\n}\n'
open(F, 'w').write(out); print(len(D), 'rooms')
