"""E-0769: splash prompts for picked men, built from E-0763's rows and concepts (read only, folder 5's) the way E-0763 draw_pilot.py
"prompts" does (E-0707 splash.py), then unit-art.md's bulge line added right after the lower garment (as E-0710 body/late_line.py).
  python3 -B build.py TABLE/ID ...   -> prompts/TABLE~ID.txt, art-concepts.json; then ./draw.sh TABLE~ID
  python3 -B build.py --check TABLE/ID ...   prints each man's concept and outfit, writes nothing"""
import sys, os, json, glob, re, importlib.util
H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; SRC = X(763); J = lambda f: json.load(open(f))
LINE = " whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape"  # unit-art.md section 3, word for word
G = r'\b(trousers|breeches|trunks|loincloth|fundoshi|breechclout|shorts|leggings|hose|overall|drawers|one-piece|suit|wrap)\b'
FRONT = r'\b(robe|apron|tabard|kilt|skirt|smock|poncho|gown|kimono|hakama|tunic to the (?:knee|thigh)|knee-length|thigh-length|ankle-length|calf-length|sash ends?|flap)\b'
def add(t):
    m = re.search(r'He wears (.*?)\. ', t); cl = m[1]; g = re.search(G, cl, re.I); assert g, cl
    if g[1].lower() in ('wrap', 'suit'):  # a hip wrap or a body suit counts only before any trousers; wrist, ankle, foot wraps never
        g2 = re.search(r'\b(trousers|breeches|trunks|loincloth|breechclout|shorts|hose)\b', cl, re.I)
        if g2 or re.search(r'(wrist|ankle|foot|shin|hand|head|leg|calf|forearm)\s+wraps?\b', cl[:g.end()], re.I): g = g2 or g
    if g[1].lower() == 'one-piece': g = re.compile(r'\b(suit|one-piece)\b(?![\w-])', re.I).search(cl, g.end()) or g  # "a tight one-piece ... wrestling suit": after the garment's name
    rest = cl[g.end():]; return t.replace(cl, cl[:g.end()] + LINE + ('' if not rest or rest.startswith(',') else ',') + rest, 1)
def load(name, f, *argv):
    a = sys.argv; sys.argv = ['x', *argv]; s = importlib.util.spec_from_file_location(name, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = a; return m
W = {}
for g, part in zip(('woman', 'man'), re.split(r'^## Men$', open(H + '/../../docs/design/body-types.md').read(), flags=re.M)):
    for m in re.finditer(r'^\| \*\*(\w+)\*\*(?: \(`(\w+)`\))? \|.*\| "(.*)" \|$', part, re.M): W[g, (m.group(2) or m.group(1)).lower()] = m.group(3)
TH = lambda i: '/thrall-' in i; check = sys.argv[1] == '--check'; ids = sys.argv[2:] if check else sys.argv[1:]
OV = J(H + '/overrides.json') if os.path.exists(H + '/overrides.json') else {}  # the designer's changes to E-0763's texts, kept here (E-0763 is folder 5's)
row = lambda i: {**J(f'{SRC}/rows/{i.split("/")[0]}.json')[i.split('/')[1]], **OV.get(i, {}).get('row', {})}
def concept(i):
    f = f'{SRC}/concepts/{i.split("/")[0]}.json'; c = (J(f) if os.path.exists(f) else {}).get(i.split('/')[1]) or J(f'{SRC}/pilot/splash.json').get(i)  # the pilot's four stay
    return c and {**c, **OV.get(i, {}).get('concept', {})}
if check:
    for i in ids:
        c = concept(i); print(f'\n{i} | {row(i)["name"]}')
        if not c: print('   NO CONCEPT YET'); continue
        bad = re.findall(FRONT, c['out'], re.I)
        print(f"   {c['kind']} {c['shape']} | {c['pose']} | {c['place']}\n   out: {c['out']}\n   kit: {c['kit']}" + (f"\n   FRONT COVERED? {bad}" if bad else ''))
    sys.exit()
hide = lambda x: {k: v.replace('leather', 'hide') if isinstance(v, str) else v for k, v in x.items()}
wmod = lambda t, k: load('w' + t.replace('-', '') + k, X(620) + '/write.py', t, k)
K = load('sp7', X(707) + '/splash.py', 'none'); K.H = H; os.makedirs(H + '/raw/lines', exist_ok=True); os.makedirs(H + '/prompts', exist_ok=True)
for i in ids:
    c = concept(i); assert c, f'{i}: no concept on main yet'; g = i.split('/')[0].split('-')[1]
    def mod(t, g=g, i=i): m = wmod(t, 'thrall' if TH(i) else 'merc'); m.M.BODY.update({b: w for (h, b), w in W.items() if h == g}); return m
    K.mod = mod; K.ROW = {i: {**row(i), 'id': i}}; K.PICK = [i]; K.OUT = H + '/raw/lines/one.json'
    json.dump([{'res': '', 'ears': '', **hide(c), 'id': i}], open(K.OUT, 'w'), indent=1, ensure_ascii=False); K.prompts()
    n = i.replace('/', '~'); f = f'{H}/prompts/{n}.txt'; p = add(open(f).read()); open(f, 'w').write(p)
    print(n, '|', re.search(r'He wears (.*?)\. ', p)[1])
