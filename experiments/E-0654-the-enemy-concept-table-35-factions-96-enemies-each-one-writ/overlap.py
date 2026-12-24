"""the overlaps notes/across.json names in the factions rewritten since the first reading, mended with each faction's newest brief: python3 -B overlap.py"""
import concurrent.futures as cf, faction as F, remake as K, again as A, again3 as B, thralls as T
W = {'eldritch': A.KIND['eldritch'], 'ensorcelled-thralls': A.KIND['ensorcelled-thralls'].split(' Change only')[0] + ' ' + K.KIND.get('ensorcelled-thralls', ''), 'plants': K.KIND['plants'] + ' ' + A.KIND['plants'].split('. ', 1)[1], 'gargoyles': K.KIND['gargoyles'], 'golems': K.KIND['golems'], 'spirits': K.KIND['spirits']}
ALL = {f"{i}/{x['id']}": x['who'] for i in F.D for x in F.J(f'{F.HERE}/table/{i}.json')}
def go(i):
    F.NOTE[i] = F.NOTE.get(i, '') + '\nWHAT THIS FACTION HAS TO BE, before everything above:\n' + W[i]; R = F.J(f'{F.HERE}/table/{i}.json')
    n = [{'id': q['id'].split('/')[1], 'wrong': f"too like an enemy of another faction ({ALL.get(q['like'], '')}): {q['wrong']}", 'instead': q['instead']} for q in F.J(f'{F.HERE}/notes/across.json') if q['id'].startswith(i + '/') and q['id'].replace('/', '-') not in B.DRAWN and not (i == 'ensorcelled-thralls' and q['id'].split('/')[1] in T.SORC)]
    N = F.mend(i, R, n, F.KF, True, i + ' overlap'); F.save(N, f'table/{i}.json'); I = {q['id'] for q in n}; return '\n'.join(f"{i}/{x['id']} {x['member']} | {x['who']} | {x['look'][:130]}" for x in N if x['id'] in I)
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(4) as e: [print(r) for r in e.map(go, W)]
