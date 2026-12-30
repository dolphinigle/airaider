"""The demo tab for E-0744 page.py: python3 -B demo.py SEED -> raw/ask.json. The words of the page: words.json; the pictures: by chance, one attack or work picture a person"""
import sys; SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 4
from shots import *; import io, base64, random
G = glob.glob(H + '/../E-0744-*')[0]; W = json.load(open(H + '/words.json')); P = whole(); r = random.Random(SEED); pick = r.sample(P, 6)
def src(im): f = io.BytesIO(); im.save(f, 'WEBP', quality=86); return dict(src='data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode(), w=im.width, h=im.height)
S = [dict(html=W['proposal'])]; how = []
for u in pick:
    c = r.choice(['work-b', 'attack', 'windup']); how.append(dict(t=PEOPLE[u.replace('--', '/', 1)]['name'] + ', ' + {'work-b': 'at work', 'attack': 'attack', 'windup': 'before the attack'}[c], k='pair', s=[['Asked in one', '', src(shot(u, c, 'one'))], ['Asked in parts', '', src(shot(u, c, 'three'))]])); print(u, c)
S.append(dict(t=W['marks'][0], c=W['marks'][1], how=how, more=W.get('more', [])))
A, B = {d['id']: d for d in json.load(open(G + '/raw/pilot2-one.json'))}, {}
for u in A: B[u] = json.load(open(f'{G}/raw/swaycut/{u}.json'))
L = []
for i, u in enumerate(u for u in A if A[u]['parts'] or B[u]['parts']): L += [{**A[u], 'name': 'In the one prompt'}, {**B[u], 'name': 'A prompt of its own'}]
S.append(dict(t=W['sway'][0], c=W['sway'][1], people=L, duo=1)); print(len(L) // 2, 'people sway,', sum(bool(A[u]['parts']) for u in A), 'and', sum(bool(B[u]['parts']) for u in A), 'of', len(A))
json.dump(dict(lead=W['lead'], set=S), open(H + '/raw/ask.json', 'w'), ensure_ascii=False)
