"""One sheet for every (merc or thrall, race, gender, skill style): 18 tables x 66 groups = 1,188 (the designer, 2026-12-24).
  python3 -B bulk.py pick [ROUND]   prompts of round 1, or of round 2 (a second merc or thrall a group)   | draw K   | add ID..   | state"""
import collections, json, os, queue, random, re, shutil, sys, threading
os.environ['SET'] = os.environ.get('SET', 'pose10'); import sheets as H; T, Q, W = H.T, H.Q, H.W; OLD = '/mnt/work/airaider-splash/pages/pose9'
AGAIN = {'catkin-man/artistry-5'}   # drawn for the demo, to be drawn again
def pick(n):
    P = set(T.J(T.HERE + '/pilot/units.json')); demo = set(T.J(OLD + '/units.json')); R = random.Random(20261224); U = []
    for t in T.TABLES:
        A = {f"{t}/{x['id']}": x['art'] for x in T.J(f'{T.HERE}/table/{t}.json')}; G = collections.defaultdict(list)
        for i, r in T.table(t)[0].items(): G[r['group']].append(f'{t}/{i}')
        for g in sorted(G):
            I = sorted(G[g], key=lambda s: (s not in demo, s in P, R.random()))
            if len(I) < n or n > 1 and any(os.path.exists(f'/mnt/work/airaider-splash/pages/{d}/out/{Q.Q8(I[n - 1])}.png') for d in ('pose9', 'pose10')): continue   # a small group, or drawn by name
            s = I[n - 1]; assert any(os.path.exists(f"{H.V6}/{s}.{e}") for e in ('webp', 'png')), s; U.append((s, A[s]))
    old = T.J(W + '/units.json') if os.path.exists(W + '/units.json') else []; H.prompts(U); json.dump(old + [s for s, _ in U if s not in old], open(W + '/units.json', 'w'), indent=1); os.makedirs(W + '/out', exist_ok=True)
    for s, _ in U:
        m = Q.Q8(s); f = f'{OLD}/out/{m}.png'
        if s in demo - AGAIN and os.path.exists(f): shutil.copy(f, f'{W}/out/{m}.png'); shutil.copy(f'{OLD}/prompts/{m}.txt', f'{W}/prompts/{m}.txt')
def draw(k):
    """in a shuffled order, so that a stop leaves a mix; a usage limit stops everything"""
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)   # never the paid API
    D = list(T.J(W + '/jobs.json').items()); random.Random(3).shuffle(D); os.makedirs(W + '/logs', exist_ok=True); q = queue.Queue(); [q.put(x) for x in D if not os.path.exists(f'{W}/out/{x[0]}.png')]; stop = threading.Event(); print(q.qsize(), 'to draw', flush=True)
    def go():
        while not stop.is_set() and not os.path.exists(W + '/STOP'):
            try: m, p = q.get_nowait()
            except queue.Empty: return
            Q.one(m, p); f = f'{W}/logs/{m}.txt'
            if not os.path.exists(f'{W}/out/{m}.png') and os.path.exists(f) and re.search(r'usage limit|rate.?limit|limit reached', open(f).read()[-4000:], re.I): stop.set(); print('LIMIT', m, flush=True)
    X = [threading.Thread(target=go) for _ in range(k)]; [t.start() for t in X]; [t.join() for t in X]; print('END', flush=True)
def add(*I):
    """people the designer asks for by name, on top of the picks: into units.json and jobs.json, and drawn at once beside a running bulk"""
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)
    U, D = T.J(W + '/units.json'), T.J(W + '/jobs.json')
    for s in I:
        a = next(x['art'] for x in T.J(f"{T.HERE}/table/{s.split('/')[0]}.json") if x['id'] == s.split('/')[1]); m = Q.Q8(s); H.cut1(s); D[m] = [f'{W}/in/template.png', f'{W}/raw/inputs/{m}.png']; open(f'{W}/prompts/{m}.txt', 'w').write(T.text({'id': s, **a})); U += [s] * (s not in U)
    json.dump(U, open(W + '/units.json', 'w'), indent=1); json.dump(D, open(W + '/jobs.json', 'w'), indent=1); [Q.one(Q.Q8(s), D[Q.Q8(s)]) for s in I]
def state(): J = T.J(W + '/jobs.json'); o = sum(os.path.exists(f'{W}/out/{m}.png') for m in J); print(o, 'of', len(J), '| failed', sum(os.path.exists(f'{W}/logs/{m}.txt') and not os.path.exists(f'{W}/out/{m}.png') for m in J))
if __name__ == '__main__': {'pick': lambda: pick(int(sys.argv[2]) if len(sys.argv) > 2 else 1), 'draw': lambda: draw(int(sys.argv[2])), 'state': state, 'add': lambda: add(*sys.argv[2:])}[sys.argv[1]]()
