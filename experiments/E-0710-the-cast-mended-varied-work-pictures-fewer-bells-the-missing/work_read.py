"""After work_all.py write: two fresh readings, then the named lines again.
  python3 -B work_read.py read ROUND   -> read/<round>-*.json     fix ROUND -> work/z<round>-*.json (later files win)     count"""
from work_all import *
def lines():
    D = {}
    for f in sorted(glob.glob(ME + '/work/*.json')):
        for x in J(f): D[x['id']] = x
    return D
KEY = {k[1]: k for k in A}; tr = lambda i: trade(KEY[i]) if trade(KEY[i]) in BUILD else 'job'
def objs(sy, msg, name, effort='low'):
    def go():
        t = P.ask(sy, msg, effort=effort, writes=False)[0]; q = [json.loads(l) for l in t.split('\n') if l.strip().startswith('{')]; assert q or 'NONE' in t, t[:150]; return q
    return P.tries(go, name)
def alike(z):
    t, rd, new, D = z; f = f'{ME}/read/{rd}-alike-{t}.json'
    if os.path.exists(f): return
    L = [i for i in D if tr(i) == t]; old = [k[1] for k in A if k[1] not in D and (trade(k) == t) and drawn(k)] if t != 'job' else []; N = {}
    txt = '\n'.join(f'{(N.setdefault(str(n + 1), i), n + 1)[1]}{"" if new is None or i in new else " (fixed)"}. {D[i]["a"]} / {D[i]["b"]}' for n, i in enumerate(L)) + ('\n\nDRAWN ALREADY, they cannot change:\n' + '\n'.join('- ' + now(KEY[i]) for i in old) if old else '')
    q = objs('You read the work pictures of a big game cast side by side, as a player who sees hundreds of them and gets tired of what comes back.', f'Each line is one worker, a two-picture animation ({t}).\n{txt}\n\nFind the pictures that a player would call the same: the same thing used in the same way on the same kind of target, whatever the words or the mood. The same weapon or the same place alone is not the same picture. In a cast this big an idea may stand up to three times. Where an idea comes more often, or two lines are nearly the same scene, keep the ones that are best and name the others{"; never one marked (fixed)" if new is not None else ""}. One JSON object on ONE line for each idea: {{"idea": "3 to 8 words", "change": [line numbers]}}. If there is nothing, reply NONE.', f'alike {t}')
    json.dump([dict(id=N[str(n)], why='too many of: ' + x['idea']) for x in q for n in x['change'] if str(n) in N and (new is None or N[str(n)] in new)], open(f, 'w'), indent=0, ensure_ascii=False)
def sense(z):
    n, rd, ids, D = z; f = f'{ME}/read/{rd}-sense-{n:02}.json'
    if os.path.exists(f): return
    q = objs('You check the work pictures of a medieval-fantasy mercenary-company game before a painter draws them as two tiny sprites that flip back and forth. You know nothing else.', '\n'.join(json.dumps({'id': i, 'who': R[KEY[i]]['twist'], 'gear': R[KEY[i]]['kit'], **({'restraints': R[KEY[i]].get('restraint', '')} if R[KEY[i]]['kind'] == 'thrall' else {}), 'a': D[i]['a'], 'b': D[i]['b']}, ensure_ascii=False) for i in ids) + '\n\nName only real faults: it makes no sense, or nobody could tell what is going on; it does not fit this person; "a" and "b" are not one movement in one place; hands or weapon are not possible (two hands doing three things, a bow drawn with one hand, tied hands that swing apart); a lot of small things that a tiny sprite cannot show; somebody suffers in a way that is cruel and not funny; a young person or animal; something sexual. Odd, funny and magical is welcome. One JSON object on ONE line for each fault: {"id": "...", "why": "under 20 words"}. If there is none, reply NONE.', f'sense {n}')
    json.dump([x for x in q if x.get('id') in D], open(f, 'w'), indent=0, ensure_ascii=False)
def notes(rd):
    N = collections.defaultdict(list)
    for f in sorted(glob.glob(f'{ME}/read/{rd}-*.json')):
        for x in J(f): N[x['id']].append(x['why'])
    return N
def fix(z):
    t, n, rd, ids, D, N, common = z; f = f'{ME}/work/z{rd}-{t}-{n:02}.json'
    if os.path.exists(f): return
    msg = (head(t) if t != 'job' else f"THE STATION is each person's own workplace.\nOUT is {MISC}.\n") + '\nThese people have a work picture that a reader sent back. Give each a new one, or mend it when the note only asks for that; keep "where" as it is.' + TELL + '\n\n' + '\n'.join(row(KEY[i])[:-1] + ', ' + json.dumps({'where': D[i]['where'], 'sent back': D[i]['a'] + ' / ' + D[i]['b'], 'note': '; '.join(N[i])}, ensure_ascii=False)[1:] for i in ids) + '\n\nIDEAS THE CAST HAS ENOUGH OF:\n' + '\n'.join('- ' + c for c in common) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "where", "work", "a", "b", "other"}.'
    json.dump(ask(BRIEF, msg, set(ids), f'fix {t} {n}'), open(f, 'w'), indent=0, ensure_ascii=False)
if __name__ == '__main__':
    D = lines(); c = ARG[0]; rd = ARG[1] if len(ARG) > 1 else '1'; os.makedirs(ME + '/read', exist_ok=True)
    def safe(g):
        def h(z):
            try: g(z)
            except BaseException as e: print('FAILED', g.__name__, z[:2], repr(e)[:200], flush=True)
        return h
    if c == 'read':
        new = None if rd == '1' else {x['id'] for f in glob.glob(f'{ME}/work/z{int(rd) - 1}-*.json') for x in J(f)}; I = sorted(D if new is None else new); random.Random(rd).shuffle(I); S2 = [(n, rd, I[n::max(1, len(I) // 90)], D) for n in range(max(1, len(I) // 90))]
        with cf.ThreadPoolExecutor(8) as ex: list(ex.map(safe(alike), [(t, rd, new, D) for t in [*BUILD, 'job']])); list(ex.map(safe(sense), S2))
        N = notes(rd); print(len(I), 'read', len(N), 'sent back', collections.Counter(tr(i) for i in N), sum(any(w.startswith('too many') for w in v) for v in N.values()), 'alike')
    if c == 'fix':
        N = notes(rd); G = collections.defaultdict(list); [G[tr(i)].append(i) for i in sorted(N)]; B = []
        for t, L in G.items():
            random.Random(t).shuffle(L); n = max(1, round(len(L) / 30)); common = sorted({w[13:] for i in L for w in N[i] if w.startswith('too many')})
            B += [(t, k, rd, L[k::n], D, N, common) for k in range(n)]
        with cf.ThreadPoolExecutor(8) as ex: list(ex.map(safe(fix), B))
        print('END', len(N))
    if c == 'count':
        for t in [*BUILD, 'job']:
            L = [i for i in D if tr(i) == t]; print(t, len(L), collections.Counter(D[i]['where'] for i in L), 'pillory', sum('pillor' in D[i]['a'] + D[i]['b'] for i in L), 'bell', sum(bool(re.search(r'\bbells?\b', D[i]['a'] + D[i]['b'])) for i in L), 'thrall', sum('thrall' in D[i]['a'] for i in L))
        W3 = collections.Counter(w for i in D for w in words(D[i]['a'] + ' ' + D[i]['b'])); print([(w, c) for w, c in W3.most_common(130)][40:])
