"""rooms.txt (tables 2 and 3) -> checks, the entire prompts in raw/concepts/prompts/<name>[-below].txt, and html() for the page. The AI wrote every word about the room; the lines here are the same for all rooms with the same back."""
import html as X, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); ST = json.load(open(H + '/../../v5/src/unitart/illustration-style.json'))
DE = ('front', 'a bit back', 'far back', 'up at the back')
MAG = 'flat, even magenta, #FF00FF'; TALL = 'The floor runs level to the bottom edge; the walls run up out of the top edge: the picture ends below the roof, and only wall reaches its top edge.'
CAVE = 'The floor runs level to the bottom edge; the walls run up out of the top edge.'   # below the ground a rock roof may show: accepted
ENTER = 'runs level to the bottom edge and is clear there: people walk in from the front'   # the corridor passes every room (pts 2294, 2563); the Prison's bars have their door
BACK = {'windows': f'Wherever the outdoors would show through a window or an opening, paint {MAG}, instead. {TALL}',
 'railing': f'The sky and all the land beyond the balcony are gone: {MAG}, fills their whole place. The floor runs level to the bottom edge.',
 'land': f'The sky and the far land beyond its own field are gone: {MAG}, fills their whole place. The field itself stays. The ground runs level to the bottom edge.',
 'road': f'The sky and all the land beyond the gate are gone: {MAG}, fills their whole place. {TALL}', 'sea': CAVE, 'rock': f'There are no windows and no daylight. {CAVE}'}
# the Prison in two calls: the cell is drawn open, without its bars, and then the bars alone, as a layer of their own over the people
BARS = 'The attached picture is a prison cell of a side-view game, open towards us. Draw the layer that will lie over it, in the same frame, size and style: only the bars that close its open front. {}, one row across the whole width, from the top edge to the bottom edge, only nine or ten of them, slim and set far apart, each gap four times as wide as a bar, so that the cell is seen clearly between them, with a closed barred door in the middle and its lock. Everything else, between the bars too, is one flat, even magenta, #FF00FF: no floor, no wall, no shadow, nothing of the cell itself.\n'
# the painted people at the back, in the words of the event pictures (E-0553 art_lean.py `others` and `PEOPLE`; approved 2026-12-26): a people is said by what it looks like. rooms.txt names three for each tier
SEEN = {'northerner': 'fair-skinned human', 'westerner': 'olive-skinned human', 'easterner': 'East Asian human', 'southerner': 'dark-skinned human', 'elf': 'elven'}
KINDS = {'wolfkin': ('grey wolf, husky or red fox', 'black wolf, German shepherd or white fox'), 'catfolk': ('orange tiger, lion or black panther', 'white tiger, lion or leopard'), 'dragonkin': ('red, black, teal or gold', 'blue, white, green or red')}   # above, underground
APPEAL = 'They are only part of the background: good-looking grown adults between twenty and sixty years old, quiet and at ease, in plain clothes.'   # not the events\' line on heroes: it made the guests the subject (2026-12-26)
CHARS = 'Characters: Expressive anime eyes, bold simple shapes in the hair and fur.'
def people(x, v):
    if x == 'orc': return 'orc men and orc women with green skin'
    if x in SEEN: return f'{SEEN[x]} men and women'
    k = KINDS[x][v == 'underground']; w = {'wolfkin': 'wolf ears and tails', 'catfolk': 'cat ears and tails', 'dragonkin': 'dragon horns and tails'}[x]
    return (f'scaled anthro dragonmen with snouts, no two the same colour ({k})' if x == 'dragonkin' else f'furry anthro men with animal snouts and fur all over, no two the same animal ({k})') + f', and grown women with human faces and skin, {w}, no two with the same colours'
def load():
    R, b, back, g = [], None, None, ''
    for l in open(H + '/rooms.txt'):
        l = l.strip()
        if not l or l[0] == '#': continue
        if l[0] == '=': b, back, g, pp = ([x.strip() for x in l[1:].split('|')] + ['', ''])[:4]; pp = [[y.strip() for y in x.split(',')] for x in pp.split('/')]
        elif l[0] == '-': t, v, n = [x.strip() for x in l[1:].split('|')]; R.append(dict(b=b, tier=int(t), v=v, name=n, guests=g and f"{g}: {'; '.join(people(x, v) for x in pp[int(t)-1])}. {APPEAL}", peoples=pp[int(t)-1] if g else [], back='rock' if v == 'underground' and back != 'sea' else back))
        else: k, x = l.split(':', 1); R[-1][k] = x.strip()
    return R
def places(r):
    o = []
    for p in r['places'].split(';'):
        m = re.fullmatch(r'(\d) (\d+) (.+) (left|right)', p.strip()); o.append((int(m[1]), int(m[2]), m[3], m[4]))
    return o
FRONT = {l[2:].split('>')[0].strip(): l.split('|')[3].strip() for l in open(H + '/tiers.txt') if l.startswith('= ') and l.split('|')[3].strip() != '-'}
STOP = {'with', 'back', 'along', 'their', 'from', 'into', 'before', 'under', 'between', 'round', 'each', 'open', 'wide', 'long', 'small', 'side', 'sides', 'wall', 'walls', 'room', 'hall', 'that', 'over', 'behind'}
def names():
    N = {}
    for l in open(H + '/tiers.txt'):
        if l.startswith('= '): c = N.setdefault(l[2:].split('>')[0].strip(), [])
        elif m := re.match(r'[1-6] (.+?) \|', l): c.append(m[1])
    return N
def check(R):
    N, bad = names(), []
    for r in R:
        w = f"{r['name']} ({r['v']})"
        low = r['art'].lower(); P = places(r)
        if r['b'] != 'Bathhouse' and ('front' in r) != (r['b'] in FRONT): bad.append(f'{w}: front piece')   # a bath has one only where it stands free
        if r['b'] != 'Prison' and (m := re.findall(r'(?:along|across|at) (?:the|its) (?:very )?front|trench\w* across its floor|straight across it|cut in two|all (?:the way )?round it|\b(?:sunken|deep pit|round pit)\b', low+' '+r['space'].lower())): bad.append(f'{w}: people walk in from the corridor in front, but {m}')
        if r['guests'] and len(set(r['peoples'])) != 3: bad.append(f'{w}: three peoples behind')
        if N[r['b']][r['tier']-1] != r['name']: bad.append(f'{w}: name')
        if not 10 <= len(r['concept'].split()) <= 26: bad.append(f"{w}: concept {len(r['concept'].split())} words")
        if not 45 <= len(r['art'].split()) <= 95: bad.append(f"{w}: art {len(r['art'].split())} words")
        pr = [x.strip() for x in r['props'].split(',')]
        if len(pr) != 4: bad.append(f'{w}: {len(pr)} props')
        bad += [f'{w}: prop not in the art prompt: {x}' for x in pr if x.lower() not in low]
        bad += [f'{w}: mood word not in the art prompt: {x}' for x in re.findall(r'[a-z-]{4,}', r['mood'].lower()) if x[:4] not in low]
        sp = {x for x in re.findall(r'[a-z]{4,}', r['space'].lower())} - {'open', 'back', 'with', 'from', 'under', 'inside', 'into', 'both', 'sides', 'along', 'going', 'their', 'onto', 'seen'}; first = low.split(':')[0]
        if len(m := [x for x in sp if x[:4] not in first]) > len(sp)/2: bad.append(f'{w}: the art prompt does not open with the space, misses {m}')
        if [p[0] for p in P] != list(range(1, (4 if r['b'] == 'Prison' else 5)+1)) or not all(8 <= p[1] <= 92 for p in P) or not {p[2] for p in P} <= set(DE) or {p[3] for p in P} != {'left', 'right'} or any(abs(a[1]-c[1]) < 14 and a[2] == c[2] for a in P for c in P if a[0] < c[0]): bad.append(f'{w}: places')
        if r['b'] in ('Prison', 'Dormitory') and not (re.search(r'\bfour\b[^.]*\b(beds|bunks)\b|\btwo\b[^.]*\bdouble bunks\b', low) and re.search(r'\bfour\b|two .*double bunks', r['concept'].lower())): bad.append(f'{w}: it houses four, say four beds')
        if re.search(r'\b(sun|sunny|rain|evening|morning|night|noon|spring|summer|autumn|winter)\b', r['mood'].lower()): bad.append(f'{w}: hour or weather in the mood')
        up = r['v'] == 'above'; al = ' '.join([low, r['concept'].lower(), r['space'].lower(), r['props'].lower()])
        if m := re.findall(r"\b(clocks?|playing cards|portraits?|mirrors?|dress forms?|curtains?|ceiling|vault(?:ed)?|domed?|upstairs|second storey|balustrade above|gold|gilded|marble floor|emerald|mithril)\b", al): bad.append(f'{w}: not allowed: {m}')
        if not up and r['back'] != 'sea' and (m := re.findall(r'\b(windows?|daylight|sunlight|skylight|sky|field|meadow)\b', al)): bad.append(f'{w}: underground, but {m}')
        if any(p[0] < q[0] and p[2] != q[2] and abs(p[1]-q[1]) < 8 and abs(DE.index(p[2])-DE.index(q[2])) == 1 for p in P for q in P): bad.append(f'{w}: two people on one spot')
        if up and r['back'] not in ('land', 'road') and (m := re.findall(r'\b(lawn|pond|hill|meadow|cave|dug|earth floor|packed earth|tower top|roof garden|cellar|rock walls?)\b', al)): bad.append(f'{w}: above the ground, but {m}')
        if r['back'] == 'railing' and not re.search(r'\b(open|balcony|platform)\b', low): bad.append(f'{w}: an open yard that does not say so')
        if 'front' in r and r['b'] != 'Prison' and r['special'] == '-': bad.append(f'{w}: who stands behind the front piece?')
    ws = lambda r: {x for x in re.findall(r'[a-z]{4,}', r['space'].lower())} - STOP
    for i, a in enumerate(R):
        for c in R[:i]:
            if a['b'] == c['b'] == 'Prison': continue   # every cell is seen through its bars
            A, C = ws(a), ws(c); n = len(A & C)
            if n >= 4 and n/min(len(A), len(C)) >= .67: bad.append(f"spaces alike: {a['b']} {a['tier']} {a['v']} \"{a['space']}\" / {c['b']} {c['tier']} {c['v']} \"{c['space']}\"")
    sp = [r['space'] for r in R]; bad += [f'space twice: {x}' for x in set(sp) if sp.count(x) > 1]; la = [tuple(sorted(p[1:3] for p in places(r))) for r in R]; bad += [f'same arrangement twice: {x}' for x in set(la) if la.count(x) > 1]
    return bad
def prompt(r):   # (whose words, text)
    n = {4: 'four', 5: 'five'}[len(places(r))]
    return [('fixed', 'Scenery for a medieval fantasy game seen from the side, 3072 × 2048 pixels (3:2)' + ('.' if r['back'] == 'land' else '; the place is open towards us, as if its front wall were taken away.')),
      ('ai', re.sub(',? seen through its bars', '', r['art'])), ('fixed', 'Make it richly detailed and full of things that belong there; the things named are only a few of them.' if r['b'] != 'Prison' else 'Make it richly detailed: worn walls and floor, and hardly anything else: only what is named here, and a bowl, a spoon or a folded shirt beside a bed. Four people sleep here, each in a bed of their own: four beds in all.'),
      ('fixed', f'The attached picture only shows how big our people are, and roughly where {n} of them will stand later. '), ('ai', '' if r['special'] == '-' else r['special'] + (f" {r['front']} belongs to the room: paint it, between us and them." if 'front' in r else '') + ' '),
      ('fixed', f'Build the place to their size; furniture and things may stand right behind and beside them. Leave the {n} out, with everything they hold or work at. ' + (r['guests'] or 'Nobody is in the picture.')),
      ('fixed', '\n'.join(ST[k] if k != 'chars' else CHARS for k in ('rendering', *(['chars'] if r['guests'] else []), 'setting', 'lighting', 'constraints'))), ('fixed', 'Bright, vibrant and clearly lit. ' + (BACK[r['back']] if r['b'] == 'Prison' else BACK[r['back']].replace('runs level to the bottom edge', ENTER)).replace('place. The field', 'place, behind the glass too. The field' if 'glass' in r['art'] else 'place. The field'))]
def text(r): p = prompt(r); return '\n\n'.join([p[0][1], p[1][1], p[2][1], p[3][1] + p[4][1] + p[5][1], p[6][1], p[7][1]]) + '\n'
def page():   # the Rooms tab: every building, one shown at a time; the shared lines are kept once
    R = load(); info, kind, order = {}, None, []
    for l in open(H + '/tiers.txt'):
        if l.startswith('== '): kind = l[3:].strip()
        elif l.startswith('= '):
            b, x = [y.strip() for y in l[2:].split('>', 1)]; n, what, where, front, bg = [y.strip() for y in x.split('|')]; info[b] = (kind, n, what, where, front, bg); order.append(b)
    W = {'ground': 'Ground floor only.', 'below': 'Underground only.', 'any': 'Any floor above the ground, and underground.', 'open': 'A balcony on the upper floors, and underground.'}
    MORE = {'Prison': ' Four thralls sleep here: four beds at every tier.', 'Dormitory': ' Four mercs sleep here: four beds at every tier. The Maid, place 1, only works here.'}
    fixed, B = [], []
    def ix(t):
        if t not in fixed: fixed.append(t)
        return fixed.index(t)
    for b in order:
        L = [r for r in R if r['b'] == b]
        if not L: continue
        k, n, what, where, front, bg = info[b]
        B.append(dict(kind=k, name=n, about=f"{what} {W[where]}{MORE.get(b, '')}" + (f' In front of people: {front}.' if front != '-' else '') + (f' In the background: {bg}.' if bg != '-' else ''), rows=[dict(t=r['tier'], v=r['v'], n=r['name'], s=r['space'][0].upper() + r['space'][1:] + '.', c=r['concept'], m=r['mood'], p=r['props'][0].upper() + r['props'][1:] + '.', x='; '.join(f'{i} at {a}, {d}, faces {f}' for i, a, d, f in places(r)) + '.', a=r['art'], z='' if r['special'] == '-' else r['special'], f=r.get('front', ''), full=[ix(t) if w == 'fixed' else t for w, t in prompt(r)]) for r in L]))
    return json.dumps(dict(fixed=fixed, b=B), ensure_ascii=False).replace('</', '<\\/')
if __name__ == '__main__':
    R = load(); bad = check(R)
    if bad: sys.exit('\n'.join(bad))
    D = H + '/raw/concepts/prompts2'; os.makedirs(D, exist_ok=True)
    for r in R: open(f"{D}/{re.sub('[^a-z]+', '-', r['name'].lower())}{'-below' if r['v'] == 'underground' else ''}.txt", 'w').write(text(r))
    L = [len(text(r).split()) for r in R]; print(len(R), 'rooms pass;', min(L), 'to', max(L), 'words a prompt, art', min(len(r['art'].split()) for r in R), 'to', max(len(r['art'].split()) for r in R))
