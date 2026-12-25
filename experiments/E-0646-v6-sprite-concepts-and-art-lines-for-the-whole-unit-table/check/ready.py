"""People added to the table later: their sheet prompt and inputs into the set, nothing drawn (bulk.py add, without Codex).  SET=pose10 python3 -B check/ready.py race-gender/id .."""
import json, os, sys
I = sys.argv[1:]; sys.argv = sys.argv[:1]; os.environ['SET'] = os.environ.get('SET', 'pose10'); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import sheets as H; T, Q, W = H.T, H.Q, H.W
U, D = T.J(W + '/units.json'), T.J(W + '/jobs.json')
for s in I:
    a = next(x['art'] for x in T.J(f"{T.HERE}/table/{s.split('/')[0]}.json") if x['id'] == s.split('/')[1]); m = Q.Q8(s); assert not os.path.exists(f'{W}/out/{m}.png'), m; H.cut1(s)
    D[m] = [f'{W}/in/template.png', f'{W}/raw/inputs/{m}.png']; assert all(map(os.path.exists, D[m])), m; open(f'{W}/prompts/{m}.txt', 'w').write(T.text({'id': s, **a})); U += [s] * (s not in U); print(m)
for f, d in ((W + '/units.json', U), (W + '/jobs.json', D)): json.dump(d, open(f + '.part', 'w'), indent=1); os.replace(f + '.part', f)
