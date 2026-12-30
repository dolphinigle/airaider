"""The demo tab for E-0744 page.py: python3 -B demo.py SEED -> raw/ask.json. The words of the page: words.json; the pictures: by chance, one attack or work picture a person"""
import sys; SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 4
from shots import *; import io, base64, random
G = glob.glob(H + '/../E-0744-*')[0]; W = json.load(open(H + '/words.json')); P = whole(); r = random.Random(SEED)
def src(im): f = io.BytesIO(); im.save(f, 'WEBP', quality=86); return dict(src='data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode(), w=im.width, h=im.height)
S = [dict(html=W['proposal'])]; how = []
al = lambda v: v if isinstance(v, list) else [v] if v else []; CN = dict(zip(NM, NM)); CN.update({'work-b': 'at work', 'work': 'at work', 'attack': 'attacking', 'windup': 'before the attack', 'idle': 'standing', 'rest': 'resting', 'leisure': 'free time', 'surprised': 'surprised', 'angry': 'angry', 'celebrate': 'celebrating', 'sad': 'sad', 'walk': 'walking', 'walk-b': 'walking', 'talk': 'talking'})
def named(u, c): return c in ('work', 'work-b') and bool(al((fields(u)['cells'].get(c) or {}).get('struck')))
FR = {(u, w): read.build(u, f'-{w}1', load(u)[0])['frames'] for u in P for w in ('one', 'two')}; diff = []
for u in P:
    for c in NM:
        a, b = FR[u, 'one'][c], FR[u, 'two'][c]
        if {e['kind'] for e in a['effects']} != {e['kind'] for e in b['effects']}: diff.append((u, c))
r.shuffle(diff); seen = set(); pick = []
for u, c in diff:
    if not {u, c[:4]} & seen: seen |= {u, c[:4]}; pick.append((u, c))
pick = pick[:6]; print(len(diff), 'pictures differ')
for u, c in pick: how.append(dict(t=PEOPLE[u.replace('--', '/', 1)]['name'] + ', ' + CN[c], k='pair', s=[['One prompt', '', src(shot(u, c, 'one'))], ['Three prompts', '', src(shot(u, c, 'two', hit=named(u, c)))]])); print(u, c)
S.append(dict(t=W['marks'][0], c=W['marks'][1], how=how, more=W.get('more', [])))
A, B = {d['id']: d for d in json.load(open(G + '/raw/pilot2-one.json'))}, {}
for u in A: B[u] = json.load(open(f'{G}/raw/swaycut/{u}.json'))
L = []
for i, u in enumerate(u for u in A if A[u]['parts'] or B[u]['parts']): L += [{**A[u], 'name': 'In the one prompt'}, {**B[u], 'name': 'A prompt of its own'}]
S.append(dict(t=W['sway'][0], c=W['sway'][1], people=L, duo=1)); print(len(L) // 2, 'people sway,', sum(bool(A[u]['parts']) for u in A), 'and', sum(bool(B[u]['parts']) for u in A), 'of', len(A))
json.dump(dict(lead=W['lead'], set=S), open(H + '/raw/ask.json', 'w'), ensure_ascii=False)
