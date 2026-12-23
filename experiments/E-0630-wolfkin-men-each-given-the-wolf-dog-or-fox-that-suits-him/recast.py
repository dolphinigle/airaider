"""E-0630: the wolfkin men move to the approved mix of wolves, dogs and foxes (D-1103 point 2097). cast.json: one Opus agent read all 306 side by side and chose every animal, coat and the 30 men with cheek fur.
  count    the mix, and the jobs that repeat an animal
  write    Opus low, 14 a call: every line of a changed man that names his old coat  -> raw/w-*.json
  check    old coats, twins, names, lengths
  save     into the table's rows and the splash batches of E-0614 and E-0619, with the cheek fur (text swapped in place, nothing else touched)"""
import collections, concurrent.futures as cf, glob, json, os, re, sys, importlib.util
H = os.path.dirname(os.path.abspath(__file__)); X = H + '/..'; W = glob.glob(X + '/E-0620-*')[0]; ROWS = sorted(glob.glob(X + '/E-0564-*/tables/wolfkin-man/rows/*.json')); BAT = sorted(glob.glob(X + '/E-0614-*/batches/*.json') + glob.glob(X + '/E-0619-*/batches/*.json'))
BAT = [f for f in BAT if 'look' in json.load(open(f))[0]]
A = sys.argv; sys.argv = ['x', 'catkin-man', 'merc']; sp = importlib.util.spec_from_file_location('w20', W + '/write.py'); W20 = importlib.util.module_from_spec(sp); sp.loader.exec_module(W20); sys.argv = A; P = W20.P
R = {x['id']: x for f in ROWS for x in json.load(open(f))}; L = {x['id']: x for f in BAT for x in json.load(open(f))}; assert set(R) == set(L)
OLD = dict(re.findall(r'^(\S+) \|.*? \| now: (.*? wolf), ', open(H + '/men.txt').read(), re.M)); DR = json.load(open(H + '/drawn.json')); assert set(OLD) == set(R)
OLD.update(json.load(open(H + '/second.json')))  # nine men changed again: no Rottweiler, two golden retrievers (the designer on the samples, 2026-12-23)
GOAL = {'wolf grey': 70, 'wolf black': 40, 'wolf brown': 37, 'wolf white': 28, 'wolf red': 12, 'wolf gold': 9, 'German shepherd': 23, 'husky or malamute': 22, 'Samoyed': 12, 'Doberman': 12, 'golden retriever': 7, 'other big dog': 7, 'fox': 27, 'jackal': 2}
C = json.load(open(H + '/cast.json')); NEW = [i for i in R if C[i]['note']]
def kind(i): a = C[i]['animal']; return 'wolf ' + C[i]['colour'] if a == 'wolf' else 'husky or malamute' if a in ('husky', 'malamute') else 'other big dog' if a in ('Rottweiler', 'Saint Bernard', 'big dog') else a
RF = ('name', 'twist', 'expression', 'face', 'bodyText', 'mark', 'clothingSubtype', 'clothes', 'kit', 'variant', 'work', 'lowerGarment', 'keepsake'); LF = ('plan', 'pose', 'out', 'kit', 'look', 'faces')
WORD = {'wolf': 'wolf', 'German shepherd': 'german shepherd', 'husky': 'husky', 'malamute': 'malamute', 'Samoyed': 'samoyed', 'Doberman': 'doberman', 'golden retriever': 'golden retriever', 'Rottweiler': 'rottweiler', 'Saint Bernard': 'saint bernard', 'big dog': r'dog|hound|mastiff|shepherd|newfoundland|ridgeback|great dane|leonberger|cane corso', 'fox': 'fox', 'jackal': 'jackal'}
def count():
    assert set(C) == set(R), set(C) ^ set(R); n = collections.Counter(map(kind, R)); print({k: (n[k], g) for k, g in GOAL.items()}, set(n) - set(GOAL)); job = lambda i: 'thrall' if R[i]['kind'] == 'thrall' else 'worker' if 'work skill' in R[i]['job'] else 'fighter'
    for k in ('fighter', 'worker', 'thrall'): print(k, collections.Counter(kind(i) for i in R if job(i) == k).most_common())
    print('change', len(NEW), 'drawn', sum(i in DR['drawn'] for i in NEW), '| cheeks', sum(bool(x['cheeks']) for x in C.values()), collections.Counter(x['cheeks'] for x in C.values() if x['cheeks']), '| drawn and now with cheek fur or without', sum(i in DR['drawn'] for i in R if C[i]['cheeks'] and i not in NEW))
    q = collections.Counter((i.rsplit('-', 1)[0], kind(i)) for i in R); print('three in a job', [k for k, v in q.items() if v > 2]); print('kept as asked', [(i, C[i]['note']) for i in ('two-handed-heavy-5', 'melee-natural-or-beast-1', 'thrall-mining-1')])
S = f'''You edit the finished characters of {P.WORLD}: wolfkin men, furry anthro canines, all grown, handsome men. Each of these was given another animal or coat because it suits him better ("animal", "coat"). Write it into his lines. Everything else about him stays word for word: who he is, his job, build, clothes, pose, place, mood, eye colour, scars and marks.
- "face": the same kind of sentence as the old one: the animal ("a handsome adult Doberman's face"), his fur, muzzle, ears, eyes, and his head hair, or "no head hair". Ears and muzzle follow the breed. A lean, well proportioned, grown man's face; no cheek ruffs or cheek fur, no broad or wide face.
- "bodyText": as it was, with the new fur, chest and tail (a fox's thick brush, a husky's curled plume, a German shepherd's long bushy tail).
- "look": the painter's line, read after "a furry anthro husky:" (or wolf, fox and so on), 12 to 22 words: the coat with its markings, the muzzle and chest colour, then hair, eyes, and his bold mark if he had one. Nothing on the shape of his face, nose, jaw, brows or cheeks. No build, no clothes.
- Every other field you are given: send it back only if it names or shows his old fur, or calls him a wolf when he is a dog or fox now. "name": keep it unless it names the old animal or colour (the word "Wolfkin" always stays).
- "faces" (neutral, happy, angry, shocked): only if one names a part or colour he no longer has.
Reply with one JSON object per man, in this order, each on ONE line: {{"id", "row": {{"face", "bodyText", and any other changed table field}}, "splash": {{"look", and any other changed splash field}}}}.'''
def send(i): return json.dumps(dict(id=i, animal=C[i]['animal'], coat=C[i]['note'], was=OLD[i], row={k: R[i][k] for k in RF if R[i].get(k)}, splash={k: L[i][k] for k in LF if L[i].get(k)}), ensure_ascii=False)
def bad(x):
    i = x['id']; w = WORD[C[i]['animal']]; r, l = x['row'], x['splash']; e = []
    if not {'face', 'bodyText'} <= set(r) or set(r) - set(RF) or 'look' not in l or set(l) - set(LF): return ['fields']
    if not re.search(w, r['face'], re.I): e.append('face does not name the animal')
    if len(l['look'].split()) > 28: e.append('look long')
    if len(l.get('faces', [1] * 4)) != 4: e.append('faces')
    if re.search(r'\bruffs?\b|cheek|\bjaw\b|\bbroad\b', l['look']) and not re.search(r'scar|patch|stripe|spot|marking|paint', l['look']): e.append('look: shape of the face')
    if re.search(r'\b(puppy|pup|cub|kit fox|boy|childlike|cute|dainty|elderly)\b', json.dumps([r['face'], l['look']]), re.I): e.append('young')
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
    G = got(); dogs = r'german shepherd|husky|malamute|samoyed|doberman|retriever|rottweiler|saint bernard|\bfox\b|jackal|\bwolf\b'
    for i, x in G.items():
        r, l = {**R[i], **x['row']}, {**L[i], **x['splash']}; w = WORD[C[i]['animal']]
        for k in list(RF) + ['L.' + q for q in LF]:
            v = l.get(k[2:]) if k.startswith('L.') else r.get(k); m = [y for y in re.findall(dogs, json.dumps(v, ensure_ascii=False).lower()) if not re.search(w, y)] if v else []
            if m: print('OLD?', i, C[i]['animal'], k, m, '|', json.dumps(v, ensure_ascii=False)[:200])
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
def cheek(look, c): return re.sub(r'(, (?:no head hair|[^,]*\b(?:eyes?|hair|mane|mohawk|crop|curls|topknot|braids?|dreadlocks)\b))', lambda m: ', ' + c + m.group(1), look, count=1) if c and c not in look else look
def save():
    G = got(); swap(ROWS, {i: x['row'] for i, x in G.items()}); new = {i: dict(x['splash']) for i, x in G.items()}
    for i in R:
        if C[i]['cheeks']: new.setdefault(i, {})['look'] = cheek(new.get(i, {}).get('look', L[i]['look']), C[i]['cheeks']); assert C[i]['cheeks'] in new[i]['look'], i
    swap(BAT, new); print(len(G), 'men,', sum(bool(x['cheeks']) for x in C.values()), 'with cheek fur, saved')
if __name__ == '__main__': {'count': count, 'write': write, 'check': check, 'save': save}[sys.argv[1]]()
