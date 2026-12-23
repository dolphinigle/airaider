"""E-0629: the catkin men move to the approved mix (D-1103 point 2092). cast.json: one Opus agent read all 304 side by side and chose every cat.
  count    the mix, and the jobs that repeat a cat
  write    Opus low, 14 a call: every line of a changed man that names his old coat  -> raw/w-*.json
  check    old cats, twins, names, lengths
  shapes   nothing on the shape of the face in the splash line, no ruffs, no "broad" (the designer: "faces too wide", "just odnt mention those?")  -> lean.json
  handsome one Opus call reads all 304 and gives some of them one short handsome feature (the designer: "define someo f their faces yea to make them more handsome")  -> handsome.json; `handsome save` puts it into the splash line
  cheeks   one Opus call gives 30 of the 304 (10%) short cheek fur (the designer: "same for catkin, you can give it that too but 10%")  -> cheeks.json; `cheeks save` puts it into the splash line
  save     into the table's rows and E-0620's batches (text swapped in place, nothing else touched)"""
import collections, concurrent.futures as cf, glob, json, os, re, sys, importlib.util
H = os.path.dirname(os.path.abspath(__file__)); X = H + '/..'; W = glob.glob(X + '/E-0620-*')[0]; ROWS = sorted(glob.glob(X + '/E-0564-*/tables/catkin-man/rows/*.json')); BAT = sorted(glob.glob(W + '/catkin-man-*/batches/*.json'))
A = sys.argv; sys.argv = ['x', 'catkin-man', 'merc']; sp = importlib.util.spec_from_file_location('w20', W + '/write.py'); W20 = importlib.util.module_from_spec(sp); sp.loader.exec_module(W20); sys.argv = A; P = W20.P
R = {x['id']: x for f in ROWS for x in json.load(open(f))}; L = {x['id']: x for f in BAT for x in json.load(open(f))}
OLD = dict(re.findall(r'^(\S+) \|.*? \| now: (.*?), (?:not )?drawn \| face now', open(H + '/men.txt').read(), re.M)); DR = json.load(open('/tmp/claude-1000/s/317845200126/scratchpad/cat/drawn.json')) if not os.path.exists(H + '/drawn.json') else json.load(open(H + '/drawn.json'))
GOAL = {'orange tiger': 61, 'lion': 61, 'white tiger': 40, 'black panther': 33, 'other tiger': 30, 'snow leopard': 30, 'house cat': 24, 'leopard or jaguar': 15, 'lynx': 5, 'puma or cheetah': 4}
C = json.load(open(H + '/cast.json')) if os.path.exists(H + '/cast.json') else {}; NEW = [i for i in R if i in C and C[i]['note']]
RF = ('name', 'twist', 'expression', 'face', 'bodyText', 'mark', 'clothingSubtype', 'clothes', 'kit', 'variant', 'work', 'lowerGarment', 'keepsake'); LF = ('plan', 'pose', 'out', 'kit', 'look', 'faces')
WORD = {'orange tiger': 'tiger', 'white tiger': 'tiger', 'other tiger': 'tiger', 'lion': 'lion', 'black panther': 'panther', 'snow leopard': 'snow leopard', 'house cat': r'cat|tabby|calico|siamese', 'leopard or jaguar': 'leopard|jaguar', 'lynx': 'lynx', 'puma or cheetah': 'puma|cougar|cheetah'}
def count():
    assert set(C) == set(R), set(C) ^ set(R); n = collections.Counter(x['cat'] for x in C.values()); print({k: (n[k], g) for k, g in GOAL.items()}, set(n) - set(GOAL))
    kind = lambda i: 'thrall' if R[i]['kind'] == 'thrall' else 'worker' if 'work skill' in R[i]['job'] else 'fighter'
    for k in ('fighter', 'worker', 'thrall'): print(k, collections.Counter(C[i]['cat'] for i in R if kind(i) == k).most_common())
    print('change', len(NEW), 'drawn', sum(i in DR['drawn'] for i in NEW), 'of them bulge', sum(i in DR['bulge'] for i in NEW), '| same kind but noted', [(i, OLD[i], C[i]['cat']) for i in NEW if OLD[i] == C[i]['cat']], '| other kind, no note', [i for i in R if OLD[i] != C[i]['cat'] and not C[i]['note'] and not (OLD[i] in ('lynx', 'puma or cheetah'))])
    J = collections.defaultdict(list); [J[R[i]['kind'] + ' ' + R[i]['group']].append(C[i]['cat']) for i in R]; print('jobs with a cat three times or more', {j: v for j, v in J.items() if max(collections.Counter(v).values()) > 2})
S = f'''You edit the finished characters of {P.WORLD}: catkin men, furry anthro cats, all grown, handsome men. Each of these was given another cat because it suits him better ("cat", "coat"). Write the new cat into his lines. Everything else about him stays word for word: who he is, his job, build, clothes, pose, place, mood, eye colour, scars and marks.
- "face": the same kind of sentence and length as the old one: the cat's kind ("a broad adult orange tiger's face"), his fur, muzzle, nose, ears, eyes, whiskers or cheek ruffs, and his head hair, or "no head hair". Shapes follow the cat: a tiger, lion, panther or snow leopard has a strong, broad, masculine muzzle and rounded ears; never a dainty kitten face. A lion has a mane.
- "bodyText": as it was, with the new fur, chest and tail (a lion's tufted, a tiger's ringed, a snow leopard's very long and thick).
- "look": the painter's line, read after "a furry anthro tiger:" (or lion, panther and so on), under 30 words: the coat with its pattern and the muzzle and chest colour first, then the hair or mane, eyes, and his bold mark if he had one. No build, no clothes.
- Every other field you are given: send it back only if it names or shows the old cat (its name, fur colour, coat, spots, tufts, tail). "name": keep it unless it names the old cat; then change only that word ("Catkin leopard court harpist" becomes "Catkin lion court harpist") or leave the word out. Do not add the cat to a name that had none.
- "faces" (neutral, happy, angry, shocked): only if one names a part or colour he no longer has.
Reply with one JSON object per man, in this order, each on ONE line: {{"id", "row": {{"face", "bodyText", and any other changed table field}}, "splash": {{"look", and any other changed splash field}}}}.'''
def send(i): return json.dumps(dict(id=i, cat=C[i]['cat'], coat=C[i]['note'], was=OLD[i], row={k: R[i][k] for k in RF if R[i].get(k)}, splash={k: L[i][k] for k in LF if L[i].get(k)}), ensure_ascii=False)
def bad(x):
    i = x['id']; w = WORD[C[i]['cat']]; r, l = x['row'], x['splash']; e = []
    if not {'face', 'bodyText'} <= set(r) or set(r) - set(RF) or 'look' not in l or set(l) - set(LF): return ['fields']
    if not re.search(w, r['face'], re.I): e.append('face does not name the cat')
    if len(l['look'].split()) > 38: e.append('look long')
    if C[i]['cat'] == 'lion' and not ('mane' in r['face'] and 'mane' in l['look']): e.append('no mane')
    if len(l.get('faces', [1] * 4)) != 4: e.append('faces')
    if re.search(r'\b(kitten|cub|boy|childlike|cute|dainty|elderly)\b', json.dumps([r['face'], l['look']]), re.I): e.append('young')
    return e
def write():
    os.makedirs(H + '/raw', exist_ok=True); todo = [i for i in NEW if not os.path.exists(f'{H}/raw/w-{i}.json')]; N = -(-len(todo) // 14); B = [todo[n::N] for n in range(N)]
    def one(b):
        def go():
            r = P.lastjson(P.ask(S, '\n'.join(map(send, b)), effort='low', writes=False)[0], len(b)); assert [x['id'] for x in r] == b, 'ids'; q = {x['id']: bad(x) for x in r if bad(x)}; assert not q, q; return r
        for x in P.tries(go, 'write ' + b[0]): json.dump(x, open(f'{H}/raw/w-{x["id"]}.json', 'w'), ensure_ascii=False)
    with cf.ThreadPoolExecutor(5) as e: list(e.map(one, B))
def got(): return {i: json.load(open(f'{H}/raw/w-{i}.json')) for i in NEW}
def check():
    G = got(); cats = r'lynx|puma|cougar|cheetah|tabby|calico|siamese|house ?cat|panther|snow leopard|leopard|jaguar|lion(?!s?-)|tiger|ginger|tuxedo'
    for i, x in G.items():
        r, l = {**R[i], **x['row']}, {**L[i], **x['splash']}; w = WORD[C[i]['cat']]
        for k in list(RF) + ['L.' + q for q in LF]:
            v = l.get(k[2:]) if k.startswith('L.') else r.get(k); m = [y for y in re.findall(cats, json.dumps(v, ensure_ascii=False).lower()) if not re.search(w, y)] if v else []
            if m: print('OLD?', i, C[i]['cat'], k, m, '|', json.dumps(v, ensure_ascii=False)[:200])
        for k, v in list(x['row'].items()) + [('L.' + k, v) for k, v in x['splash'].items()]:
            if k not in ('face', 'bodyText', 'L.look') and v != (L[i].get(k[2:]) if k.startswith('L.') else R[i].get(k)): print('CHG', i, k, '|', L[i].get(k[2:]) if k.startswith('L.') else R[i].get(k), '->', v)
    n = collections.Counter({**R[i], **G.get(i, {'row': {}})['row']}['name'] for i in R); print('same name', [k for k, v in n.items() if v > 1])
def swap(files, new):
    hit = 0
    for f in files:
        s = open(f).read(); d = json.loads(s); t = '\n' + s if False else s
        for x in d:
            for k, v in new.get(x['id'], {}).items(): x[k] = v
            hit += x['id'] in new
        ind = 1 if s.startswith('[\n {') else 0; o = json.dumps(d, indent=ind, ensure_ascii=False); o += '\n' if s.endswith('\n') else ''; assert json.dumps(json.loads(s), indent=ind, ensure_ascii=False) + ('\n' if s.endswith('\n') else '') == s, ('format', f)
        if o != s: open(f, 'w').write(o)
    assert hit == len(new), (hit, len(new))
def save(): G = got(); swap(ROWS, {i: x['row'] for i, x in G.items()}); swap(BAT, {i: x['splash'] for i, x in G.items()}); print(len(G), 'saved')
MARK = r'\b(?:scar\w*|rings?|studs?|hoops?|nick\w*|torn|notch\w*|tattoo\w*|pierced|painted?|beads?|spots?|patch\w*|masks?|missing|chipped|spectacles|glasses|burn\w*|freckle\w*|necklace|bells?|one|gold|zigzag)\b'
SHAPE = r'\b(?:noses?|cheeks?|cheekbones?|jaw\w*|chin|brows?|eyebrows|forehead|ruffs?|jowls?|lashes|ears?|face|head|neck|whiskers|fangs?|sideburns?|nostrils)\b'
WIDE = r'\b(?:very |fairly )*(?:strong|broad|wide|heavy|thick|full|blunt|massive|huge|big|great|enormous|square|plump|plush|round)(?:,? (?:strong|broad|wide|heavy|square|blunt|full))* (?=(?:[\w-]+ ){0,3}(?:muzzle|snout|nose|cheeks?|face)\b)'
def lean_look(t):
    """fur, muzzle and chest colour, hair or mane, eyes, a bold mark: nothing on the shape of the face ("just odnt mention those?", the designer)"""
    t = re.sub(r'(?:,| and|, and) (?:[\w-]+ ){0,2}(?:cheek|jaw) ruffs?(?=[,;.]|$)', '', t); t = re.sub(r'\b(\w+) (?:(?:short|thick) )?(?:cheek ruffs?|cheeks)(?:, brows)?(?:,| and) (?=muzzle)', r'\1 ', t)
    t = re.sub(r', [\w -]*ruffs? with [^,;]*', '', t)
    out = []
    for c in re.split(r'(?<=[,;]) ', re.sub(WIDE, '', t)):
        b = c.strip(' ,;'); keep = not re.search(SHAPE, b) or re.search(r'\b(?:no head hair|eyes?|hair|mane|fur|muzzle|coat|mohawk|braids?|tuft|mop|curls|crop)\b', b) or re.search(MARK, b)
        if keep and b: out.append(b)
    s = ', '.join(out); return s[0].lower() + s[1:]
def lean_face(t):
    t = re.sub(r'\b(?:strong,? |broad,? |wide,? |heavy,? |full-cheeked,? |round-cheeked,? |broad-cheeked,? )+(?=[^,;]*\bface\b)', '', t); t = re.sub(WIDE, '', t); t = re.sub(r'(?:,| and|,? with) (?:[\w-]+,? ){0,4}(?:cheek |jaw )?ruffs?\b(?: (?:with|round|around|framing|like)[^,;]*)?(?=[,;.]|$)', '', t)
    return re.sub(r'\ba (?=[aeiou])', 'an ', re.sub(r'\ban (?=[^aeiou\W])', 'a ', t))
PORT = {'survival-1': (1, 'a gentle, crinkle-eyed smile'), 'bow-4': (1, 'a tiny, hidden smile'), 'animal-companion-4': (3, 'brows shot up, jaw hanging'), 'crossbow-1': (2, 'heavy brows sinking, lip curled'), 'two-handed-heavy-4': (3, 'ears back, stricken with worry'), 'athletics-4': (1, 'a small, shy smile'), 'alchemy-2': (3, 'a gasp, ears shot up'), 'alchemy-3': (3, 'a flustered, wide-eyed stare'), 'intimidation-6': (3, 'ears back, startled bark'), 'thrall-survival-1': (1, 'a fatherly half-smile'), 'thrall-tailoring-1': (1, 'scowl cracking into a proud grin'), 'thrall-animal-handling-2': (2, 'full snarl, both fangs bared'), 'thrall-leadership-2': (3, 'brows high, mouth open'), 'thrall-melee-2': (2, 'foaming snarl, ears flat'), 'thrall-smithing-3': (2, 'teeth gritted, ears flat'), 'thrall-cooking-4': (1, 'soft smile, ears lifting'), 'thrall-magic-5': (2, 'lip curled, ears flat'), 'thrall-tailoring-5': (3, 'soft gasp, ears up')}
def shapes():
    N = {i: lean_look(L[i]['look']) for i in L}; F = {i: lean_face(R[i]['face']) for i in R}
    for i in L:
        if N[i] != L[i]['look']: print('L', i, '|', L[i]['look'], '->', N[i])
    A4 = {i: [PORT[i][1] if i in PORT and PORT[i][0] == k else f for k, f in enumerate(L[i]['faces'])] for i in L}
    json.dump(dict(look=N, face=F, faces=A4), open(H + '/lean.json', 'w'), indent=0, ensure_ascii=False)
    print(sum(N[i] != L[i]['look'] for i in N), 'looks,', sum(F[i] != R[i]['face'] for i in F), 'faces; no eyes', [i for i in N if 'eye' not in N[i] and 'eye' in L[i]['look']], 'short', [i for i in N if len(N[i].split()) < 8]); print('left', [i for i in N if re.search(r'\bruffs?\b|cheek|\bbroad\b|jaw', N[i] + F[i] * 0 + ' '.join(A4[i]))], '| face ruffs', sum(bool(re.search(r'\bruffs?\b', f)) for f in F.values()))
    if sys.argv[2:] == ['save']: swap(ROWS, {i: dict(face=F[i]) for i in F}); swap(BAT, {i: dict(look=N[i], faces=A4[i]) for i in N}); print('saved')
HS = f'''You are the character designer of {P.WORLD}. These are all its catkin men: furry anthro cats, grown men, drawn as attractive anime characters that players want to collect. Each man's face is drawn from his line alone, which says only fur, muzzle colour, hair and eyes. Some of them need one more touch that makes the face handsome.

Read all of them side by side. Choose about half: those whose looks matter most for who they are (heroes, fighters, charmers, princes, brooding men, rugged older men). Leave the comic, the masked and the plain ones as they are, and any whose line already gives him a handsome feature.
For each chosen man write one feature of the face, 2 to 5 words, that a painter can see and that suits this man: the line of the jaw, the shape of the muzzle or of the eyes, the brows, the cheekbones. The face is lean and well proportioned, slim to medium in width, with short fur. Vary them over the whole list, and use the same wording for at most four men. Do not repeat what his line already says.

Reply with one JSON object per chosen man, each on ONE line: {{"id", "face"}}. Nothing else.'''
def handsome():
    F = H + '/handsome.json'
    if sys.argv[2:] == ['undo']: G = json.load(open(F)); new = {i: dict(look=L[i]['look'][:-len(f) - 2]) for i, f in G.items() if L[i]['look'].endswith(', ' + f)}; swap(BAT, new); print(len(new), 'of', len(G), 'taken out'); return   # "makes their faces weird" (the designer)
    if sys.argv[2:] == ['save']:
        G = json.load(open(F)); new = {i: dict(look=L[i]['look'].rstrip('.') + ', ' + f) for i, f in G.items() if f not in L[i]['look']}; swap(BAT, new); print(len(new), 'saved'); return
    def go():
        t = P.ask(HS, '\n'.join(f"{i} | {R[i]['name']} | {R[i]['archetypeFamily']}, {R[i]['body']} | {R[i]['personality']} | {L[i]['look']}" for i in R), effort='low', writes=False)[0]
        r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert len(r) > 90 and all(x['id'] in R and len(x['face'].split()) < 8 for x in r), t[:300]; return r
    G = {x['id']: x['face'].strip(' .') for x in P.tries(go, 'handsome')}; json.dump(G, open(F, 'w'), indent=0, ensure_ascii=False); print(len(G), collections.Counter(G.values()).most_common(12)); print('watch', [(i, f) for i, f in G.items() if re.search(r'broad|wide|heavy|thick|full|ruff|cheek fur|round|square', f)])
    for i in G: print(i, C[i]['cat'], '|', L[i]['look'], '+', G[i])
CS = f'''You are the character designer of {P.WORLD}. These are all its catkin men: furry anthro cats, grown men, drawn as attractive anime characters that players want to collect. None of them has visible cheek fur. For variety, 30 of the 304 (a tenth) shall have some.

Read all of them side by side and choose the 30 it suits best: a rugged tiger, a lynx, a shaggy brawler, a warm big worker, a fluffy soft one. Spread them over kinds of cat, jobs, mercs and thralls. Leave out lions with a mane, masked men, and the elegant leading men with a sleek face.
For each write the words the painter reads, 2 or 3 words: short cheek ruffs in most (with a colour from his coat or a plain word: "short white cheek ruffs", "neat cheek ruffs", "scruffy cheek ruffs"), "fluffy cheeks" for 5 or 6 soft ones. The fur stays short, so that the face keeps its shape.

Reply with one JSON object per chosen man, each on ONE line: {{"id", "cheeks"}}. Nothing else.'''
def cheeks():
    F = H + '/cheeks.json'
    if sys.argv[2:] == ['save']:
        G = json.load(open(F)); new = {i: dict(look=re.sub(r'(, (?:no head hair|[^,]*\b(?:eyes?|hair|mane|mohawk|crop|curls|topknot|braid\\w*)\b))', lambda m: ', ' + G[i] + m.group(1), L[i]['look'], count=1)) for i in G if G[i] not in L[i]['look']}; assert all(G[i] in x['look'] for i, x in new.items()), [i for i, x in new.items() if G[i] not in x['look']]; swap(BAT, new); print(len(new), 'saved'); return
    def go():
        t = P.ask(CS, '\n'.join(f"{i} | {R[i]['name']} | {C[i]['cat']} | {R[i]['archetypeFamily']}, {R[i]['body']} | {R[i]['personality']} | {L[i]['look']}" for i in R), effort='low', writes=False)[0]
        r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert 27 <= len(r) <= 33 and all(x['id'] in R and len(x['cheeks'].split()) < 6 for x in r), (len(r), t[:300]); return r
    G = {x['id']: x['cheeks'].strip(' .') for x in P.tries(go, 'cheeks')}; json.dump(G, open(F, 'w'), indent=0, ensure_ascii=False); print(len(G), collections.Counter(C[i]['cat'] for i in G), sum(i.startswith('thrall') for i in G), 'thralls')
    for i in G: print(i, C[i]['cat'], R[i]['body'], '|', L[i]['look'], '+', G[i])
if __name__ == '__main__': {'cheeks': cheeks, 'handsome': handsome, 'shapes': shapes, 'count': count, 'write': write, 'check': check, 'save': save}[sys.argv[1]]()
