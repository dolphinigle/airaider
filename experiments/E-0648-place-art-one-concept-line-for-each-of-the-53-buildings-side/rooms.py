"""rooms.txt (tables 2 and 3) -> checks, the entire prompts in raw/concepts/prompts/<name>[-below].txt, and html() for the page. The AI wrote every word about the room; the lines here are the same for all rooms with the same back."""
import html as X, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); ST = json.load(open(H + '/../../v5/src/unitart/illustration-style.json'))
DE = ('front', 'a bit back', 'far back', 'up at the back')
MAG = 'flat, even magenta, #FF00FF'; TALL = 'The floor runs level to the bottom edge; the walls run up out of the top edge.'
BACK = {'windows': f'Wherever the outdoors would show through a window or an opening, paint {MAG}, instead. {TALL}',
 'railing': f'The sky and all the land beyond the balcony are gone: {MAG}, fills their whole place. The floor runs level to the bottom edge.',
 'land': f'The sky and the far land beyond its own field are gone: {MAG}, fills their whole place. The field itself stays. The ground runs level to the bottom edge.',
 'road': f'The sky and all the land beyond the gate are gone: {MAG}, fills their whole place. {TALL}', 'sea': TALL, 'rock': f'There are no windows and no daylight. {TALL}'}
# a front piece: drawn with the room, then lifted out alone by a second call (E-0664's bars), and laid over the people
BARS = '{} are the very front of the picture and stand before our {} people: one row across the whole width, from the top edge down to the floor, slim and set far apart, with a closed barred door in the middle.'
LIFT = 'The attached picture is a prison cell of a side-view game. Draw one layer of it alone: only the bars across its front, with their rails, their door and its lock, in exactly the same place, size and look, in the same frame. Everything else, between the bars too, is one flat, even magenta, #FF00FF, with no floor, wall or shadow.'
def load():
    R, b, back = [], None, None
    for l in open(H + '/rooms.txt'):
        l = l.strip()
        if not l or l[0] == '#': continue
        if l[0] == '=': b, back = [x.strip() for x in l[1:].split('|')]
        elif l[0] == '-': t, v, n = [x.strip() for x in l[1:].split('|')]; R.append(dict(b=b, tier=int(t), v=v, name=n, back='rock' if v == 'underground' and back != 'sea' else back))
        else: k, x = l.split(':', 1); R[-1][k] = x.strip()
    return R
def places(r):
    o = []
    for p in r['places'].split(';'):
        m = re.fullmatch(r'(\d) (\d+) (.+) (left|right)', p.strip()); o.append((int(m[1]), int(m[2]), m[3], m[4]))
    return o
FRONT = {l[2:].split('>')[0].strip(): l.split('|')[3].strip() for l in open(H + '/tiers.txt') if l.startswith('= ') and l.split('|')[3].strip() != '-'}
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
        if ('front' in r) != (r['b'] in FRONT): bad.append(f'{w}: front piece')
        low = r['art'].lower(); P = places(r)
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
    sp = [r['space'] for r in R]; bad += [f'space twice: {x}' for x in set(sp) if sp.count(x) > 1]; la = [tuple(sorted(p[1:3] for p in places(r))) for r in R]; bad += [f'same arrangement twice: {x}' for x in set(la) if la.count(x) > 1]
    return bad
def prompt(r):   # (whose words, text)
    n = {4: 'four', 5: 'five'}[len(places(r))]
    return [('fixed', 'Scenery for a medieval fantasy game seen from the side, 3072 × 2048 pixels (3:2)' + ('.' if r['back'] == 'land' or 'front' in r else '; the place is open towards us, as if its front wall were taken away.')),
      ('ai', r['art'] + ('\n\n' + BARS.format(r['front'], n) if 'front' in r else '')), ('fixed', 'Make it richly detailed and full of things that belong there; the things named are only a few of them.'),
      ('fixed', f'The attached picture only shows how big our people are, and roughly where {n} of them will stand later. '), ('ai', '' if r['special'] == '-' else r['special'] + ' '),
      ('fixed', f'Build the place to their size; furniture and things may stand right behind and beside them. Leave the {n} out, with everything they hold or work at. Nobody is in the picture.'),
      ('fixed', '\n'.join(ST[k] for k in ('rendering', 'setting', 'lighting', 'constraints'))), ('fixed', 'Bright, vibrant and clearly lit. ' + BACK[r['back']].replace('place. The field', 'place, behind the glass too. The field' if 'glass' in r['art'] else 'place. The field'))]
def text(r): p = prompt(r); return '\n\n'.join([p[0][1], p[1][1], p[2][1], p[3][1] + p[4][1] + p[5][1], p[6][1], p[7][1]]) + '\n'
def page():
    e, o = X.escape, ''; R = load(); T = {'Farm': 'Ground floor only, with its own land', 'Port': 'Underground only, open to the sea', 'Captive Yard': 'Upper floors as a balcony, and underground', 'Dormitory': 'Upper floors shown here. Four mercs sleep here, so four beds at every tier. The Maid works here, place 1', 'Prison': 'Four thralls sleep here, so four beds at every tier. Upper floors shown here. Underground it is the same cell with rock instead of windows. The bars are the front layer: the room first, then our thralls, then the bars over them'}
    for b in dict.fromkeys(r['b'] for r in R):
        for v in dict.fromkeys(r['v'] for r in R if r['b'] == b):
            two = len({r['v'] for r in R if r['b'] == b}) > 1
            o += f'<section><h2>{e(b)}{(", upper floors" if v == "above" else ", underground") if two else ""}</h2><p>{T[b]}.</p><ol class="r2">'
            for r in R:
                if r['b'] != b or r['v'] != v: continue
                full = '<p>' + e(text(r)).replace(e(r['art']), f"<mark>{e(r['art'])}</mark>").replace(e(r['special']) if r['special'] != '-' else '\0', f"<mark>{e(r['special'])}</mark>").replace('\n\n', '</p><p>').replace('\n', '<br>') + '</p>'
                pl = '; '.join(f'{n} at {a}, {d}, faces {f}' for n, a, d, f in places(r))
                o += f"<li class=t{r['tier']}><h3>{r['tier']}. {e(r['name'])}</h3><h4>Space</h4><p class=c>{e(r['space'][0].upper() + r['space'][1:])}.</p><h4>Concept</h4><p>{e(r['concept'])}</p><h4>Mood</h4><p>{e(r['mood'])}</p><h4>Extra props</h4><p>{e(r['props'][0].upper() + r['props'][1:])}.</p><h4>Rough places</h4><p>{e(pl)}.</p>" + (f"<h4>In front of people</h4><p>{e(r['front'])}.</p>" if 'front' in r else '') + f"<h4>Art prompt</h4><p class=art>{e(r['art'])}" + ('' if r['special'] == '-' else f" <b>Special place:</b> {e(r['special'])}") + f'</p><details><summary>Everything the painter gets</summary>{full}</details></li>'
            o += '</ol></section>'
    return o
if __name__ == '__main__':
    R = load(); bad = check(R)
    if bad: sys.exit('\n'.join(bad))
    D = H + '/raw/concepts/prompts2'; os.makedirs(D, exist_ok=True)
    for r in R: open(f"{D}/{re.sub('[^a-z]+', '-', r['name'].lower())}{'-below' if r['v'] == 'underground' else ''}.txt", 'w').write(text(r))
    L = [len(text(r).split()) for r in R]; print(len(R), 'rooms pass;', min(L), 'to', max(L), 'words a prompt, art', min(len(r['art'].split()) for r in R), 'to', max(len(r['art'].split()) for r in R))
