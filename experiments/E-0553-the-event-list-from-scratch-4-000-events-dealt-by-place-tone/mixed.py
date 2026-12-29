"""Every event's other mixed picture: woman x man (variant 4), or man x woman (3) where 4 is drawn. The same steps as men.py and men_new.py.
python3 mixed.py build                  todo.json {event: id}; rows with a plan -> all; stories without one -> table/art/mixed/new/ tables with their notes
RUN=1 python3 mixed.py read A B         fresh readers, 100 rows each, today's text -> read/NNN.json
RUN=1 python3 mixed.py write            the missing plans, tables of about 45 ; RUN=1 python3 mixed.py readnew
python3 mixed.py prompts                mends applied to every row that a reader has read -> raw/mixed/prompts/ID.txt and the gate's gate.json (run again whenever more is read)
python3 mixed.py count ; show N"""
import collections, glob, json, os, random, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, art_run as RU, bodies, final_pic as FP
O = A.D + 'mixed/'; NEW = O + 'new/'; P = 'raw/mixed/prompts/'; KEYS = ('place', 'view', 'hour', 'mood', 'behind', 'others', 'people')
J = lambda f: json.load(open(f)); LINE = lambda R: '\n'.join(json.dumps(r, ensure_ascii=False) for r in R) + '\n'
def dump(f, x, n=1): open(f + '.tmp', 'w').write(x if isinstance(x, str) else json.dumps(x, ensure_ascii=False, indent=n)); os.replace(f + '.tmp', f)
def cast(s):  # who leads, said to the writer and the readers
    if '{A} a ' in s['who']: return s['who'] + ('' if '{B}' in s['who'] else '; men and women around')
    return {3: 'men and women, a man in the lead', 4: 'men and women, a woman in the lead'}.get(s['v'], s['who']) + ', unless the story says otherwise'
def build():
    import men_new as N, tiers4 as T, tiers4_art as X
    os.makedirs(NEW, exist_ok=True); D = J(A.D + 'drawn.json'); B = bodies.rows(); R, I, todo, K, sib = [], [], {}, collections.defaultdict(list), 0; PL = N.drawn_plans()
    for e in A.everything():
        V = {c.get('v'): k for k, c in enumerate(e.get('cards') or [e])}; on = lambda v: (i := f"{e['id']}-{V[v] + 1}") in D or FP.found(i)
        v = next((v for v in (4, 3) if v in V and not on(v)), None)
        if v is None: continue
        i = f"{e['id']}-{V[v] + 1}"; todo[e['id']] = i; r = A.row(e, V[v])
        if i in B: R.append(json.loads(json.dumps(B[i][1]))); I.append(r); continue
        g = N.kind(i, e); r['title'], r['text'] = (x.replace('{nickname}', '{A}') for x in (r['title'], r['text']))
        if g == 'tie': y = T.BY[e['thing']][1]; t = e['tier']; r['why'] = f"{y['tiers'][t - 2]} -> {y['tiers'][t - 1]}, {X.SAY[y['where']]}. What stands in it: {T.ROOM[y['tiers'][t - 1]]}"
        q = next((PL[j] for w in (7 - v, 1, 2) if w in V and (j := f"{e['id']}-{V[w] + 1}") in PL and j in D), None)
        if q: sib += 1; r['why'] += f". The other picture of this event: {q['place'][:140]}; {', '.join(f'{p[1]} {p[2]}' for p in q['people'])}; {q['hour']}; {q['view']}"
        K[g].append(r)
    old = '- Men only: every person in the picture is a man, in front and behind. "who is in it" is strict.\n'; now = '- Men and women together: "who is in it" is strict. The one in the lead is the first of "people"; the story\'s "he" and "she" settle who is what. Where the story has only one person of its own, the others around are men and women.\n'; NT = N.notes(); assert all(n.count(old) == 1 for n in NT.values()); mem = NT['mem']
    for g, L in K.items():
        n = max(1, round(len(L) / 45))
        for j in range(n): x = [r for k, r in enumerate(L) if k * n // len(L) == j]; A.save(f'mixed/new/{g}{j + 1}', x); open(f'{NEW}{g}{j + 1}-note.txt', 'w').write(NT[g].replace(old, now).replace('than he has', 'than the one in front has'))
    dump(O + 'todo.json', todo); dump(O + 'all.jsonl', LINE(R)); dump(O + 'all-in.json', I); print(len(todo), 'to draw', collections.Counter(r['v'] for r in I), len(R), 'with a plan, without', {g: len(L) for g, L in K.items()}, 'drawn sibling', sib)
S = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
ONE = """Each row is a small story and the plan of its picture: the place, the people in front, others further back, hour, mood, view. The painter sees the story and the plan. {A} and {B} in a story are the people named in the plan. "cast" says who is a man and who is a woman; those behind are men and women.
Report a row only when a player would see that the picture is wrong: it contradicts its story (who is where, what they do, when, what a person is said to be, a people or a land the story names), the place is another one than the story's, somebody the story turns on is missing from "people", a person is a man where the story or the cast says woman or the other way round, or the moment cannot be drawn as one clear picture. Taste is no fault. The plans were made some time ago and the stories were touched since, so a plan may still hold an old name of a place.
"set" gives only the mended fields, each whole and ready to use (place, view, hour, mood, behind, others, or people as the full list in the same form, at most three, with the same body words). One line a fault:
{"id":"..","fault":"..","set":{"view":"..."},"serious":1-5}

"""
MORE = 'A trigger with "What stands in it" is a building of the fort as it stands now: report a row too when its place says something else than that (another wall colour, a thing that is not there, its big thing left out though the story plays there). "The other picture of this event" is drawn already: report a row that would look the same. Report a thrall without an iron collar, or a merc with one.\n\n'
def say(r, s): import buildings; return json.dumps(dict(id=r['id'], trigger=s['why'], cast=cast(s), story=buildings.show(s['title'] + ': ' + s['text']), names=r['names'], **{x: r.get(x) for x in KEYS}), ensure_ascii=False)
def readers(L, folder, n, a, b, more=''):
    from llm import ask, lines
    os.makedirs(folder, exist_ok=True)
    def one(k):
        f = f'{folder}/{k:03}.json'; B = L[k * n:(k + 1) * n]; t0 = time.time()
        if not B or os.path.exists(f): return
        t, _ = ask(S, ONE + more + '\n'.join(say(*x) for x in B), 'low', writes=False); ids = {r['id'] for r, _ in B}; Z = [x for x in lines(t) if x.get('id') in ids]; dump(f, dict(ids=sorted(ids), faults=Z)); print(k, len(Z), 'faults', round(time.time() - t0), 's', flush=True)
    with ThreadPoolExecutor(5) as ex: list(ex.map(one, range(a, b)))
def table(): return list(zip(A.load(O + 'all.jsonl'), J(O + 'all-in.json')))
def read(a, b): readers(table(), O + 'read', 100, a, b)
def names(): return sorted(os.path.basename(f)[:-8] for f in glob.glob(NEW + '*-in.json'))
def rows(): return [(r, S_[r['id']]) for n in names() if os.path.exists(f'{NEW}{n}.jsonl') for S_ in [{e['id']: e for e in J(f'{NEW}{n}-in.json')}] for r in A.load(f'{NEW}{n}.jsonl')]
def readnew(): L = rows(); readers(L, NEW + 'read', 30, 0, len(L) // 30 + 1, MORE)
def lead(r, s):  # {A} and {B} have the sex their variant says
    for L in 'AB':
        g = re.search(r'\{%s\} a (man|woman)' % L, s['who']); n = (r['names'] or {}).get(L)
        if g and n and any(isme(p[0], L, n) and p[2] != g[1] for p in r['people']): return f'{L} is a {g[1]}'
def isme(t, L, n):  # the person called so; "Hana's brother" and "the mother of Hana" are not Hana
    n = n.split()[0]; t = t.replace('{%s}' % L, n); return n in t and not re.search(rf"{re.escape(n)}['’]s?\b|\b(of|to|for) {re.escape(n)}\b", t.split(',')[0])
def bad(r, s):
    f = RU.fault(r, s) or lead(r, s)
    if f: return f
    if not r['people']: return 'nobody'
    if '{A}' not in s['who'] and r['behind'] == 'nobody' and len({p[2] for p in r['people']}) < 2: return 'only one sex'
    try: [A.body(p) for p in r['people']]
    except AssertionError as x: return str(x)
    for L in 'AB':
        if '{%s}' % L in s['title'] + s['text'] and not (r['names'] or {}).get(L): return f'no name {L}'
def write():
    def one(n):
        E = J(f'{NEW}{n}-in.json'); f = f'{NEW}{n}.jsonl'; got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}; note = open(f'{NEW}{n}-note.txt').read(); no = lambda e: 'missing' if e['id'] not in got else bad(got[e['id']], e)
        for turn in range(3):
            need = [e for e in E if no(e)]
            if not need: break
            t0 = time.time(); t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', note + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {cast(e)} | {e['title']}: {e['text']}" for e in need), 'medium', 3000, writes=False); ids = {e['id'] for e in need}
            for r in A.lines(t):
                if r.get('id') in ids: got[r['id']] = r
            dump(f, LINE(got[e['id']] for e in E if e['id'] in got)); print(n, turn, len(need), 'asked, still faulty:', [(e['id'], no(e)) for e in need if no(e)][:6], round(time.time() - t0), 's', flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, names()))
def good(k, v):  # a mend is used only in the table's own form
    beast = lambda o: isinstance(o, list) and len(o) == 2 and o[0] in A.ANIMAL and isinstance(o[1], str)
    if k == 'people':
        try: return bool(v) and len(v) <= 3 and all(len(p) == 5 and p[2] in ('man', 'woman') and p[1] in A.T.RACES and (p[1] not in A.ANIMAL or p[4]) and A.body(p) for p in v)
        except Exception: return False
    if k == 'behind': return v in ('nobody', 'a few', 'a crowd')
    if k == 'others': return isinstance(v, list) and all(o in A.MANY if isinstance(o, str) else beast(o) for o in v)
    return isinstance(v, str) and 1 < len(v) < 400
STIFF = 'Any log, beam, plank, pole or ladder in the picture is straight and rigid from end to end.'
def prompts():
    import buildings; from epithets2_art import FLAG
    os.makedirs(P, exist_ok=True); D = J(A.D + 'drawn.json'); HAND = J(O + 'hand.json') if os.path.exists(O + 'hand.json') else {}; ok, left, n = [], [], 0
    for L, folder in ((table(), O + 'read'), (rows(), NEW + 'read')):
        M = {r['id']: (r, s) for r, s in L}; Q = [J(f) for f in sorted(glob.glob(folder + '/*.json'))]; seen = {i for q in Q for i in q['ids']}; hurt = set()
        for x in (x for q in Q for x in q['faults']):
            i = x['id']
            if i in HAND or i not in M: continue
            r, s = M[i]; m = {k: v for k, v in (x.get('set') or {}).items() if k in KEYS}
            if m and all(good(k, v) for k, v in m.items()) and not lead({**r, **m}, s): r.update(m); n += 1
            else: left.append(x); hurt.add(i)
        for i in seen & set(M):
            r, s = M[i]; r.update(HAND.get(i, {}))
            if r['behind'] == 'nobody': r['others'] = []
            elif not r['others']: r['behind'] = r['behind']
            if lead(r, s) and i not in HAND: left.append(dict(id=i, fault=lead(r, s), text=s['text'])); hurt.add(i)
            if i not in hurt: ok.append((r, s))
    BO = J(O + 'body.json') if os.path.exists(O + 'body.json') else dict(change={}, figure={}); FIG = {}  # mixed_bodies.py: the shares, last of all
    for r, s in ok:
        for k, p in enumerate(r['people']):
            c = BO['change'].get(f"{r['id']}#{k}")
            if c and p[3] == c[0]: p[3] = c[1]
            if p[2] == 'woman' and p[3] == 'mature': FIG.setdefault(r['id'], []).append(BO['figure'].get(f"{r['id']}#{k}", 'curvy'))
    ok.sort(key=lambda x: x[0]['id']); dump(O + 'mixed.jsonl', LINE(r for r, _ in ok)); dump(O + 'mixed-in.json', [s for _, s in ok]); dump(O + 'left.json', left); new = {r['id'] for r, _ in ok if r['id'] not in D}; A.prompts('mixed/mixed', '', new, P + '{id}.part')
    for r, s in ok:
        if r['id'] not in new: continue
        f = P + r['id']; t = open(f + '.part').read(); assert t.count('\n\nThe people: ') == 1, r['id']; t = re.sub(r'\{((?:[Tt]heir|[Oo]ur|[Tt]he|[Ii]ts|[Aa]n?) [a-z ]+)\}', r'\1', t)
        if re.search(r'\b(carr\w+|haul\w*|lift\w*|shoulders?|balanc\w+|climb\w*)\b', s['text']) and re.search(r'\b(logs?|beams?|planks?|poles?|ladders?|tree trunk|masts?)\b', s['text']): t = t.replace('\n\nThe people: ', ' ' + STIFF + '\n\nThe people: ', 1)
        t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1)
        for x in FIG.get(r['id'], []): assert A.OWN in t, r['id']; t = t.replace(A.OWN, 'her figure: ' + A.WORDS['woman'][x].partition(': ')[2], 1)
        assert not re.search(r'\{\w', t) and 'her own figure' not in t, (r['id'], t); open(f + '.part', 'w').write(t)
    dump(O + 'gate.json', [dict(id=r['id'], concept=f"{s['title']}: {s['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']}; {r['mood']}; {r['hour']}; {r['view']}") for r, s in ok])
    a = J('art-table.json'); K = 'table/art/men/art-gate-men.json'
    if 'mixed' not in a['table']: dump(K, a, 0)
    dump('art-table.json', dict(table=O + 'gate.json', reader=f"Fresh Opus readers, 2026-12-29, every row against today's story: {n} faults mended, {len(left)} rows held back (table/art/mixed/read, table/art/mixed/new/read).", part=dict(ids=[r['id'] for r, _ in ok], point=int(os.environ.get('POINT') or a['part']['point']), words='lets draw the female-male variant one instead (or the male-female if the female-male was already drawn)')), 0)
    [os.replace(P + i + '.part', P + i + '.txt') for i in new]; print(len(ok), 'ready,', len(new), 'prompts to draw,', n, 'mended, held back', len(left)); [print(json.dumps(x, ensure_ascii=False)[:600]) for x in left[:int(os.environ.get('LEFT', 12))]]
def count():
    L = A.load(O + 'mixed.jsonl')
    for g in ('man', 'woman'):
        Q = [p for r in L for p in r['people'] if p[2] == g]; print(g, len(Q), *({k: round(100 * v / len(Q), 1) for k, v in collections.Counter(p[c] for p in Q).most_common()} for c in (3, 1)))
    print(collections.Counter(r['behind'] for r in L), collections.Counter(r['tone'] for r in L))
def show(n):
    for r, s in random.sample(rows() or table(), n): print('\n' + r['id'], bad(r, s) or 'ok', '|', cast(s), '|', s['title'] + ':', s['text'], '\n  ', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
if __name__ == '__main__': a = sys.argv[1:]; globals()[a[0]](*map(int, a[1:]))
