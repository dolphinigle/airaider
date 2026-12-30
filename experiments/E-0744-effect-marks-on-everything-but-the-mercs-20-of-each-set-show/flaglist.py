"""Which quest rooms sway plainly? By their texts first: python3 -B flaglist.py -> raw/flags.json {id: [grade, what]}"""
import json, glob, re, sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../tools'); from art_vision import read_haiku; from concurrent.futures import ThreadPoolExecutor as X
Q = [o for f in glob.glob(H + '/raw/bulk/quest/*.json') for o in json.load(open(f))]; K = r'\bflags?\b|\bbanners?\b|pennant|streamer|bunting|\bsails?\b|sailcloth|laundry|washing|clothes ?line|shirts?\b|sheets?\b|tatter|\brags?\b|awning|canop|\btents?\b|pavilion|curtain|drape|veil|tapestr|cloths?\b|silks?\b|ribbon|scarves|scarf|cloaks?\b|kites?\b|nets?\b|canvas|shrouds?\b|garland'
C = [o for o in Q if re.search(K, (o['name'] + ' ' + o['text']).lower())]
ASK = """Rooms of a game, one line each: id | open to the sky or not | text. We make cloth move in the wind only where it is OBVIOUS: a player who sees the picture would find it strange that it stands still. For each room give a grade:
2 = big or many flags, banners, pennants, ship's sails, washing on a line, ribbons or torn cloth hang free, and they are a main thing of the picture
1 = some such cloth hangs free, but it is a small thing at the side
0 = nothing of the kind: tents, awnings stretched tight, curtains, bed drapes, tapestries on a wall, folded or worn cloth, a name or a comparison only
Answer with only JSON: {"id": [grade, "the cloth in 2 to 4 words"], ...} for every id.
"""
def go(L):
    q = ASK + '\n'.join(f"{o['id']} | {o['cover']} | {o['name']}. {o['text']}" for o in L)
    for _ in range(3):
        try: d = json.loads(re.search(r'\{.*\}', read_haiku([], q, 'You read carefully and grade strictly.'), re.S)[0]); assert len(d) >= .95 * len(L); return d
        except Exception as e: err = e
    raise err
with X(6) as ex: R = {k: v for d in ex.map(go, [C[i:i + 45] for i in range(0, len(C), 45)]) for k, v in d.items()}
json.dump(R, open(H + '/raw/flags.json', 'w')); B = {o['id']: o for o in Q}; import collections
print(len(Q), 'rooms,', len(C), 'name cloth'); print(collections.Counter((v[0], B[k]['cover']) for k, v in R.items() if k in B)); [print(k, v[1], '|', B[k]['cover'], '|', B[k]['name'][:70]) for k, v in R.items() if v[0] == 2 and k in B]
