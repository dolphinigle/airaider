"""Four more people whose leisure text is noisy, read with read16.py's question and added to raw/16-low.json.  python3 -B more4.py"""
import json, random, re, sys; sys.argv = ['x', 'low']; import read16 as r, wish as w
random.seed(4); N = [k for k in sorted(w.PEOPLE) if re.search(r'\b(drums?|flute|fiddle|lute|hammers?|juggl\w+|strum\w*|pipes?|bells?|chops?|splash\w*)\b', w.PEOPLE[k]['art']['leisure'])]; print(len(N), 'of', len(w.PEOPLE), 'leisure texts name something noisy')
K = random.sample(N, 4); a, u = r.call(r.RULES + '\n\n'.join(map(r.text, K)), 'low'); a = {x['id']: x for x in a}; R = json.load(open(w.H + '/raw/16-low.json'))[:16] + [dict(a[k], name=w.PEOPLE[k]['name'], art=w.PEOPLE[k]['art']) for k in K]
json.dump(R, open(w.H + '/raw/16-low.json', 'w'), indent=1)
for x in R[16:]: print(x['name'], x['attack'], '| work:', x['work'], '<-', x['art']['a'], '| leisure:', x['leisure'] or '-', '<-', x['art']['leisure'], x['beside'])
