"""Every event's men-only story (variant 1) without a picture (D-1103 point 3646).
python3 men.py check ; build            the undrawn concepts with today's story text -> table/art/men/all.jsonl, all-in.json; those with a woman wait in held.json
RUN=1 python3 men.py read A B           fresh readers, 100 rows each -> table/art/men/read/NNN.json ; python3 men.py mend -> men.jsonl, men-in.json (what is drawn)
python3 men.py prompts                  raw/men/prompts/ID.txt, and the gate's table/art/men/gate.json"""
import collections, json, os, random, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, bodies, final_pic as FP
O = A.D + 'men/'
def todo():  # {id: (event, card)}: variant 1, no picture yet
    D = json.load(open(A.D + 'drawn.json'))
    return {f"{e['id']}-{k + 1}": (e, k) for e in A.everything() for k, c in enumerate(e.get('cards') or [e]) if c.get('v') == 1 and f"{e['id']}-{k + 1}" not in D and not FP.found(f"{e['id']}-{k + 1}")}
def have(): T = todo(); P = bodies.rows(); return {i: P[i] for i in T if i in P}
KEYS = ('place', 'view', 'hour', 'mood', 'behind', 'others', 'people')
S = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
ONE = """Each row is a small story and the plan of its picture: the place, the people in front, others further back, hour, mood, view. The painter sees the story and the plan. {A} and {B} in a story are the people named in the plan. In these pictures everybody is a man, the people behind too.
Report a row only when a player would see that the picture is wrong: it contradicts its story (who is where, what they do, when, what a person is said to be, a people or a land the story names), the place is another one than the story's, somebody the story turns on is missing, a person in front or behind is a woman, or the moment cannot be drawn as one clear picture. Taste is no fault. The plans were made some time ago and the stories were touched since, so a plan may still hold an old name of a place.
"set" gives only the mended fields, each whole and ready to use (place, view, hour, mood, behind, others, or people as the full list in the same form, with the same body words). One line a fault:
{"id":"..","fault":"..","set":{"view":"..."},"serious":1-5}

"""
def table(): return A.load(O + 'all.jsonl'), {e['id']: e for e in json.load(open(O + 'all-in.json'))}
def put(name, R, I): open(O + name + '.jsonl', 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in R) + '\n'); json.dump(I, open(O + name + '-in.json', 'w'), ensure_ascii=False, indent=1)
def build():
    T = todo(); H = have(); hold = {i: [r['people'], s] for i, (f, r, s) in H.items() if any(p[2] == 'woman' for p in r['people'])}; L = [i for i in sorted(H) if i not in hold]
    json.dump(hold, open(O + 'held.json', 'w'), ensure_ascii=False, indent=1); put('all', [H[i][1] for i in L], [A.row(*T[i]) for i in L]); print(len(L), 'rows,', len(hold), 'held')
LED = 'e0020 e0081 e0277 e0913 e2047 e2558 e3118 e3706 e4163 e5017'.split()  # a woman's own event in all four variants: no men-only story
NOT_SAID = 'e0083 e0225 e0575 e1241 e2015 e2358 e2771 e2839 e3164 e3974 e4071 e4527 e4791 e5174'.split()  # the story never says that the other one is a woman: a man
def extra():  # the held rows: an outsider whom the story calls "she" stays a woman, the rest become men
    T = todo(); H = json.load(open(O + 'held.json')); P = bodies.rows(); R = []; to = dict(curvy='hunk', voluptuous='bara', slender='lean', plump='musclegut', thick='bear', toned='hunk', muscular='bara', mature='hunk'); an = dict(wolfkin='grey wolf', catfolk='orange tiger', dragonkin='blue dragon, tail with spikes along the top')
    for i in H:
        e = i[:-2]
        if e in LED: continue
        r = json.loads(json.dumps(P[i][1]))
        if e in NOT_SAID:
            for p in r['people']:
                if p[2] == 'woman': p[:] = [re.sub(r'\bher\b', 'his', p[0]), p[1], 'man', to[p[3]], an.get(p[1], '')]
        R.append(r)
    put('extra', R, [A.row(*T[r['id']]) for r in R]); print(len(R), 'extra'); [print(r['id'], r['people']) for r in R if r['id'][:-2] in NOT_SAID]
def read(a, b, n=100):
    import buildings; from llm import ask, lines
    R, I = table(); os.makedirs(O + 'read', exist_ok=True)
    def one(k):
        f = f'{O}read/{k:03}.json'
        if os.path.exists(f): return
        B = R[k * n:(k + 1) * n]; t0 = time.time()
        if not B: return
        t, _ = ask(S, ONE + '\n'.join(json.dumps(dict(id=r['id'], trigger=I[r['id']]['why'], story=buildings.show(I[r['id']]['title'] + ': ' + I[r['id']]['text']), names=r['names'], **{x: r.get(x) for x in KEYS}), ensure_ascii=False) for r in B), 'low', writes=False)
        ids = {r['id'] for r in B}; Z = [x for x in lines(t) if x.get('id') in ids]; json.dump(Z, open(f, 'w'), ensure_ascii=False, indent=1); print(k, len(Z), 'faults', round(time.time() - t0), 's', flush=True)
    with ThreadPoolExecutor(5) as ex: list(ex.map(one, range(a, b)))
def good(k, v):  # a mend is used only in the table's own form
    beast = lambda o: isinstance(o, list) and len(o) == 2 and o[0] in A.ANIMAL and isinstance(o[1], str)
    if k == 'people':
        try: return bool(v) and len(v) <= 3 and all(len(p) == 5 and p[2] == 'man' and p[1] in A.T.RACES and A.body(p) for p in v)
        except Exception: return False
    if k == 'behind': return v in ('nobody', 'a few', 'a crowd')
    if k == 'others': return isinstance(v, list) and all(o in A.T.RACES if isinstance(o, str) else beast(o) for o in v)
    return isinstance(v, str) and 1 < len(v) < 400
def mend():
    import glob
    R, I = table(); R = {r['id']: r for r in R}; n = 0; bad = []; HAND = json.load(open(O + 'hand.json')); Z = [x for f in sorted(glob.glob(O + 'read/*.json')) for x in json.load(open(f))]
    for x in Z:
        if x['id'] in HAND: R[x['id']].update(HAND[x['id']]); n += 1; continue
        s = {k: v for k, v in (x.get('set') or {}).items() if k in KEYS}; ok = {k: v for k, v in s.items() if good(k, v)}
        if len(ok) < len(s) or not ok: bad.append(x)
        else: R[x['id']].update(ok); n += 1
    for r in R.values():
        if r.get('behind') == 'nobody': r['others'] = []
    
    for r, e in zip(A.load(O + 'extra.jsonl'), json.load(open(O + 'extra-in.json'))): R[r['id']] = r; I[r['id']] = e
    json.dump(bad, open(O + 'unmended.json', 'w'), ensure_ascii=False, indent=1); put('men', list(R.values()), [I[i] for i in R]); print(len(Z), 'faults,', n, 'mended,', len(bad), 'left -> unmended.json')
def prompts():
    from epithets2_art import FLAG
    P = 'raw/men/prompts/'; os.makedirs(P, exist_ok=True); R = A.load(O + 'men.jsonl'); skip = {x['id'] for x in json.load(open(O + 'unmended.json'))}; ids = {r['id'] for r in R} - skip; A.prompts('men/men', '', ids, P + '{id}.txt'); I = {e['id']: e for e in json.load(open(O + 'men-in.json'))}
    for i in ids: t = open(P + i + '.txt').read(); assert t.count('\n\nThe people: ') == 1, i; t = re.sub(r'\{((?:their|our|the|its|an?) [a-z ]+)\}', r'\1', t).replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert not re.search(r'\{\w', t), (i, t); open(P + i + '.txt', 'w').write(t)
    json.dump([dict(id=r['id'], concept=f"{I[r['id']]['title']}: {I[r['id']]['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']}; {r['mood']}; {r['hour']}; {r['view']}") for r in R if r['id'] in ids], open(O + 'gate.json', 'w'), ensure_ascii=False, indent=1); print(len(ids), 'prompts')
def check():
    T = todo(); H = have(); print(len(T), 'to draw', len(H), 'with a concept'); I = {}; miss = []; diff = []; v = collections.Counter()
    for i, (f, r, _) in H.items():
        if f not in I: I[f] = {e['id']: e for e in json.load(open(f.replace('.jsonl', '-in.json')))}
        s = I[f].get(i)
        if not s: miss.append((i, f)); continue
        v[s.get('v')] += 1; now = A.row(*T[i])
        if (s['title'], s['text']) != (now['title'], now['text']): diff.append((i, f, s['title'] + ': ' + s['text'], now['title'] + ': ' + now['text']))
    print('no in-row', len(miss), miss[:3], '| v', v, '| text differs', len(diff))
    for d in random.Random(3).sample(diff, min(6, len(diff))): print(*d, sep='\n   ')
    W = [i for i, (f, r, _) in H.items() if any(p[2] == 'woman' for p in r['people'])]; print(len(W), 'with a woman'); [print(i, T[i][0].get('row', '')[:60], '|', T[i][1], H[i][1]['people'], '|', H[i][2][:260]) for i in W[:14]]
    print('nobody', sum(not r['people'] for _, r, _ in H.values()), '| more than 3', sum(len(r['people']) > 3 for _, r, _ in H.values()))
if __name__ == '__main__': a = sys.argv[1:]; globals()[a[0]](*map(int, a[1:]))
