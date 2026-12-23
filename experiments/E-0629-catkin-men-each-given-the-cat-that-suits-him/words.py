"""Two small word cuts the designer asked for (2026-12-23): wolfkin men lose cheek ruffs and fluffy cheeks ("mzuzle nose is fine"), the Southerners not yet drawn lose the broad soft nose ("drop that nose thing").  python3 -B words.py [save]"""
import glob, json, os, re, sys
X = os.path.dirname(os.path.abspath(__file__)) + '/..'; SAVE = sys.argv[1:] == ['save']; K = '/mnt/work/airaider-splash/keyed/'
RUFF = r"(?:cheek (?:ruffs?|fur|fluff)|(?<!neck )(?<!\w)ruffs?(?= like a (?:short )?beard)|(?:full|fluffy)(?: [\w-]+){0,2} cheeks|white cheeks|full cheeks)(?: like a (?:short )?beard| brushed (?:neat|smooth))?"
ADJ = r"(?:(?:a|an|the|full|thick|fluffy|bushy|rough|round|rounded|short|smooth|neat|neatly groomed|neatly trimmed|crisply groomed|close-lying|sharp|sharp dark|sleek|sleek pointed|angular|scruffy|shaggy|ragged|jagged|soft|dense|woolly|deep|big|swept|long|silver|white|cream|pale|lighter|darker|dark|grey|gold|black|brown|buff|chestnut|charcoal|dun|off-white|sharp black|silver-edged|silver-tipped|white-edged|white-tipped|bristling),? )*"
def wolf(t):
    o = t
    t = re.sub(r'\bfull-cheeked ', '', t); t = re.sub(r'\bdark grey ruff and chest', 'dark grey chest', t)
    t = re.sub(r', a full-cheeked,', ',', t)
    t = re.sub(r'\bfull white cheeks and (a )?short white muzzle', r'\1short white muzzle', t)
    t = re.sub(r'(?<=tips on the )cheek ruffs and ears', 'ears', t); t = re.sub(r', short (?:dense )?bushy cream ruffs| framed by short bushy cream ruffs', '', t); t = re.sub(r'high strong cheeks with swept white ruffs', 'high strong cheeks', t); t = re.sub(r', thick dark grey ruff at the jaw and throat', '', t)
    t = re.sub(r'\b' + ADJ + RUFF + r' and (?=\w)', '', t)                    # "cheek ruffs and two small spots"
    t = re.sub(r'(?: and| with|, and|,) ' + ADJ + RUFF + r'(?=[,;.]|$| and\b)', '', t)
    t = re.sub(r'^' + ADJ + RUFF + r'[,;] ', '', t)
    return t.replace(',;', ';')
def one(files, fn, only=lambda x: True):
    n = 0
    for f in files:
        s = open(f).read(); d = json.loads(s); ind = 1 if s.startswith('[\n {') else 0; end = '\n' if s.endswith('\n') else ''
        assert json.dumps(d, indent=ind, ensure_ascii=False) + end == s, ('format', f)
        for x in d:
            if only(x): n += fn(x, f)
        o = json.dumps(d, indent=ind, ensure_ascii=False) + end
        if SAVE and o != s: open(f, 'w').write(o)
    return n
FACES = {'cheeks fluffed, eyes crinkled shut': 'eyes crinkled shut, beaming', 'ruffs bristling, eyes round': 'ears up, eyes round', 'slow blink, cheek ruffs lifting': 'slow blink, small smile', 'bellowing muzzle, cheek ruffs shaking': 'bellowing muzzle, fangs bared', 'huffing, cheek ruffs puffed': 'huffing, ears back', 'fatherly glower, ruffs bristling': 'fatherly glower, ears back'}
def splash(x, f):
    a = wolf(x['look']); b = [FACES.get(q, q) for q in x['faces']]; hit = a != x['look'] or b != x['faces']
    if a != x['look']: print('L', x['id'], '|', x['look'], '->', a)
    x['look'], x['faces'] = a, b; return hit
def row(x, f):
    a = wolf(x['face']); hit = a != x['face']
    if hit: print('R', x['id'], '|', x['face'][:230], '->', a[:200])
    x['face'] = a; return hit
def nose(x, f):
    t = f.split('/')[-3].rsplit('-', 1)[0]
    if os.path.exists(f'{K}{t}/{x["id"]}.png'): return 0
    a = re.sub(r'\bfreckled broad soft nose', 'freckled nose', x['look']); a = re.sub(r', (?:and )?(?:a )?(?:broad|wide)(?: soft| flat| strong| straight)? nose(?=[,;.]|$)', '', a); a = re.sub(r'^(?:a )?(?:broad|wide)(?: soft| flat)? nose, ', '', a)
    hit = a != x['look']
    if hit: print('N', t, x['id'], '|', x['look'], '->', a)
    x['look'] = a; return hit
g = lambda p: sorted(glob.glob(X + '/' + p))
print('wolfkin splash', one(g('E-0614*/batches/*.json') + g('E-0619*/batches/*.json'), splash)); print('wolfkin rows', one(g('E-0564*/tables/wolfkin-man/rows/*.json'), row))
print('southerners', one(g('E-0620*/southerner-*/batches/*.json'), nose))
