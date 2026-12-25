"""E-0620: splash and faces for any finished table, mercs or thralls, in the agreed way (unit-art.md section 6). The briefs are E-0613/E-0614's (mercs) and E-0619's thrall-life one (D-1103 point 2010); only the words for the race and for women are changed here. The writer (Opus low) chooses every pose and kind freely; code sorts batches and counts.
  python3 write.py TABLE merc|thrall  brief | batch N.. | count | alike | redo NOTES.json | faces alike-N.json | prompts ID..      -> TABLE-merc/ or TABLE-thrall/"""
import collections, concurrent.futures as cf, glob, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); T, KIND = sys.argv[1:3]; RACE, GEN = T.rsplit('-', 1); WOMAN = GEN == 'woman'; FUR = GEN == 'man' and RACE in ('wolfkin', 'catkin', 'dragonkin'); O = f'{HERE}/{T}-{KIND}'; os.makedirs(O + '/batches', exist_ok=True)
WHO = f"{RACE} {'women' if WOMAN else 'men'}"; HE, HIM, HIS = ('she', 'her', 'her') if WOMAN else ('he', 'him', 'his')
def load(name, f):
    A = sys.argv; sys.argv = ['x']; s = importlib.util.spec_from_file_location(name, glob.glob(f'{HERE}/../{f}')[0]); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = A; return m
W19 = load('w19', 'E-0619-*/write.py'); S = W19.H.S; M = S.table(T); P = M.P; D = W19.D; SHAPES = W19.SHAPES; END = W19.END
ALL = sorted((x for x in M.rows() if x['kind'] == KIND), key=lambda x: ('(work skill)' in x['job'], x['group'], x['id'])); R = {x['id']: x for x in ALL}
NB = round(len(ALL) / 22) if KIND == 'merc' else round(len(ALL) / 21); BATCH = {n + 1: ALL[n::NB] for n in range(NB)}
F = [f for f in W19.F if f != 'res' or KIND == 'thrall']
FACE = 'snout, fangs, nostrils, tongue, horns, the tilt of the head' if FUR and RACE == 'dragonkin' else 'ears, muzzle, tongue, fangs, the tilt of the head' if FUR else 'eyes, brows, mouth, a blush, ' + {'elf': 'now and then the ears, ', 'catkin': 'the cat ears, ', 'wolfkin': 'the wolf ears, ', 'orc': 'the tusks, ', 'dragonkin': 'the horns, '}.get(RACE, '') + 'the tilt of the head'
EARS = '''under 10 words. Where the hairstyle leaves the ears free (tied back, short, tucked behind them): "pointed ears", with an earring or a droop if the table gives one. Where the hair would fall over them (long and loose, thick curls, a heavy bob): the tips still show, "pointed ear tips peeking out of the hair". Never hidden altogether, and never a word for their length (long, slender, very).'''
if RACE == 'elf': F.insert(F.index('faces'), 'ears')
def sub(b, *pairs):
    for a, c in pairs: assert a in b, a; b = b.replace(a, c)
    return b
def system(n):
    if KIND == 'thrall':
        b = sub(W19.system(n), (f'{len(W19.ALL)} wolfkin men thralls', f'{len(ALL)} {WHO} thralls'), ('ears, muzzle, tongue, fangs, the tilt of the head', FACE))
        if WOMAN: b = sub(b, ('They are as striking and as hot as any mercenary: bare muscle at heavy work, sweat, dirt, torn cloth, a chain taut across a chest.', 'They are as striking and as attractive as any mercenary: strong arms at heavy work, sweat, dirt, torn cloth, wild hair.'))
    else:
        b = S.system(P.WORLD, n) + f'''
- "shape": the body's one main shape, from: {', '.join(SHAPES)}. No shape for more than about one in eight of these {n}; an overhead swing or raise for one or two at most.
These {n} are part of one table of {len(ALL)} {WHO}, so players see them next to each other. The big movements are shared evenly between fighters and workers. A fighter need not be mid-fight, and a worker's attitude or quiet moment may be away from the bench.
- In "out", clothes that cover the body say so as the table does: closed to the neck, falling to the ankles, long sleeves.'''
        b = sub(b, ("in this person's own way (", f"in this person's own way: start from the twist and the humour and use the whole face ({FACE}), so no two people share a set ("))
    if not FUR: b = re.sub(r'- "look":.*?\n', f'''- "look": skin, hair (its colour, length and cut{", since hair is the first thing that tells two women apart" if WOMAN else ""}), eyes, and a bold mark if there is one, under 25 words, no build.\n''', b)
    if RACE == 'elf': b += '\n- "ears": ' + EARS + ' Say nothing of the ears in "look".'
    if WOMAN: b += '\nEvery one is a grown woman with an adult face and an adult life behind her, whatever her manner. In a leap, a kick or a fall her skirt or coat still covers her.' + (' A flushed, lusty one stays flushed in all four faces.' if KIND == 'merc' else ' Those who serve guests do just that: they pour, carry, sing or clear away, dressed and busy, and their charm is wit.')
    return b
def lines(k=KIND): return {x['id']: x for f in sorted(glob.glob(f'{HERE}/{T}-{k}/batches/*.json')) for x in json.load(open(f))}
def row(r):
    if KIND == 'thrall': return W19.row(r)
    return json.dumps({k: r[k] for k in ('id', 'name', 'archetypeFamily', 'twist', 'personality', 'expression', 'job', 'work', 'face', 'body', 'clothingFamily', 'clothes', 'kit', 'mark') if r.get(k)}, ensure_ascii=False)
def run(rows, extra, what):
    def go():
        r = P.lastjson(P.ask(system(len(rows)), '\n'.join(map(row, rows)) + extra + '\n\nReply with one JSON object per character, in this order, each on ONE line: {' + ', '.join(f'"{k}"' for k in F) + '}.', effort='low', writes=False)[0], len(rows)); assert [x['id'] for x in r] == [x['id'] for x in rows], 'ids'
        for x in r:
            if isinstance(x['faces'], dict): x['faces'] = list(x['faces'].values())
            assert set(F) <= set(x) and len(x['faces']) == 4 and x['kind'] in ('movement', 'attitude', 'quiet') and x['shape'] in SHAPES and x['eyes'] in ('viewer', 'away') and (KIND == 'merc' or bool(x['res']) == (R[x['id']]['restraint'] != 'none')), (x['id'], x.get('shape'), x.get('kind'), x.get('res'))
            x['pose'] = x['pose'][0].upper() + x['pose'][1:]
        return r
    return P.tries(go, what)
def told(L):
    t = '\n\nAlready written for this table. Make other pictures, in other places:\n' + '\n'.join(f"- {x['plan']} ({x['shape']}). {x['place']}" for x in L.values()) if L else ''; W = lines('merc') if KIND == 'thrall' else {}
    return t + ('\n\nThe mercenaries of the same race have these pictures; stay away from them too:\n' + '\n'.join(f"- {x['plan']}" for x in W.values()) if W else '')
def batch(ns):
    L = lines()
    def one(n): json.dump(run(BATCH[n], told(L), f'{KIND} batch {n}'), open(f'{O}/batches/{n}.json', 'w'), indent=1, ensure_ascii=False)
    with cf.ThreadPoolExecutor(3) as e: list(e.map(one, ns))
LOOK = r'\b(?:boy|girl\w*|lass|school\w*|student|doll\w*|tiny|petite|child\w*|young\w*|slave|latex|leather|ball gag|denim|tiled?|cheer\w*|flirt\w*|teas\w*|seduc\w*|invit\w*|smug|sly|moan\w*|beg\w*|bruis\w*|blood\w*|breasts?|bust|bosom|cleavage|crotch|panties|underwear|naked|nude|foot|feet|fingers?|eyebrows?|brows?)\b'
def count():
    L = lines(); C = collections.Counter; n = len(L); print(n, 'of', len(ALL), 'written')
    if KIND == 'merc': print('fighters', C(x['kind'] for i, x in L.items() if '(work skill)' not in R[i]['job']), '| workers', C(x['kind'] for i, x in L.items() if '(work skill)' in R[i]['job']))
    print('kind', C(x['kind'] for x in L.values()), '| low', sum(x['low'] for x in L.values()), '| at the viewer', sum(x['eyes'] == 'viewer' for x in L.values())); print('shapes', C(x['shape'] for x in L.values()).most_common())
    W = [len(x['pose'].split()) for x in L.values()]; print('pose words', min(W), round(sum(W) / n, 1), max(W), '| over 26:', [i for i, x in L.items() if len(x['pose'].split()) > 26])
    norm = lambda s: re.sub(r'[^a-z ]', '', s.lower())
    for k in ('plan', 'place', 'pose'): print('same', k, [v for v in C(norm(x[k]) for x in L.values()).items() if v[1] > 1])
    stop = set('a an the in on at of by with to and his her he she before under from after dawn dusk noon night morning afternoon evening midday sunset sunrise late early rain snow fog sun wind clear light heavy cold warm bright'.split())
    print('place words', C(w for x in L.values() for w in set(norm(x['place']).split()) - stop).most_common(22)); print('faces repeated', C(f.lower() for x in L.values() for f in x['faces']).most_common(6))
    print('viewer not said in the pose', [i for i, x in L.items() if x['eyes'] == 'viewer' and not re.search(r'viewer|at us', x['pose'])])
    print('words to look at', [(i, m, s) for i, x in L.items() for s in [x['pose'], x['place'], x['out'], x.get('res', ''), x['look']] for m in re.findall(LOOK, s, re.I) if not (m.lower() == 'leather' and KIND == 'merc')])
def ask(sysm, msg, what):
    L = lines()
    def go():
        t = P.ask(sysm, msg, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert (r or 'NONE' in t) and all(x['id'] in L for x in r), t[:200]; return r
    return P.tries(go, what)
def alike():
    """The text reads, at once: poses against each other; thralls against the mercs of the same table; faces; can it be drawn."""
    L = lines(); W = lines('merc') if KIND == 'thrall' else {}; pl = '\n'.join(f"{i} | {x['kind']}, {x['shape']} | {x['pose']} | {x['place']} | kit: {x['kit']}" for i, x in L.items()); who = WHO + (' thralls' if KIND == 'thrall' else '')
    same = 'the same movement or held pose with the same kind of thing in hand and the same feel, so that a player would say "I have seen this one". The same trade or weapon alone is not alike; the same trade caught in the same instant is.'
    Q = {'poses': (f'These are the pose lines of {len(L)} splash pictures of {who} in one game table; players see them side by side. Find the pictures that would look alike: {same} Different words for the same picture count. Read every line against every other. For each group keep the one that suits its owner best and name the others to be rewritten.' + END, pl),
         'mercs': (f'Two lists of splash pictures of {WHO} in one game: THRALLS, then MERCENARIES. Name each thrall whose picture a player would take for one of the mercenaries\' pictures: {same} Give the mercenary\'s id in "like".' + END, 'THRALLS\n' + pl + '\n\nMERCENARIES\n' + '\n'.join(f"merc:{i} | {x['pose']} | {x['place']}" for i, x in W.items())),
         'faces': (f'Each line is one of the {who} in a game table: the personality, then the four faces (neutral, happy, angry, shocked). Name those whose whole set of four reads the same as another one\'s set. One shared face is fine. Keep the better one of each pair and name the other.' + END, '\n'.join(f"{i} | {R[i].get('disposition') or R[i]['archetypeFamily']}; {R[i]['personality']} | {'; '.join(x['faces'])}" for i, x in L.items())),
         'sense': (f'Each line is one splash picture of a {"captive worker or arena fighter" if KIND == "thrall" else "mercenary, a fighter or a worker,"} in a fantasy game: {"restraints, " if KIND == "thrall" else ""}clothes, what {HE} holds, the pose and the place. Name only the pictures that cannot be drawn or make no sense: {"hands locked or chained in a way the pose does not allow, " if KIND == "thrall" else ""}two hands doing three things, a tool or place that has nothing to do with what {HE} is doing, a pose that contradicts the clothes, a skirt or robe that could not cover {HIM} in that pose. Leave "like" empty.' + END, '\n'.join(f"{i} | " + (f"{x['res'] or 'no restraint'} | " if KIND == 'thrall' else '') + f"{x['out']} | holds: {x['kit']} | {x['pose']} | {x['place']}" for i, x in L.items()))}
    if not W: del Q['mercs']
    with cf.ThreadPoolExecutor(3) as e: A = dict(zip(Q, e.map(lambda k: ask(*Q[k], k), Q)))
    n = 1 + len(glob.glob(O + '/alike-*.json')); json.dump(A, open(f'{O}/alike-{n}.json', 'w'), indent=1, ensure_ascii=False)
    for k, r in A.items():
        print('\n' + k.upper(), len(r))
        for a in r: print('  ', a['id'], '~', a['like'], '|', a['why'], '|', '; '.join(L[a['id']]['faces']) if k == 'faces' else L[a['id']]['pose'] + ' || ' + ' / '.join(L[j]['plan'] for j in a['like'] if j in L))
def redo(f):
    """f: {id: what was wrong}; any kind that suits. In calls of at most 22."""
    N = json.load(open(f'{O}/{f}')); L = lines(); keep = {i: x for i, x in L.items() if i not in N}; ids = list(N); new = {}
    for k in range(0, len(ids), 22):
        c = ids[k:k + 22]; extra = f'\n\nEach of these was written once and needs another picture, of any kind that suits {HIM}:\n' + '\n'.join(f'- {i}: it was "{L[i]["pose"]}" {N[i]}' for i in c) + told(keep | new); new |= {x['id']: x for x in run([R[i] for i in c], extra, 'redo')}
    for g in glob.glob(O + '/batches/*.json'): b = json.load(open(g)); json.dump([new.get(x['id'], x) for x in b], open(g, 'w'), indent=1, ensure_ascii=False)
    for i, x in new.items(): print(i, '|', x['kind'], '|', x['pose'], '|', x['place'], '|', x.get('res', ''))
def faces(f):
    """Rewrites only the four faces the read named, so that each set is one person's own."""
    L = lines(); A = json.load(open(f'{O}/{f}'))['faces']; ids = [a['id'] for a in A]
    sysm = f'''You write the four faces (neutral, happy, angry, shocked) of finished characters for a painter of small anime portraits. These {len(ids)} {WHO} {"are captives with a trade" if KIND == "thrall" else "are mercenaries, fighters and workers,"} in one game table, seen side by side; each set of four read too much like another one's. Write each a set nobody else would have. Start from the twist and the humour, keep it true to the temperament, and use the whole face: {FACE}. Neutral is the everyday face; happy, angry and shocked are how that comes out in this person, which may be odd or restrained, and each of the four is clearly another face than the other three. 2 to 6 words a face, plain words a painter can draw. Everyone is a grown adult. Never flirting, never a beaten or bruised face.
Reply with one JSON object per person, in this order, each on ONE line: {{"id", "faces": [neutral, happy, angry, shocked]}}.'''
    msg = '\n'.join(json.dumps({k: R[i][k] for k in ('id', 'archetypeFamily', 'disposition', 'twist', 'personality', 'expression') if R[i].get(k)} | {'was': L[i]['faces'], 'tooLike': L[a['like'][0]]['faces'] if a['like'] and a['like'][0] in L else ''}, ensure_ascii=False) for i, a in zip(ids, A)) + '\n\nThe others\' sets, taken:\n' + '\n'.join('- ' + '; '.join(x['faces']) for i, x in L.items() if i not in ids)
    def go():
        r = P.lastjson(P.ask(sysm, msg, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids and all(len(x['faces']) == 4 for x in r); return {x['id']: x['faces'] for x in r}
    new = P.tries(go, 'faces')
    for g in glob.glob(O + '/batches/*.json'):
        b = json.load(open(g))
        for x in b: x['faces'] = new.get(x['id'], x['faces'])
        json.dump(b, open(g, 'w'), indent=1, ensure_ascii=False)
    for i in ids: print(i, '|', R[i].get('disposition') or R[i]['archetypeFamily'], '|', new[i])
def prompts(ids):
    L = lines(); Q = []; os.makedirs(O + '/prompts', exist_ok=True); k = lambda s: '\x01' + s.strip().rstrip('.') + '\x02' if s else ''  # the marks keep lean() from turning a "he" beside her into "she"
    for i in ids: l = L[i]; assert R[i].get('bulge') != 'large', i; Q.append(dict(id=i, out=k(l['out']), lower='', res=k(l.get('res', '')), kit=k(l['kit']), look=k(noears(l['look'])), ears=l.get('ears', ''), pose=k(('Dynamic action shot: ' if l['kind'] == 'movement' else '') + l['pose']), place=k(l['place']), faces=[k(f) for f in l['faces']]))
    M.ask = lambda a, b, effort='low': ('\n'.join(json.dumps(d, ensure_ascii=False) for d in Q), 0); f = f'{HERE}/raw/{T}-{KIND}/tmp'; M.lean(os.path.relpath(f, M.D), ids)
    for i in ids:
        p = open(f'{f}/prompts/{i}.txt').read()
        if RACE == 'elf': a = f'an elf {GEN}, pointed ears;'; assert p.count(a) == 1 and L[i]['ears'], i; p = p.replace(a, f"an elf {GEN}, {L[i]['ears'].strip().rstrip('.')};"); assert not re.search(r'(?:long|slender|slim)\b[\w ,-]{0,20}\bears', p), i
        if T == 'catkin-man':  # "a furry anthro cat" stood on every man; the prompt names his own cat (E-0629, D-1103 point 2092)
            c = json.load(open(glob.glob(HERE + '/../E-0629-*/cast.json')[0]))[i]['cat']; g = R[i]['face'] + L[i]['look']; c = 'cat' if c == 'house cat' else 'tiger' if 'tiger' in c and c != 'white tiger' else next((z for z in ('jaguar', 'cheetah', 'puma', 'cougar', 'leopard') if z in g), c.split(' or ')[0]) if ' or ' in c else c
            a = 'a furry anthro cat'; assert p.count(a) >= 1, i; p = p.replace(a, 'a furry anthro ' + c)
        if T.startswith('dragonkin'):  # his or her own tail: "a thick dragon tail" and "a thick scaled tail" stood on everyone ("their tails are all samey", the designer; E-0631, E-0632)
            tail = json.load(open(glob.glob(HERE + ('/../E-0632-*' if GEN == 'man' else '/../E-0631-*') + '/cast.json')[0]))[i]['tail']; a = 'a thick dragon tail' if GEN == 'man' else ', a few scales and a thick scaled tail'; assert p.count(a) == 1, i; p = p.replace(a, tail if GEN == 'man' else ' and ' + tail)
        if T == 'dragonkin-man':  # a dinosaur-headed man is introduced as that dinosaur: called "an anthro dragon" he was drawn a plain lizard (E-0625)
            d = re.search(r'tyrannosaurus(?: rex)?|(?:veloci)?raptor|allosaurus|giganotosaurus|carnotaurus|spinosaurus', L[i]['look'], re.I)
            if d: n = {'tyrannosaurus': 'tyrannosaurus rex', 'raptor': 'velociraptor'}.get(d.group(0).lower(), d.group(0).lower()); assert p.count('a fully scaled anthro dragon') == 2; p = p.replace('a fully scaled anthro dragon', f"a fully scaled anthro {n}, a dinosaur man", 1).replace('a fully scaled anthro dragon', f'a fully scaled anthro {n}')
            if 'true crocodile head' in L[i]['look']: assert p.count('a fully scaled anthro dragon') == 2; p = p.replace('a fully scaled anthro dragon', 'a fully scaled anthro crocodile, a crocodile man', 1).replace('a fully scaled anthro dragon', 'a fully scaled anthro crocodile')  # a crocodile is introduced as one, like the T-rex (D-1103 point 2367)
            m = re.search(r'\b(?:horns|horn)\b', L[i]['look'])  # "swept back horns" alone were drawn as a goat's ("not very dragon-ey", the designer, 2026-12-23)
            h = next((c for c in re.split('[,;]', L[i]['look']) if m and re.search(r'\bhorns?\b', c)), ''); g = h.strip()
            if g and not re.search(r'dragon horn|no horns|bull|bison|buffalo|\box\b|yak|aurochs|\bram\b|antler|stag', g): assert g in p, (i, g); p = p.replace(g, re.sub(r'\b(horns?)\b', r'dragon \1', g, count=1), 1)
            a = 'the skin never shows.'; assert p.count(a) == 1, i; two = ' He has two matching %s, one on each side of his head.' % ('antlers' if 'antler' in L[i]['look'] else 'horns') if re.search(r'\b(?:horns|antlers)\b', L[i]['look']) and not re.search(r'no horns|snapped|broken|\bstump|\bstub\b', L[i]['look']) else ''  # "horns in one long backward curve" was drawn as a single horn ("extremely weird", the designer, 2026-12-23)
            p = p.replace(a, a + two + " His head is a beast's head: a full, heavy %s juts out well in front of his eyes." % ('snout' if 'true crocodile head' in L[i]['look'] else 'muzzle'))  # one was drawn with a man's flat face (the designer, 2026-12-23, E-0625)
        open(f'{O}/prompts/{i}.txt', 'w').write(p)
def noears(s): return ', '.join(c for c in s.rstrip('.').split(', ') if not re.search(r'\bears\b', c)) if RACE == 'elf' else s
def ears():
    """The ears line for looks written before the rule (D-1103 point 2023): one Opus low call reads every hairstyle."""
    L = lines(); ids = list(L); sysm = f'You write how the ears of {len(ids)} finished elf characters are drawn in their splash pictures, from each one\'s hairstyle. "ears": {EARS}\nReply with one JSON object per character, in this order, each on ONE line: {{"id", "ears"}}.'
    def go():
        r = P.lastjson(P.ask(sysm, '\n'.join(f"{i} | {R[i]['face']}" for i in ids), effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
        for x in r: assert re.search(r'\bears?\b', x['ears']) and not re.search(r'\b(?:long|slender|slim|hidden|very)\b', x['ears']) and len(x['ears'].split()) <= 14, x
        return {x['id']: x['ears'] for x in r}
    new = P.tries(go, 'ears')
    for g in glob.glob(O + '/batches/*.json'):
        b = json.load(open(g))
        for x in b: x['ears'] = new[x['id']]; x['look'] = noears(x['look'])
        json.dump(b, open(g, 'w'), indent=1, ensure_ascii=False)
    print(sum('tip' in v for v in new.values()), 'show the tips only, of', len(new)); print(collections.Counter(new.values()).most_common(12))
if __name__ == '__main__':
    c, a = sys.argv[3], sys.argv[4:]; {'brief': lambda: print(system(22), '\n\n', row(ALL[0])), 'batch': lambda: batch([int(x) for x in a]), 'count': count, 'alike': alike, 'ears': ears, 'redo': lambda: redo(a[0]), 'faces': lambda: faces(a[0]), 'prompts': lambda: prompts(a)}[c]()
