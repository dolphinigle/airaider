"""Image concepts for the men-only stories that had none (D-1103 point 3646): the tier-ups (tie), epithets (epi), one-time news (mem), lands and the rest (gen).
python3 men_new.py build ; RUN=1 python3 men_new.py write (tables of about 45, four at once, faulty rows asked again) ; RUN=1 python3 men_new.py read (fresh readers, mends applied) ; python3 men_new.py show N"""
import collections, glob, json, os, random, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, art_run as RU, men, memories_art as MA, epithets2_art as EA, tiers4 as T, tiers4_art as X
O = A.D + 'men/new/'; os.makedirs(O, exist_ok=True)
STRICT = '- Men only: every person in the picture is a man, in front and behind. "who is in it" is strict.\n- Where a row ends with "The other picture of this event", that one is drawn already: give yours other peoples, another corner or place, another moment of the day and another view.\n- Everybody is a grown adult: give each main person an age from twenty-five up, the slender and round-faced ones from thirty. Two arms each, two ears or horns in full view.\n- Behind a crocodile, dragonkin, wolfkin or catfolk in front, those behind of the same people have other colours and animals than he has.\n'
def fix(n): return re.sub(r'- "who is in it" is strict[^\n]*\n', '', n)
def notes():
    L = open(A.D + 'lands65-note.txt').read().split('Five pictures of the same set')[0]
    return dict(tie=fix(open(A.D + 'tu1-note.txt').read()) + STRICT, epi=fix(EA.NOTE).replace('"Lucky" is {A}\'s new nickname: the same person. ', '') + STRICT, mem=fix(MA.NOTE).replace('a man and a woman', 'men') + STRICT, gen=L + 'Places: the trigger says what the land is, where it matters; otherwise name no land and keep our own rooms plain. A thrall wears plain worn clothes and an iron collar and is never "hot"; say the collar in "who they are".\n' + STRICT)
def kind(i, e): return 'tie' if re.search(r'^n\d+t\d', i) else 'epi' if 'epithet' in e.get('row', '') else 'mem' if i[0] == 'n' else 'gen'
def drawn_plans():
    P = {}
    for f in glob.glob(A.D + '*.jsonl') + glob.glob(A.D + 'run/*.jsonl') + glob.glob(A.D + 'rest/*.jsonl'):
        try:
            for r in A.load(f):
                if isinstance(r, dict) and r.get('people') and r.get('place'): P[r['id']] = r
        except Exception: pass
    return P
def build():
    TD = men.todo(); H = men.have(); P = drawn_plans(); K = collections.defaultdict(list); D = json.load(open(A.D + 'drawn.json')); sib = 0
    for i, (e, k) in TD.items():
        if i in H: continue
        r = A.row(e, k); g = kind(i, e); r['who'] = r['who'] if '{' in r['who'] else 'men'; r['title'], r['text'] = (x.replace('{nickname}', '{A}') for x in (r['title'], r['text']))
        if g == 'tie': y = T.BY[e['thing']][1]; t = e['tier']; r['why'] = f"{y['tiers'][t - 2]} -> {y['tiers'][t - 1]}, {X.SAY[y['where']]}. What stands in it: {T.ROOM[y['tiers'][t - 1]]}"
        q = next((P[j] for v in (3, 4, 2) if (j := f"{e['id']}-{v}") in P and j in D), None)
        if q: sib += 1; r['why'] += f". The other picture of this event: {q['place'][:140]}; {', '.join(f'{p[1]} {p[2]}' for p in q['people'])}; {q['hour']}; {q['view']}"
        K[g].append(r)
    N = notes()
    for g, L in K.items():
        n = max(1, round(len(L) / 45)); parts = [[] for _ in range(n)]
        for j, r in enumerate(L): parts[j * n // len(L)].append(r)
        for j, x in enumerate(parts, 1): A.save(f'men/new/{g}{j}', x); open(f'{O}{g}{j}-note.txt', 'w').write(N[g])
    print({g: len(L) for g, L in K.items()}, 'with a drawn sibling', sib)
def names(): return sorted(os.path.basename(f)[:-8] for f in glob.glob(O + '*-in.json'))
def bad(r, s): 
    f = RU.fault(r, s)
    if f: return f
    if any(p[2] != 'man' for p in r['people']): return 'a woman'
    if not r['people']: return 'nobody'
    try: [A.body(p) for p in r['people']]
    except AssertionError as x: return str(x)
    if '{A}' in s['title'] + s['text'] and not (r['names'] or {}).get('A'): return 'no name'
    if '{B}' in s['title'] + s['text'] and not (r['names'] or {}).get('B'): return 'no name B'
def write():
    def one(n):
        E = json.load(open(f'{O}{n}-in.json')); f = f'{O}{n}.jsonl'; got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}; note = open(f'{O}{n}-note.txt').read()
        for turn in range(3):
            need = [e for e in E if e['id'] not in got or bad(got[e['id']], e)]
            if not need: break
            t0 = time.time(); t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', note + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {e['who']} | {e['title']}: {e['text']}" for e in need), 'medium', 3000, writes=False); S = {e['id']: e for e in need}
            for r in A.lines(t):
                if r.get('id') in S: got[r['id']] = r
            open(f, 'w').write('\n'.join(json.dumps(got[e['id']], ensure_ascii=False) for e in E if e['id'] in got) + '\n'); print(n, turn, len(need), 'asked, still faulty:', [(e['id'], bad(got[e['id']], e) if e['id'] in got else 'missing') for e in need if e['id'] not in got or bad(got[e['id']], e)][:6], round(time.time() - t0), 's', flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, names()))
def rows(): return [(r, S[r['id']]) for n in names() for S in [{e['id']: e for e in json.load(open(f'{O}{n}-in.json'))}] for r in A.load(f'{O}{n}.jsonl')]
def read():
    L = rows(); N = 30; say = lambda r, s: json.dumps(dict(id=r['id'], trigger=s['why'], story=s['title'] + ': ' + s['text'], **{k: w for k, w in r.items() if k not in ('id', 'tone')}), ensure_ascii=False)
    more = 'A trigger with "What stands in it" is a building of the fort as it stands now: report a row too when its place says something else than that (another wall colour, a thing that is not there, its big thing left out though the story plays there). "The other picture of this event" is drawn already: report a row that would look the same. Report a thrall without an iron collar, or a merc with one.\n\n'
    with ThreadPoolExecutor(4) as ex: Z = [x for r in ex.map(lambda k: A.lines(A.ask(men.S, men.ONE + more + '\n'.join(say(*x) for x in L[k:k + N]), 'low', writes=False)[0]), range(0, len(L), N)) for x in r]
    json.dump(Z, open(O + 'read.json', 'w'), ensure_ascii=False, indent=1); M = collections.defaultdict(dict); left = []; I = dict((r['id'], (r, s)) for r, s in L)
    for x in Z:
        if x.get('id') not in I: continue
        s = {k: v for k, v in (x.get('set') or {}).items() if k in men.KEYS}; r, st = I[x['id']]
        if s and all(men.good(k, v) for k, v in s.items()) and not bad({**r, **s}, st): r.update(s); M[x['id']] = s
        else: left.append(x)
    for n in names(): E = json.load(open(f'{O}{n}-in.json')); open(f'{O}{n}.jsonl', 'w').write('\n'.join(json.dumps(I[e['id']][0], ensure_ascii=False) for e in E if e['id'] in I) + '\n')
    json.dump(left, open(O + 'left.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'read,', len(Z), 'faults,', len(M), 'mended, left', len(left)); [print(json.dumps(x, ensure_ascii=False)) for x in left]
def join():  # the read concepts join the run: table, gate, prompts
    from epithets2_art import FLAG
    L = rows(); skip = {x['id'] for x in json.load(open(O + 'left.json'))} if os.path.exists(O + 'left.json') else set(); L = [(r, s) for r, s in L if r['id'] not in skip]; assert not (x := [r['id'] for r, s in L if bad(r, s) and not (len(r['people']) == 4 and bad({**r, 'people': r['people'][:3]}, s) is None)]), x
    men.put('new-men', [r for r, _ in L], [s for _, s in L]); P = 'raw/men/prompts/'; ids = {r['id'] for r, _ in L}; A.prompts('men/new-men', '', ids, P + '{id}.part'); G = json.load(open(men.O + 'gate.json')); G = [g for g in G if g['id'] not in ids]
    for r, s in L:
        t = open(P + r['id'] + '.part').read(); assert t.count('\n\nThe people: ') == 1; t = re.sub(r'\{((?:their|our|the|its|an?) [a-z ]+)\}', r'\1', t).replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert not re.search(r'\{\w', t), t
        G.append(dict(id=r['id'], concept=f"{s['title']}: {s['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']}; {r['mood']}; {r['hour']}; {r['view']}")); open(P + r['id'] + '.part', 'w').write(t)
    json.dump(G, open(men.O + 'gate.tmp', 'w'), ensure_ascii=False, indent=1); os.replace(men.O + 'gate.tmp', men.O + 'gate.json'); a = json.load(open('art-table.json')); a['part']['ids'] = sorted({g['id'] for g in G}); a['reader'] = a['reader'].split(' The 726')[0] + ' The stories that had no concept: written and read by fresh readers the same day (table/art/men/new/read.json).'; json.dump(a, open('art-table.tmp', 'w'), indent=0, ensure_ascii=False); os.replace('art-table.tmp', 'art-table.json')
    [os.replace(P + i + '.part', P + i + '.txt') for i in ids]; print(len(ids), 'joined,', len(G), 'in all, left out', sorted(skip))
def show(n):
    for r, s in random.sample(rows(), n): print('\n' + r['id'], bad(r, s) or 'ok', '|', s['title'] + ':', s['text'], '\n  ', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
if __name__ == '__main__': a = sys.argv[1:]; globals()[a[0]](*map(int, a[1:]))
