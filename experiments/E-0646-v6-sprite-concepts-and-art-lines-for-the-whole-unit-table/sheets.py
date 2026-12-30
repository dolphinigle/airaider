"""Sheets from the finished table, in /mnt/work/airaider-splash/pages/<SET>.  SET=pose7 python3 -B sheets.py pick SEED N  (N mercs and N thralls a race and gender, none of the pilot) | draw [K at once]"""
import json, os, random, sys, table as T
W = '/mnt/work/airaider-splash/pages/' + os.environ['SET']; V6 = '/mnt/work/airaider-splash-v6/pics'; Q, S = T.Q, T.S; S.PICS = [V6]; S.HERE = W; Q.W = W; Q.HERE = W
def pick(seed, n):
    r = random.Random(seed); P = set(T.J(T.HERE + '/pilot/units.json')); U = []
    for t in T.TABLES:
        A = {f"{t}/{x['id']}": x['art'] for x in T.J(f'{T.HERE}/table/{t}.json') if f"{t}/{x['id']}" not in P and any(os.path.exists(f"{V6}/{t}/{x['id']}.{e}") for e in ('webp', 'png'))}
        for k in (False, True): U += [(s, A[s]) for s in r.sample(sorted(s for s in A if ('/thrall-' in s) == k), n)]
    return U
def cut1(s):
    if not os.path.exists(f'{W}/raw/inputs/{Q.Q8(s)}.png'): S.cut(s)
def prompts(U):
    for d in ('in', 'prompts', 'raw/inputs'): os.makedirs(f'{W}/{d}', exist_ok=True)
    from concurrent.futures import ProcessPoolExecutor as PP
    with PP(4) as ex: list(ex.map(cut1, [s for s, _ in U], chunksize=8))
    Q.template(); D = {}
    for s, a in U: m = Q.Q8(s); D[m] = [f'{W}/in/template.png', f'{W}/raw/inputs/{m}.png']; open(f'{W}/prompts/{m}.txt', 'w').write(T.text({'id': s, **a}))
    json.dump(D, open(W + '/jobs.json', 'w'), indent=1); json.dump([s for s, _ in U], open(W + '/units.json', 'w'), indent=1); print(len(D), 'sheets to draw')
def only(rx, tag):
    """some sheets of the set again with today's fixed text, tag in front of the name"""
    import re
    D = {}
    for s in T.J(W + '/units.json'):
        if re.search(rx, s): a = next(x['art'] for x in T.J(f"{T.HERE}/table/{s.split('/')[0]}.json") if x['id'] == s.split('/')[1]); m = Q.Q8(s); D[tag + m] = [f'{W}/in/template.png', f'{W}/raw/inputs/{m}.png']; open(f'{W}/prompts/{tag}{m}.txt', 'w').write(T.text({'id': s, **a}))
    json.dump(D, open(W + '/jobs.json', 'w'), indent=1); print(len(D), 'sheets to draw')
if __name__ == '__main__' and sys.argv[1] == 'only': only(sys.argv[2], sys.argv[3])
elif __name__ == '__main__': prompts(pick(int(sys.argv[2]), int(sys.argv[3]))) if sys.argv[1] == 'pick' else Q.draw(int(sys.argv[2]) if len(sys.argv) > 2 else 6)
