"""Before and after over the whole cast, in % of all people. python3 -B recount.py -> recount.json"""
from apply import *
PO = load('poses710', ME + '/poses.py')
# people who had it before anything was applied (counted 2026-12-28, 12:05)
BEFORE = {'curled up': 2929, 'a bell': 331, 'twirling on the spot': 391, 'a kiss': 404, 'tongue out': 307, 'puffed cheeks': 496, 'stamping a foot': 661, 'sitting cross-legged': 819, 'hiding behind something': 374, 'a wink': 188, 'flowers or petals': 937, 'ribbons': 580, 'a cat': 248, 'a bird': 386, 'juggling': 206, 'a puppet or doll': 197, 'soup, stew or bread': 531, 'a feather': 300, 'a butterfly or moth': 95, 'pebbles': 166, 'a mug, wine or beer': 461, 'a pillory or stocks': 589, 'hugging the knees': 280}
L, K2, NEW, BIG = layers(); B4 = {k[1]: A[k] for k in A}; AF = {i: {**B4[i], **L.get(i, {})} for i in B4}; RN = {i: {**R[KEY[i]], **NEW.get(i, {})} for i in B4}; n = len(B4); out = []
ID = PO.ID
def c(D, RR, p, F, ident): x = re.compile(p, re.I); return sum(any(x.search(str(D[i].get(f) or '')) for f in F) or (ident and any(x.search(str(RR[i].get(f) or '')) for f in ID)) for i in D)
RO = {i: R[KEY[i]] for i in B4}
for w, (p, F, g) in {**PO.RULE, 'a pillory or stocks': (r'\b(?:pillor\w+|stocks)\b', ('a', 'b'), 1), 'a bell': (PO.RULE['a bell'][0], POSE_ := PO.POSE + ['a', 'b', 'windup', 'attack'], 2.3), 'hugging the knees': (r'hugg\w* (?:[\w-]+ ){0,3}knees|knees (?:[\w-]+ ){0,3}hugged', ('rest', 'sad'), 14)}.items():
    idn = w not in ('curled up', 'twirling on the spot', 'a pillory or stocks', 'hugging the knees', 'stamping a foot', 'a kiss', 'tongue out', 'puffed cheeks', 'sitting cross-legged', 'a wink', 'hiding behind something'); F = tuple(F) + (('a', 'b') if idn and 'a' not in F else ())
    x, y = BEFORE[w], c(AF, RN, p, F, idn); out.append([w, round(100 * x / n, 1), round(100 * y / n, 1), g]); print(f'{w:28} {x:5} {100*x/n:5.1f}%  ->  {y:5} {100*y/n:5.1f}%   goal {g}')
YB = [(i, f, AF[i][f]) for i in AF if not drawn(KEY[i]) for f in PO.POSE + ['a', 'b', 'windup', 'attack', 'who', 'carry'] if AF[i].get(f) and NO.search(AF[i][f])]
print(len(YB), 'undrawn lines with a word that is not allowed', collections.Counter(NO.search(t).group(0).lower() for _, _, t in YB)); json.dump({'rows': out, 'words': YB}, open(ME + '/recount.json', 'w'), indent=0, ensure_ascii=False)
