"""The changed people's work pictures with the new workplace brief (art.py had used E-0646's old one: 17 of 139 pillories). -> bigwork/work/*.json"""
from rows import *
import work_all as WA
D = people(); N = done(); BIG = [i for i in N if D[i]['how'] != 'only the bell goes']; ME0 = ME; WA.ME = ME + '/bigwork'; os.makedirs(WA.ME + '/work', exist_ok=True)
for i in N: k = KEY[i]; WA.R[k] = {**WA.R[k], **N[i], 'group': WA.R[k].get('group')}
for f in glob.glob(ME + '/lines/*.json'):
    for x in J(f): WA.A[KEY[x['id']]] = {**WA.A[KEY[x['id']]], **{k: v for k, v in x.items() if k != 'id'}}
G = collections.defaultdict(list)
for i in sorted(BIG): t = WA.trade(KEY[i]); G[t if t in WA.BUILD else 'job'].append(KEY[i])
B = [(t, 90, L) for t, L in G.items()]; print({t: len(L) for t, _, L in B}, flush=True)
def safe(b):
    try: WA.one(b)
    except BaseException as e: print('FAILED', b[:2], repr(e)[:300], flush=True)
with cf.ThreadPoolExecutor(7) as ex: list(ex.map(safe, B))
for f in sorted(glob.glob(WA.ME + '/work/*.json')):
    for x in J(f): print(x['id'], '|', N[x['id']]['name'], '|', x['where'], '|', x['a'], '/', x['b'])
