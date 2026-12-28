"""The feeling pictures that come back too often (point 3238), for people without a sheet. Code counts how many must go to reach the goal and picks them by chance; the writer gives each person a new picture, big batches side by side.
  python3 -B poses.py plan | write [N] | read | fix   -> poses/<nn>.json [{id, rest: "...", ..}]"""
from work_all import *
POSE = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate']; ID = ('name', 'twist', 'work', 'kit', 'keepsake', 'before', 'variant', 'jobPiece', 'clothes'); n = len(A); KEY = {k[1]: k for k in A}
# what: (the words, the fields, the goal in % of all people, or None = all of them that can change)
RULE = {
 'curled up': (r'\bcurl(?:s|ed|ing)?\b(?! (?:hair|horn|lock|toe|lip|(?:his|her) (?:toes|lip|tail|fingers)))', ('rest', 'sad'), 14),
 'a bell': (r"\b(?:hand|cow|door)?-?bells?(?! ?-?(?:shaped|sleeve|sleeved|bottom|muzzle|guard|mouthed))\b", POSE, 0),
 'twirling on the spot': (r'\b(?:twirl\w*|spin(?:s|ning)?|pirouett\w*)\b(?! (?:the|a|an|his|her|one|two|both) )', ('celebrate',), 4.5),
 'a kiss': (r'\bkiss\w*', POSE, 2), 'tongue out': (r'\btongue\b', POSE, 2), 'puffed cheeks': (r'\bpuff\w* (?:[\w-]+ ){0,3}cheeks?|cheeks? (?:[\w-]+ ){0,2}puffed', POSE, 4), 'stamping a foot': (r'\b(?:stamp|stomp)\w*', ('angry', 'celebrate'), 5),
 'sitting cross-legged': (r'cross-legged', POSE, 7), 'hiding behind something': (r'\bhid(?:es|ing) (?:[\w-]+ ){0,4}behind|\bbehind (?:[\w-]+ ){0,3}hands', POSE, 5), 'a wink': (r'\bwink\w*', POSE, 2),
 'flowers or petals': (r'\b(?:flowers?|petals?|bouquets?|blossoms?|roses?|dais(?:y|ies)|garlands?)\b', POSE, 11.5), 'ribbons': (r'\bribbons?\b', POSE, 7), 'a cat': (r'\b(?:cats?|tomcats?|kittens?)\b', POSE, 1.5), 'a bird': (r'\b(?:birds?|sparrows?|pigeons?|doves?|ducks?(?! (?:behind|under|down|low|away|his|her))|goose|geese|hens?|chickens?|rooster)\b', POSE, 4),
 'juggling': (r'\bjuggl\w+', POSE, 1.5), 'a puppet or doll': (r'\b(?:puppets?|dolls?|marionettes?)\b', POSE, 1), 'soup, stew or bread': (r'\b(?:soup|stew|bread|loaf|porridge|broth)\b', ('rest', 'leisure'), 5), 'a feather': (r'\bfeathers?\b', POSE, 4), 'a butterfly or moth': (r'\b(?:butterfl\w+|moths?)\b', POSE, 1), 'pebbles': (r'\bpebbles?\b', POSE, 1.5), 'a mug, wine or beer': (r'\b(?:mugs?|tankards?|wine|ale|beer|goblets?)\b', POSE, 6)}
def plan():
    T2 = collections.defaultdict(lambda: collections.defaultdict(list)); r = random.Random(31); free = {k for k in A if not drawn(k)}
    for what, (p, F, goal) in RULE.items():
        x = re.compile(p, re.I); has = {}; ident = {k for k in A if any(isinstance(R[k].get(f), str) and x.search(R[k][f]) for f in ID)}
        for k in A: has[k] = [f for f in F if x.search(A[k].get(f) or '')]
        H = [k for k in A if has[k] or (k in ident and what not in ('curled up',))]; can = [k for k in H if k in free and k not in ident and has[k]]; want = max(0, len(H) - round(goal * n / 100)); r.shuffle(can); go = can[:want]
        print(f'{what}: {len(H)} have it, goal {goal}% = {round(goal * n / 100)}, {len(can)} can change, {len(go)} do')
        for k in go:
            for f in has[k]: T2[k][f].append(what)
    return {k[1]: dict(v) for k, v in T2.items()}
BRIEF2 = '''You mend single sprite pictures of finished characters of a medieval-fantasy mercenary-company game. Each person has a sheet of small, big-headed figures, and players love them for how they act. In a cast of six thousand some pictures came back far too often; these people get another one in that place.

For each person you see who they are and, under "change", the pictures to replace, each with the sentence it has now and what is too common in it. Write a new sentence for each: another idea altogether, one that only this person would have: from their trade, their old life, their gear, their pride, their vice. Look at their other pictures so that you repeat none of them. Never force something odd on somebody it does not suit: a quiet person has a quiet picture.

What each picture is for:
- idle: who they are at a glance, with the thing they carry; good to look at for hours.
- sad: low spirits in their own way. - angry: how this person gets angry, loud or cold. - talk: on their feet, in the middle of a sentence to somebody off to the right.
- leisure: their own pleasure in a free hour, with a thing small enough to hold.
- celebrate: their own kind of joy, for a won fight or good news.
- surprised: a blow in a fight or a shock, clothes torn, everything covered that must be; nobody bleeds.
- rest: worn out, sore, catching their breath, eating, washing, mending, or asleep (about one in three). The picture is a little narrower than it is tall, so they sit, slump, lean, squat, kneel, doze on their feet, sprawl against something, lie with the legs up on something: a different body shape for each person of the batch. Nobody curls up.
The feelings show the feeling and leave its reason out.

One short, full sentence each, 8 to 16 words, starting with He or She, as you would tell a friend what you see: what they are doing, with what, and the mood in a word or two. The whole body tells it, so that the black shape alone is remembered. Name a part of the body only when the idea is about it. Only what they carry or could pick up there; what is with them is small and seen whole. Everyone is a grown adult and alone in the picture, safe for work. No young animals, nobody rides.'''
def row2(i, C):
    k = KEY[i]; r = R[k]; a = A[k]; return json.dumps({'id': i, 'name': r['name'], 'who': r['twist'], 'temper': r['personality'], 'gear': r['kit'], **({'old life': r.get('before', ''), 'restraints': r.get('restraint', '')} if r['kind'] == 'thrall' else {}), 'other pictures': '; '.join(a[f] for f in POSE if f not in C[i] and a.get(f)), 'change': {f: f'{a[f]} [too common: {", ".join(w)}]' for f, w in C[i].items()}}, ensure_ascii=False)
ALLBAD = re.compile('|'.join(f'(?:{p})' for w, (p, F, g) in RULE.items() if w in ('curled up', 'a bell', 'a kiss', 'tongue out', 'puffed cheeks', 'sitting cross-legged', 'a wink', 'juggling', 'a puppet or doll', 'a cat')), re.I)
def bad2(i, x, C):
    b = []
    for f in C[i]:
        s = x.get(f) or ''; m = ALLBAD.search(s) or NO.search(s) or T.YOUNG.search(s)
        if not 6 <= len(s.split()) <= 20: b.append(f'{f}: 8 to 16 words')
        if not re.match(r'(He|She)\b', s): b.append(f'{f}: start with He or She')
        if m and not (R[KEY[i]]['kit'] + R[KEY[i]]['name']).lower().count(m.group(0).lower()): b.append(f'{f}: "{m.group(0)}" is too common or not allowed')
    return b
def batch(z):
    nr, ids, C, note = z[:4]; f = f'{ME}/poses/{nr}.json'
    if os.path.exists(f): return
    flds = sorted({p for i in ids for p in C[i]}); ideas = '\n'.join(f'- {p}: ' + '; '.join(x['idea'] for x in random.Random(nr + p).sample([x for x in PL[p] if not ALLBAD.search(x['idea'])], 9)) for p in flds)
    msg = '\n'.join(row2(i, C) for i in ids) + note + '\n\nIDEAS from old books, loose sparks, never to be taken as they stand:\n' + ideas + '\n\nAll these people stand side by side in the game: read your sentences through before you answer, and change whatever looks like another one. Reply with one JSON object per person, in this order, each on ONE line: {"id", and one key for each picture under "change"}.'
    keep, why = {}, {}
    def take(m, c):
        q = [x for x in P.lastjson(P.ask(BRIEF2, m, effort='low', writes=False)[0], c) if x['id'] in ids]; assert len(q) >= .8 * c, (len(q), c)
        for x in q:
            b = bad2(x['id'], x, C)
            if b: why[x['id']] = (b, x)
            else: keep[x['id']] = {'id': x['id'], **{p: x[p].strip() for p in C[x['id']]}}; why.pop(x['id'], None)
    P.tries(lambda: take(msg, len(ids)), f'poses {nr}'); [why.setdefault(i, (['missing'], {'id': i})) for i in ids if i not in keep]
    for _ in range(3):
        if not why: break
        m = msg + '\n\nANSWERED ALREADY; only these broke a rule:\n' + '\n'.join(f'- {json.dumps(x, ensure_ascii=False)}  RULE: {"; ".join(b)}' for b, x in why.values()) + f'\n\nReply only with these {len(why)}, whole, each on ONE line.'
        try: P.tries(lambda: take(m, len(why)), f'poses {nr} mend {len(why)}')
        except SystemExit: pass
    if why: print('LEFT', nr, {i: b for i, (b, x) in why.items()}, flush=True)
    json.dump(list(keep.values()), open(f, 'w'), indent=0, ensure_ascii=False)
PL = {p: J(glob.glob('/mnt/work/airaider/1/experiments/E-0646-*')[0] + f'/pool/{p}.json') for p in POSE}
if __name__ == '__main__':
    os.makedirs(ME + '/poses', exist_ok=True)
    if ARG[0] == 'plan': C = plan(); json.dump(C, open(ME + '/poses-plan.json', 'w'), indent=0); print(len(C), 'people', sum(map(len, C.values())), 'pictures', collections.Counter(f for v in C.values() for f in v))
    if ARG[0] == 'write':
        C = J(ME + '/poses-plan.json'); I = sorted(C); random.Random(5).shuffle(I); m = max(1, round(len(I) / 36)); B = [(f'{b:03}', I[b::m], C, '') for b in range(m)]; B = B[:int(ARG[2])] if len(ARG) > 2 else B
        def safe(b):
            try: batch(b)
            except BaseException as e: print('FAILED', b[0], repr(e)[:200], flush=True)
        with cf.ThreadPoolExecutor(int(ARG[1]) if len(ARG) > 1 else 6) as ex: list(ex.map(safe, B))
        print('END')

    if ARG[0] in ('read', 'fix', 'show'):
        import work_read as WR
        C = J(ME + '/poses-plan.json'); D = {}; rd = ARG[1] if len(ARG) > 1 else '1'
        for f in sorted(glob.glob(ME + '/poses/*.json')):
            for x in J(f): D.setdefault(x['id'], {}).update({k: v for k, v in x.items() if k != 'id'})
        os.makedirs(ME + '/poses-read', exist_ok=True); prev = None if rd == '1' else {(x['id'], p) for f in glob.glob(f'{ME}/poses/z{int(rd) - 1}-*.json') for x in J(f) for p in x if p != 'id'}
        def safe2(g):
            def h(z):
                try: g(z)
                except BaseException as e: print('FAILED', g.__name__, z[:2], repr(e)[:200], flush=True)
            return h
        def alike2(z):
            p, k, L, new = z; f = f'{ME}/poses-read/{rd}-alike-{p}-{k}.json'
            if os.path.exists(f): return
            q = WR.objs('You look at the sprites of a big game cast side by side, as a player who sees hundreds of them and gets tired of what comes back.', f'Each line is one person in the picture "{p}".\n' + '\n'.join(f'{n + 1}{" (fixed)" if new is not None and (i, p) not in new else ""}. {D[i][p]}' for n, i in enumerate(L)) + f'\n\nFind the pictures a player would call the same: the same body shape doing the same thing with the same kind of object, whatever the words or the mood. Sharing only sleep, or a chair, or a mood is not the same. An idea may stand up to three times among these {len(L)}. Where it comes more often, or two lines are nearly the same scene, keep the best and name the others{"; never one marked (fixed)" if new is not None else ""}. One JSON object on ONE line for each idea: {{"idea": "3 to 8 words", "change": [line numbers]}}. If there is nothing, reply NONE.', f'alike {p} {k}')
            json.dump([dict(id=L[n - 1], pose=p, why='too many of: ' + x['idea']) for x in q for n in map(int, x['change']) if 0 < n <= len(L) and (new is None or (L[n - 1], p) in new)], open(f, 'w'), indent=0, ensure_ascii=False)
        def sense2(z):
            n, ids = z; f = f'{ME}/poses-read/{rd}-sense-{n:02}.json'
            if os.path.exists(f): return
            q = WR.objs('You check the single sprite pictures of a medieval-fantasy game before a painter draws them, each about 200 pixels high. You know nothing else.', '\n'.join(json.dumps({'id': i, 'who': R[KEY[i]]['twist'], 'gear': R[KEY[i]]['kit'], **({'restraints': R[KEY[i]].get('restraint', '')} if R[KEY[i]]['kind'] == 'thrall' else {}), **{p: v for p, v in D[i].items() if prev is None or (i, p) in prev}}, ensure_ascii=False) for i in ids) + '\n\nThe keys idle, sad, leisure, rest, talk, angry, surprised and celebrate are pictures. Name only real faults: it makes no sense, or nobody could tell what is going on; it does not fit this person or the key; the body or the hands cannot do it, or the restraints would not let them; a tiny sprite cannot show it; a second person in the picture; a young person or animal; something sexual, or cruel and not funny. Odd, funny and magical is welcome. One JSON object on ONE line for each fault: {"id": "...", "pose": "the key", "why": "under 20 words"}. If there is none, reply NONE.', f'sense {n}')
            json.dump([x for x in q if x.get('pose') in D.get(x.get('id'), {})], open(f, 'w'), indent=0, ensure_ascii=False)
        def notes2():
            N = collections.defaultdict(lambda: collections.defaultdict(list))
            for f in sorted(glob.glob(f'{ME}/poses-read/{rd}-*.json')):
                for x in J(f): N[x['id']][x['pose']].append(x['why'])
            return N
        if ARG[0] == 'read':
            Z = []
            for p in POSE:
                L = [i for i in sorted(D) if p in D[i]]; random.Random(rd + p).shuffle(L); m = max(1, round(len(L) / 480)); Z += [(p, k, L[k::m], prev) for k in range(m)]
            I = [i for i in sorted(D) if prev is None or any((i, p) in prev for p in D[i])]; random.Random(rd).shuffle(I); m = max(1, len(I) // 80)
            with cf.ThreadPoolExecutor(7) as ex: list(ex.map(safe2(alike2), Z)); list(ex.map(safe2(sense2), [(n, I[n::m]) for n in range(m)]))
            N = notes2(); print(len(I), 'read', sum(map(len, N.values())), 'pictures sent back', collections.Counter(p for v in N.values() for p in v))
        if ARG[0] == 'fix':
            N = notes2(); I = sorted(N); random.Random(9).shuffle(I); m = max(1, round(len(I) / 34)); common = sorted({w[13:] for v in N.values() for ws in v.values() for w in ws if w.startswith('too many')}); r9 = random.Random(3)
            for i in N: A[KEY[i]] = {**A[KEY[i]], **D.get(i, {})}
            C2 = {i: {p: [('sent back: ' + w)[:160] for w in ws] for p, ws in N[i].items()} for i in N}
            B = [(f'z{rd}-{b:02}', I[b::m], C2, '\n\nThese pictures were sent back by a reader; the reason stands in the brackets.\nIDEAS THE CAST HAS ENOUGH OF:\n' + '\n'.join('- ' + c for c in r9.sample(common, min(120, len(common))))) for b in range(m)]
            with cf.ThreadPoolExecutor(7) as ex: list(ex.map(safe2(batch), B))
            print('END', len(I))
