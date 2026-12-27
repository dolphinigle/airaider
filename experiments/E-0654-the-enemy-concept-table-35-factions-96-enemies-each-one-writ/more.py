"""Versions c and d of every normal enemy (D-1103 point 2900): 36 factions x 16 roles x 2 = 1,152 more, by the same steps, briefs, models and readers as the first 3,456. Those stay as they are; only c and d are written and changed. RUN=1 waits out usage limits.
  python3 -B more.py concept N ID...   the plan of the 32, a reader, the rows, a reader -> more/ID.json, then put into table/ID.json (128 rows)
  python3 -B more.py across N          one reader a role over all factions; then the last reading within each faction (again)
  python3 -B more.py splash N ID... | splashacross N | rules N
  python3 -B more.py sprite N ID... | spriteread N ID... | spriteacross N
  python3 -B more.py art N ID... | artread N ID...
  python3 -B more.py check [ID...]     counts, old normals beside new;   blind ID...   a reader who is not told which is which marks both"""
import collections, concurrent.futures as cf, json, os, random, re, sys, faction as F, remake as K, again as A, again3 as B, redo as D, thralls as TH, undead as U
HERE, P, J, n = F.HERE, F.P, F.J, F.n; ALL = sorted(F.D); C = collections.Counter; os.makedirs(HERE + '/more', exist_ok=True); _save = F.save
new = lambda k: bool(re.search(r'-normal-[cd]$', str(k)))
# ---- what each faction has to be: the words of the later rewritings (points 2293 to 2398), without "the rows you are given were wrong"
cut = lambda s, *w: [s := s.replace(a, b) for a, b in w][-1] if w else s
KIND = {**{i: K.KIND[i] for i in ('gargoyles', 'golems', 'spirits')}, **{i: B.KIND[i] for i in ('slimes', 'constructs', 'demons', 'devils')}, 'eldritch': cut(A.KIND['eldritch'], (' Keep a row that already does this nearly as it is.', '')),
 'plants': K.KIND['plants'] + ' More than half of the faction has NO HUMAN SHAPE: no torso, arms, face of a person or two-legged stance. Draw on what plants really do' + A.KIND['plants'].split('Draw on what plants really do', 1)[1],
 'ensorcelled-thralls': TH.K.KIND['ensorcelled-thralls'].replace('You write only thralls now: people', 'The thralls are people').replace(' Where a row is a master now, write a thrall with another way to fight in that role.', '') + ' You write only thralls.\nTHE SPELL MUST SHOW AT A GLANCE' + A.KIND['ensorcelled-thralls'].split('THE SPELL MUST SHOW AT A GLANCE', 1)[1].replace(', and as visible magic on the body; now only their eyes glow. Change only "look", "expression" and, where it needs it, "who"; copy every other field as it is.', ', and as visible magic on the body.').replace(' and as visible magic on the body; now only their eyes glow. Change only "look", "expression" and, where it needs it, "who"; copy every other field as it is.', ' and as visible magic on the body.'),
 'skeletons': cut(D.KIND['skeletons'], (', "member" stays', ''), (" Keep each one's fighting idea, weapon and colours, and keep neighbours", ' Keep neighbours')),
 'beasts': cut(D.KIND['beasts'], (' The rows you are given were people and beast-men; far too many. Every one of them becomes a wild beast:', ' Every one you write is a wild beast:')),
 'insects': cut(D.KIND['insects'], (', and nothing else. The rows you are given were people and spider women; far too many. Every one becomes a giant crawling or flying creature:', '. Every one you write is a giant crawling or flying creature:')),
 'slavers': '''Half the faction are takers, the slavers themselves, cruel and smug; half are WARRIOR THRALLS, and so it is among yours: about sixteen of each.
''' + cut(D.KIND['slavers'], (' Keep who each one is: face, people, body, role, weapon and fighting idea. Write "clothes" again so that heavy', ' Write "clothes" so that heavy')) + ' A captive is somebody of their own: what this person was before the chains (a hunter, a village healer, a smith, a scholar, a herder ...) or what the pits made of them. None commands, sells or guards anybody.',
 'ghosts': 'Each of the dead here is ' + U.WHAT['ghosts'] + '. "look" starts with the one or two signs of death that suit how this one died or was buried. Skin is never warm, rosy, tanned, healthy or shining, and a face is never just handsome or beautiful: say what death did to it.',
 'zombies': 'Each of the dead here is ' + U.WHAT['zombies'] + '.' + U.FACE['zombies'].split('\n')[0] + ' A strong dead colour, a lurching body. "expression" is what a corpse\'s face does (jaw hanging, teeth bared, head lolling). Skin is never warm or healthy, a face never handsome.',
 'fae': 'The pixies are knee-high, hot and clearly faery (one or two faery things that no other pixie has: skin of a flower, leaf or berry colour, eyes of one bright colour, small antennae, markings like those of the wings), a few ugly and funny.',
 'dragon-throne': 'A few of the dragonkin men are true crocodile men, always "bara": the look starts "true crocodile head"; no horns, no dragon\'s head. One or two among yours.'}
LIVING = {'skeletons', 'zombies', 'golems', 'constructs'}   # their two to four living masters stand already
FIRST = ('THE TWO VERSIONS, a and b.', 'WHAT STANDS.')
def makeup(R):
    N = [x for x in R if '-normal-' in x['id'] and not new(x['id'])]; f = lambda L, k: ', '.join(f'{v} {a}' for a, v in C(x[k] for x in L if x[k]).most_common())
    return f"All ninety-six: {f(R, 'member')}; {f(R, 'sex')}. The thirty-two normal ones: {f(N, 'member')}; {f(N, 'sex')}."
_brief = F.brief
def brief(i):
    s = _brief(i); z = [x['idea'] for x in F.Z if i in x['types']]; random.Random(i).shuffle(z); u = z[24:48] if len(z) > 34 else z[::-1][:24]
    a, b = s.index(FIRST[0]), s.index(FIRST[1])
    s = s[:a] + '''THE FACTION STANDS, AND GETS THIRTY-TWO MORE. Its ninety-six enemies are written, painted and liked: versions a and b of each fighting role at each rank. A player meets the normal ones most of all, so each role gets two more normal enemies, versions c and d, and these are all you write. They fill the same place as a and b and are somebody else altogether: whoever has met a and b must see at a glance that this is another one. Another member of the faction, another trade, age, people, build, creature, garment, weapon or way of fighting; never a or b again as the other sex, in another colour or with one thing changed, and none of the elites and bosses with less.
Who c and d are follows from the faction: men, women, creatures, whatever would really stand there. No pair is asked for and there is nothing to count; the faction only stays what it is, and a kind marked "few" stays few. They are normal enemies, each one of many: no ruler, no champion, nobody famous.
THE RANK AND FILE COME FIRST. The obvious ones of a role are gone to a and b, and the temptation is to reach for somebody clever: a court lady with a parlour game, a craftsman with his tool, an entertainer. Do not. Ask who this faction would really SEND TO FIGHT in this role, and who else of that sort there is: another kind of knight, guard, raider, soldier, hunter, war mage or brute, with another real weapon of war, another armour, another body, another way of standing in the line. A plain foe one believes in at once beats a surprising one. Everyday trades and court amusements only where that very faction fights with them, and then no more than four of the thirty-two; what they hold must really hurt, and must work the way it says. Magic comes from somebody one would take for a mage, priest or witch, through a thing that suits that magic. Those of one kind differ in their bodies too: a horn, a leg, a head, a mark or a garment that one of yours has is on no more than two or three of the thirty-two.

''' + s[b:]
    m = re.search(r'\n\nSeen in other games.*?(?=\n\nTHE OTHER FACTIONS)', s, re.S); s = s[:m.start()] + '\n\nSeen in other games, to wake up your own ideas, never to be taken; many will not suit this faction:\n' + '\n'.join('- ' + x for x in u) + s[m.end():]
    s = s.replace('no more than four of the ninety-six smile, grin or smirk', 'no more than one of your thirty-two smiles, grins or smirks').replace('The ninety-six are ninety-six different enemies.', 'Every enemy of the faction is a different one.')
    if i in KIND: s += '\nWHAT THIS FACTION HAS TO BE, before everything above:\n' + KIND[i] + '\n'
    if i in LIVING: s += '\nThe living masters of this faction stand already: none of yours is one.\n'
    return s
F.brief = brief; _flaws = F.flaws; F.flaws = lambda x, i, full: _flaws(x, i, full) if new(x['id']) else []   # what is accepted is never written again
short = lambda x: {'id': x['id'], 'member': x['member'], 'sex': x['sex'], 'people': x['people'], 'body': x['body'], 'enemy': x['who'], 'wears': x['clothes'] or '-', 'colours': x['colours']}
def merge(R, N):
    """c and d behind a and b, in the order of the table"""
    M = {x['id']: x for x in N}; o = []
    for x in R:
        if new(x['id']): continue
        o.append(x)
        if x['id'].endswith('-normal-b'): o += [M[k] for k in (x['id'][:-1] + 'c', x['id'][:-1] + 'd') if k in M]
    return o
def more(H, N): return merge(H, [x for x in H if new(x['id'])] + N)
def old(i): return [x for x in J(f'{HERE}/table/{i}.json') if not new(x['id'])]
def want(R): return [x['id'][:-1] + v for x in R if x['id'].endswith('-normal-a') for v in 'cd']
def named(q): return [z for z in q if new(z.get('id'))]
def reading(i, text, name): return named(F.reading(i, 'Only the versions c and d are new; a, b, the elites and bosses are painted and stay. Name only versions c and d; a likeness to any of the others is a fault of the new one.\nLook hardest at fault 1. Of each new one ask: would this faction send this one to fight, in this role, dressed so? Would the thing in the hand really hurt somebody, and work as it says? A civilian with the tool of a trade, a court amusement or a joke, where a real fighter of the faction could stand, is a fault.\n' + text, name))
PAINTED = set(J(HERE + '/notes/painted-new.json')) if os.path.exists(HERE + '/notes/painted-new.json') else set()   # c and d already drawn: their rows and poses stay (keep_new.py)
STOPW = set('nothing rotting rotten bone bones skull spell spellbound glowing wings wing horns horn tail stone shaped with that from into over their they them whose while which each every long short great heavy light small large huge open bare black white gold iron foes foe enemies enemy fight fights hell pit comrades across behind before under through around bound contract'.split())
def overuse(i, R, N, keys):
    """a thing far commoner among the thirty-two than among the ninety-six (eight goat-legged pit devils): all beyond the third are named; D-1103 point 2900"""
    kin = set(re.findall('[a-z]+', ' '.join(str(x[k]) for x in R + N for k in ('member', 'people', 'sex')).lower() + ' ' + F.D[i]['name'].lower() + ' ' + ' '.join(F.ROLES).lower())); kin |= {w.rstrip('s') for w in kin}
    W = lambda x: {re.sub(r'(ing|ed|s)$', '', w) for k in keys for w in re.findall(r'[a-z]+', str(x.get(k, '')).lower()) if len(w) > 3 and w not in STOPW and w not in kin and w.rstrip('s') not in kin}
    o, m = C(w for x in R for w in W(x)), C(w for x in N for w in W(x)); q = []
    for w, c in m.items():
        if c >= 5 and c / len(N) > 2.5 * (o[w] + 1) / len(R): h = [x['id'] for x in N if w in W(x)]; print(i, 'overused:', w, c, 'of', len(N), 'before', o[w], 'of', len(R), flush=True); q += [{'id': k, 'wrong': f'"{w}" is on {c} of the thirty-two; this one is told apart by something else', 'instead': 'another body, garment or thing, whatever suits who it is'} for k in h[3:]]
    return q
def concept(i):
    f = f'more/{i}.json'; S = J(f'{HERE}/{f}') if os.path.exists(f'{HERE}/{f}') else {}; R = old(i); W = want(R); assert len(R) == 96 and len(W) == 32
    if S.get('done'): return
    know = 'THE NINETY-SIX, who stand and stay:\n' + '\n'.join(map(F.full, R)) + '\n\nWhat the faction is made of so far. ' + makeup(R)
    if 'plan' not in S:
        ask = know + f'''

Plan the thirty-two now; the full rows are written later from your lines. On scratch, note all thirty-two in a few words, read them against each other and against the ninety-six, and ask of each whether it makes sense; change what does not and what comes twice.
Reply with one JSON object per enemy, each on ONE line, in this order: {', '.join(W)}. {{"id", "member", "sex": "man", "woman" or "monster", "people": "" for a monster, else "Western human", "Eastern human", "Northern human", "Southern human", "elf", "orc", "wolfkin", "catfolk", "dragonkin" or the kind of being, "body": as the fields say, "enemy": who they are and how they fight, 10 to 16 words, "wears": 3 to 8 words, "colours": [three colour names]}}. Thirty-two lines in all.'''
        def go():
            r = P.lastjson(P.ask(brief(i) + '\n' + F.read('fields.md'), ask, effort='medium', writes=False)[0], 32); assert [x['id'] for x in r] == W, 'ids'
            for x in r:
                if isinstance(x.get('colours'), str): x['colours'] = [c.strip() for c in x['colours'].split(',')]
            bad = [(x['id'], b) for x in r if (b := [k for k in F.KD if k not in x] or F.flaws(x, i, False))]; assert len(bad) < 9, bad[:6]
            if bad: print(i, 'plan to mend', bad, flush=True)
            return [{'id': x['id'], **{k: x.get(k, '') for k in F.KD}} for x in r]
        S['plan'] = P.tries(go, i + ' plan'); _save(S, f)
    if 'read' not in S:
        Q = merge([short(x) for x in R], S['plan']); q = reading(i, '\n'.join(map(F.line, Q)), i + ' more-draft-read'); S['read'] = len(q); q += overuse(i, [short(x) for x in R], S['plan'], ('enemy', 'wears')); S['plan'] = [x for x in F.mend(i, Q, q, F.KD, False, i + ' plan-mend') if new(x['id'])]; _save(S, f)
    if 'rows' not in S:
        msg = know + '\n\nYOUR PLAN of the thirty-two, already read and mended:\n' + '\n'.join(map(F.line, S['plan'])) + f'''\n\nNow write out the thirty-two in full, true to the plan: the same person, creature, weapon and colours. Faces, hair, marks and garments are yours; see that neighbours do not share them, nor share them with a and b. Reply with one JSON object per enemy, in this order, each on ONE line: {{"id", ''' + ', '.join(f'"{k}"' for k in F.KF) + '}.'
        S['rows'] = F.rows(brief(i) + '\n' + F.read('fields.md'), msg, W, F.KF, i, i + ' rows', True); _save(S, f)
    S['rows'] = within(i, merge(R, S['rows']), i + ' more-rows-read'); S['done'] = 1; _save(S, f); _save(merge(R, S['rows']), f'table/{i}.json'); print('DONE', i, 'named in the plan', S['read'], flush=True)
def within(i, T, name):
    q = reading(i, '\n'.join(map(F.full, T)), name); s = [x['id'] for x in T if new(x['id']) and re.search(r'smil|smirk|grin', x['expression'], re.I)]
    q += [{'id': k, 'wrong': 'too many in this faction smile or smirk; change the expression only, keep every other field word for word', 'instead': 'another dangerous expression that suits them'} for k in s[1:]]
    q += overuse(i, [x for x in T if not new(x['id'])], [x for x in T if new(x['id'])], ('who', 'look', 'clothes', 'weapon'))
    return [x for x in F.mend(i, T, q, F.KF, True, name.replace('read', 'mend')) if new(x['id'])]
def again(i): T = J(f'{HERE}/table/{i}.json'); _save(merge(T, within(i, T, i + ' more-again-read')), f'table/{i}.json')
# ---- of a pair with one new enemy in it the new one changes; pairs of old ones were judged before
def turn(r):
    o = []
    for z in r:
        if not new(z.get('id')) and new(z.get('like')): z = {**z, 'id': z['like'], 'like': z['id'], **({'instead': ''} if 'instead' in z else {})}
        if new(z.get('id')): o.append(z)
    return o
def across(N):
    T = {i: J(f'{HERE}/table/{i}.json') for i in ALL}; by = {a: [(i, x) for i, R in T.items() for x in R if x['id'].rsplit('-', 2)[0] == F.slug(a)] for a in F.ROLES}; G = {f'{i}/{x["id"]}': x['who'] for i in ALL for x in T[i]}
    def rd(a):
        s = f"""You read the enemies of airaider, a medieval-fantasy mercenary game, before they are painted. These all fight as {a} ({dict(w for v in F.ARCH.values() for w in v)[a].removeprefix('New. ')}), and come from {len({i for i, _ in by[a]})} factions. Each was written among its own faction; you are the first to see them side by side.
Only the normal ones of version c and d (marked NEW) are new; all others are painted and stay. Go through the NEW ones one by one and name each that a player would take for one already met in ANOTHER faction, new or old: the same kind of person or creature, doing the same with the same thing, in much the same look. The same weapon, the same trade or the same animal alone is no fault, and a kind that both factions would naturally have may stay if the two look different. Most are fine. Of two new ones name only the one whose faction needs it less.
If there are none, reply NONE. Else one JSON object per enemy to change, each on ONE line: {{"id": faction/role-rank-version as given, "like": the other one's id, "wrong": what is the same, under 15 words, "instead": who else would stand there naturally in that faction, under 20 words}}."""
        def go():
            t = P.ask(s, '\n'.join(f"{'NEW ' if new(x['id']) else ''}{i}/{x['id']} | {x['people'] or 'monster'} {x['sex']} | {x['who']} | {x['clothes'][:90]} | {', '.join(x['colours'])}" for i, x in by[a]), effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', t)]; assert r or 'NONE' in t, t[:200]; return turn([{**z, 'id': z['id'].removeprefix('NEW '), 'like': z.get('like', '').removeprefix('NEW ')} for z in r])
        return P.tries(go, 'across ' + a)
    with cf.ThreadPoolExecutor(N) as e: Q = [z for r in e.map(rd, F.ROLES) for z in r]
    _save(Q, 'notes/more-across.json'); H = collections.defaultdict(list); print(len(Q), 'of', sum(new(x['id']) for i in ALL for x in T[i]), C(z['id'].split('/')[0] for z in Q), flush=True)
    for z in Q: i, k = z['id'].split('/'); H[i].append({'id': k, 'wrong': f"too like an enemy of another faction ({z['like']}: {G.get(z['like'], '')}): {z['wrong']}", 'instead': z.get('instead', '')})
    def md(i): _save(F.mend(i, T[i], H[i], F.KF, True, i + ' more-across-mend'), f'table/{i}.json') if H[i] else 0; again(i)
    run(md, N, ALL)
# ---- tables 2 to 4: their own scripts, with every row that stands locked as if it were painted
def lib(k):
    M = __import__(k); f = {'splashes': 'splash', 'sprites': 'sprite', 'arts': 'art'}[k]; M.DR.clear(); keys = {'splash': F.E.SP, 'sprite': F.E.I, 'art': F.E.A}[f]
    for i in ALL: M.DR[i] = {x['id']: {q: x[q] for q in keys} for x in J(f'{HERE}/{f}/{i}.json') if not new(x['id']) or (f == 'splash' and f"{i}-{x['id']}" in PAINTED)}
    return M
def has(f, i): return any(new(x['id']) for x in J(f'{HERE}/{f}/{i}.json'))
def splash(i):
    if left('splash', i, L.table(i)):
        R = L.table(i); O = {x['id']: x for x in R}; H = J(f'{HERE}/splash/{i}.json'); T = left('splash', i, R)
        msg = '\n'.join(map(L.row, T)) + '\n\nThese are the rest of the faction. The others are already painted, so make yours other pictures:\n' + '\n'.join(f"- {O[s['id']]['who']} {s['pose']} {s['place']}" for s in H) + '\n\nReply with the plan, then ' + L.SAY
        _save(more(H, L.ask(i, msg, [x['id'] for x in T], i + ' splash')), f'splash/{i}.json')
    L.read(i)
def splashacross(N): L.across(N)
def rules(N): L.rules(N)
def sprite(i):
    R = left('sprite', i, S.rows(i))
    if not R: return
    H = J(f'{HERE}/sprite/{i}.json'); N = []
    for c in range(0, len(R), 16):
        b = R[c:c + 16]; msg = '\n'.join(map(S.line, b)) + '\n\nWhat others of this faction already do, so make yours other pictures:' + S.taken(H + N) + '\n\nReply with ' + S.SAY; N += S.ask(S.system(i, b, i + 'more' + str(c)), msg, [x['id'] for x in b], f'{i} sprite {c}')
    _save(more(H, N), f'sprite/{i}.json')
def spriteread(i): S.read(i)
def spriteacross(N): S.across(N)
def art(i):
    R = left('art', i, Y.rows(i))
    if not R: return
    N = [z for c in range(0, len(R), 8) for b in [R[c:c + 8]] for z in Y.ask(i, b, '\n'.join(json.dumps(x, ensure_ascii=False) for x in b) + '\n\nReply with ' + Y.SAY, f'{i} art {c}')]; _save(more(J(f'{HERE}/art/{i}.json'), N), f'art/{i}.json')
def artread(i): Y.read1(i)
# ---- checks
def check(I):
    T = {i: J(f'{HERE}/table/{i}.json') for i in I}; N = [x for R in T.values() for x in R if new(x['id'])]; O = [x for R in T.values() for x in R if '-normal-' in x['id'] and not new(x['id'])]
    for i, R in T.items(): w = [x for x in R if new(x['id'])]; v = [x for x in R if '-normal-' in x['id'] and not new(x['id'])]; print(f"{i:20} {len(R)} new {dict(C(x['sex'] for x in w))} was {dict(C(x['sex'] for x in v))} | {dict(C(x['member'] for x in w))} | flaws {[(x['id'], b) for x in w if (b := F.flaws(x, i, True))]}")
    for a, X in (('old', O), ('new', N)):
        print(a, len(X), {k: round(sum(n(x[k]) for x in X) / len(X), 1) for k in ('who', 'look', 'clothes', 'weapon')}, dict(C(x['sex'] for x in X)), dict(C(x['body'] for x in X if x['body']).most_common())); W = C(w for x in X for w in re.findall(r'[a-z]+', x['weapon'].lower()) if len(w) > 3); print('   weapons', [(w, f'{100 * c / len(X):.0f}%') for w, c in W.most_common(16)]); print('   openings', C(' '.join(x['who'].split()[:2]) for x in X).most_common(5), '| words known in all', len(set(re.findall('[a-z]+', ' '.join(x['who'] + x['look'] + x['clothes'] for x in X).lower()))))
def blind(I):
    """is the writing as good as before: old and new normals mixed, the marker knows nothing"""
    def one(i):
        R = J(f'{HERE}/table/{i}.json'); r = random.Random('blind' + i + os.environ.get('SEED', '')); a = r.sample([x for x in R if new(x['id'])], 12) + r.sample([x for x in R if '-normal-' in x['id'] and not new(x['id'])], 12); r.shuffle(a); t = F.MIXN[F.D[i]['name']]
        s = f'You judge enemies written for a medieval-fantasy mercenary game, all common foes of one faction. The world runs from the middle ages to muskets and cannon, with magic, and people wear little where it suits them; neither is a fault. The faction: {F.D[i]["name"]}. Feel: {t["feel"]} Wear: {t["wear"]} Mark each from 1 to 10 on three things: "sense" (such a one would really be there and really fight so), "look" (a player would want to look again: hot, cool, scary, eerie or cute), "clear" (a painter could draw it at once from these words). Use the whole scale. Reply with one JSON object per enemy, in order, each on ONE line: {{"n", "sense", "look", "clear", "why": "what makes no sense, under 10 words, or empty"}}.'
        def go(): return P.lastjson(P.ask(s, '\n'.join(f"{k + 1}. " + F.full(x).split(' | ', 1)[1] for k, x in enumerate(a)), effort='low', writes=False)[0], 24)
        return [(new(x['id']), {**z, 'id': i + '/' + x['id'], 'who': x['who']}) for x, z in zip(a, P.tries(go, 'blind ' + i))]
    with cf.ThreadPoolExecutor(4) as e: M = [z for r in e.map(one, I) for z in r]
    for w in (False, True): X = [z for k, z in M if k == w]; print('new' if w else 'old', len(X), {k: round(sum(z[k] for z in X) / len(X), 2) for k in ('sense', 'look', 'clear')}, {i: round(sum(z['sense'] for z in Y_) / len(Y_), 1) for i in I if (Y_ := [z for z in X if z['id'].startswith(i + '/')])}); [print('   ', z['sense'], z['id'], '|', z['who'], '|', z['why']) for z in sorted(X, key=lambda z: z['sense']) if z['sense'] < 6]
JUDGE = lambda i: (lambda t: f'You judge enemies written for a medieval-fantasy mercenary game, all common foes of one faction. The world runs from the middle ages to muskets and cannon, with magic, and people wear little where it suits them; neither is a fault. The faction: {F.D[i]["name"]}. Feel: {t["feel"]} Wear: {t["wear"]} Mark each from 1 to 10 on one thing, whether it makes sense: such a one would really be there, would really be sent into this fight or attack like this, is dangerous and never silly, and what it does would work. Magic beasts and weapons are fine when the magic suits the one who has it. Use the whole scale. Reply with one JSON object per enemy, in order, each on ONE line: {{"n", "sense", "why": "what makes no sense, under 12 words, or empty"}}.')(F.MIXN[F.D[i]['name']])
def sense(i):
    """all thirty-two marked twice among sixteen old normals, by a reader who is not told which are new: whoever stays under 6 on average is written again, once (the ostrich that kicks stones backwards, D-1103 point 2910)"""
    R = J(f'{HERE}/table/{i}.json'); V = collections.defaultdict(list); W = collections.defaultdict(list)
    for d in 'ab':
        r = random.Random('sense' + i + d); a = [x for x in R if new(x['id'])] + r.sample([x for x in R if '-normal-' in x['id'] and not new(x['id'])], 16); r.shuffle(a)
        def go(): return P.lastjson(P.ask(JUDGE(i), '\n'.join(f"{k + 1}. " + F.full(x).split(' | ', 1)[1] for k, x in enumerate(a)), effort='low', writes=False)[0], 48)
        for x, z in zip(a, P.tries(go, f'{i} sense {d}')): V[x['id']].append(z['sense']); W[x['id']].append(z.get('why', ''))
    M = {k: sum(v) / len(v) for k, v in V.items()}; bad = [k for k in M if new(k) and M[k] < 6 and f'{i}-{k}' not in PAINTED]; av = lambda b: round(sum(v for k, v in M.items() if new(k) == b) / sum(new(k) == b for k in M), 2)
    print(i, 'sense old', av(False), 'new', av(True), 'again', [(k, M[k], W[k]) for k in bad], flush=True)
    if bad and not os.environ.get('MARK'): T = F.mend(i, R, [{'id': k, 'wrong': 'does not make sense: ' + '; '.join(w for w in W[k] if w), 'instead': 'a plainer foe one believes in at once, another one if this cannot be saved'} for k in bad], F.KF, True, i + ' sense-mend'); _save(T, f'table/{i}.json')
def stale(i):
    """a new row that changed after its splash, sprite and art texts were written loses them (they are written again by the steps)"""
    if i == 'gargoyles':   # carved of stone, whoever they show: never a "Western human"
        R = J(f'{HERE}/table/{i}.json')
        for x in R:
            if new(x['id']) and x['people'] and x['people'] != 'gargoyle': x['people'] = 'living statue'
        _save(R, f'table/{i}.json')
    T = {x['id']: x for x in J(f'{HERE}/table/{i}.json')}; O = {x['id']: x for x in J(f'{HERE}/more/{i}.json')['rows']}; c = {k for k in O if any(O[k][q] != T[k][q] for q in F.KF)}
    for t in ('splash', 'sprite', 'art'):
        H = J(f'{HERE}/{t}/{i}.json'); d = [x for x in H if x['id'] in c and not (t == 'splash' and f"{i}-{x['id']}" in PAINTED)]
        if d: print(i, t, 'to write again', [x['id'] for x in d], flush=True); _save([x for x in H if x not in d], f'{t}/{i}.json')
    S = J(f'{HERE}/more/{i}.json'); S['rows'] = [T[x['id']] for x in S['rows']]; _save(S, f'more/{i}.json')
def left(f, i, R): h = {x['id'] for x in J(f'{HERE}/{f}/{i}.json')}; return [x for x in R if new(x['id']) and x['id'] not in h]
def run(f, N, I):
    def one(i):
        try: f(i)
        except (SystemExit, Exception) as e: print('FAILED', i, type(e).__name__, str(e)[:300], flush=True)
    with cf.ThreadPoolExecutor(N) as e: list(e.map(one, I))
if __name__ == '__main__':
    a = sys.argv[1]; N = int(next((x for x in sys.argv[2:] if x.isdigit()), 4)); I = [x for x in sys.argv[2:] if x in F.D] or ALL
    if a.startswith(('splash', 'rules')): L = lib('splashes'); _r = L.readit; L.readit = lambda W, t, name: turn(_r(W + ' (only versions c and d are new and can still change: name those)', t, 'more ' + name))
    if a.startswith('sprite'): S = lib('sprites'); _q = S.reader; S.reader = lambda q, t, name, own: turn(_q(q + ' Only versions c and d are new and can still change: name those.', t, name, own))
    if a.startswith('art'): Y = lib('arts')
    if a in ('check', 'blind'): globals()[a](I)
    elif a in ('across', 'splashacross', 'spriteacross', 'rules'): globals()[a](N)
    else: run(globals()[a], N, I)
    print('END', a, flush=True)
