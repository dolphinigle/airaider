"""E-0646: the fourteen v6 poses of the whole unit table, in two passes (E-0644): concepts, then the lines the painter draws from.
  RUN=1 python3 -B table.py concept|art [N workers] [table-kind regex]   every batch not yet written -> concept|art/<table>-<kind>/<batch>.json
  python3 -B table.py pilot concept|art|prompts | draw N                 the sheets of PILOT
  python3 -B table.py merge                                              -> table/<table>.json, one object an id
  python3 -B table.py new ID..                                           both passes for people added later
  python3 -B table.py state"""
import collections, concurrent.futures as cf, functools, glob, json, os, random, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{HERE}/../E-0{n}-*')[0]; sys.path.insert(0, X(640)); import poses as Q; sys.path.insert(0, X(758)); import pose_sounds as PS
W = '/mnt/work/airaider-splash/pages/pose6'; S = Q.S; P = Q.P; Q.W = W; Q.HERE = HERE; Q.ROWS = [[216, 212, 230, 310, 288], [216, 212, 244, 292, 292], [240, 240, 300, 482]]   # layout 2 (the designer, 2026-12-24): surprised in the top row, talk in the middle, celebrate wider
J = lambda f: json.load(open(f)); POOL = HERE + '/pool/'; read = lambda f: open(f'{HERE}/{f}').read()
C = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'work', 'walk', 'blow']
F = ['who', 'idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'torn', 'celebrate', 'a', 'b', 'other', 'windup', 'attack', 'carry', 'swing', 'grip']; LINES = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'a', 'b', 'windup', 'attack']
HEAD = 'You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each character is fixed: the row says who they are, the splash how they look and what they wear and carry. Each gets a sheet of small game sprites, turned to the right.\n\n'
import importlib.util
def BUILD():
    s = open(HERE + '/grow.py').read(); i = s.index('BUILD = {'); d = {}; exec(s[i:s.index('\ndef work')], d); return d['BUILD']
BUILD = {k: (v[0], {'mage': 'makes magic goods: charged crystals, potions, enchanted things', 'priest': 'carves and blesses wooden charms and tends the shrine', 'punisher': 'keeps the thralls locked in the pillories meek, sternly, never bloodily', 'overseer': 'watches over the thralls at work from the top of a stone tower', 'gladiator': 'fights for the crowd; the foe, when there is one, is somebody else at the work', 'marksman': 'shoots and throws for the gentry'}[k]) for k, v in BUILD().items()}   # the pool deals the movements; a list here would be copied
# a fighter's work is their skill's building (D-1103 pt 2183); combat thralls: Claude's reading, to be confirmed
PLACE = {('merc', 'Magic'): 'mage', ('merc', 'Spirit'): 'priest', ('merc', 'Melee'): 'punisher', ('merc', 'Ranged'): 'overseer', ('thrall', 'Magic'): 'mage', ('thrall', 'Spirit'): 'priest', ('thrall', 'Melee'): 'gladiator', ('thrall', 'Ranged'): 'marksman'}
def skill(r):
    m = re.search(r'\b(Melee|Ranged|Magic|Spirit)\b', r['job']); return m.group(1) if m and '(work skill)' not in r['job'] else ''
@functools.lru_cache(None)
def table(t):
    """every row of a race and gender with its splash line"""
    R = {x['id']: x for f in sorted(glob.glob(X(564) + f'/tables/{t}/rows/*.json')) for x in J(f)}; L = {}
    for k in ('merc', 'thrall'):
        d = (X(614) if k == 'merc' else X(619)) + '/batches' if t == 'wolfkin-man' else f'{X(620)}/{t}-{k}/batches'
        for f in glob.glob(d + '/*.json'): L.update({x['id']: x for x in J(f)})
    return R, L
TABLES = sorted(os.path.basename(os.path.dirname(d)) for d in glob.glob(X(564) + '/tables/*/rows'))
def get(s): t, i = s.split('/'); R, L = table(t); return R[i], L[i]
def trade(r):
    k = skill(r); return PLACE[r['kind'], k] if k else re.sub('^thrall-', '', r['group']).replace('-', ' ')
def job(r): k = trade(r); return f'{BUILD[k][0]}' if k in BUILD else r['work']
def batches(t, kind):
    """two jobs side by side: the same trade must not make the same picture, and neither must two strangers"""
    G = collections.defaultdict(list); R, L = table(t)
    for i, r in R.items():
        if r['kind'] == kind: assert i in L, (t, i); G[r['group']].append(f'{t}/{i}')
    g = sorted(G); random.Random(t + kind).shuffle(g); g.sort(key=lambda x: bool(skill(R[G[x][0].split('/')[1]])))
    B = []
    for x in g:
        if B and len(B[-1]) + len(G[x]) <= 10 and len({get(s)[0]['group'] for s in B[-1]}) < 2: B[-1] += G[x]
        else: B.append(list(G[x]))
    return B
FAM = lambda r: {'Magic': ['Magic'], 'Spirit': ['Magic', 'Claws, fists and odd things'], 'Ranged': ['Shots and throws'], 'Melee': ['Blades, axes and hammers'], '': ['Claws, fists and odd things']}[skill(r)] if r['group'] not in ('polearm', 'unarmed', 'melee-natural-or-beast', 'melee-unorthodox') else (['Long weapons'] if r['group'] == 'polearm' else ['Claws, fists and odd things'])
def ideas(ids, k=8):
    r = random.Random(ids[0] + str(len(ids))); R = [get(s)[0] for s in ids]; o = ''
    for f in C[:8]: o += f'\n\n{f.upper()}:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(J(POOL + f + '.json'), k))
    T = J(POOL + 'work.json'); o += '\n\nWORK, start / finish:'
    for t in sorted({trade(x) for x in R}): o += (f'\n{BUILD[t][0]}: {BUILD[t][1]}.' if t in BUILD else f'\n{t}:') + ''.join(f"\n- {x['a']} / {x['b']}" for x in r.sample(T[t], 7))
    B = J(POOL + 'blows.json'); fam = sorted({f for x in R for f in FAM(x)}); return o + '\n\nBLOW:\n' + '\n'.join(f"- {x['windup']} / {x['attack']}" for f in fam for x in r.sample(B[f], 14 // len(fam)))
def row(s, **k):
    r, l = get(s); return json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': job(r), 'splash': {'pose': l['pose'], 'faces': l['faces'], 'look': l['look'], 'out': S.BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}, **k}, ensure_ascii=False)
BAD = re.compile(r'crotch|bulge|genital|nipple|naked|\bchild(ren)?\b(?! ?like)|\bboy\b|\bgirl\b', re.I); n = lambda s: len(s.split())
YOUNG = re.compile(r'\b(child(ren)?|kids?|bab(y|ies)|toddlers?|orphans?|boys?|girls?|schoolboys?|urchins?|infants?)\b(?! ?(goat|lamb))', re.I)
def check(x, keys):
    if keys is C: return (['adults only at work'] if YOUNG.search(x.get('work', '')) else []) + [f for f in C if not 2 <= n(x.get(f, '')) <= (14 if f == 'walk' else 11)] + [f for f in C if BAD.search(x.get(f, '')) and 'child' not in x[f].lower()]
    b = (['adults only'] if YOUNG.search(x.get('other', '')) else []) + [f for f in F if f != 'other' and not x.get(f)] + [f for f in LINES if not 5 <= n(x.get(f, '')) <= 20] + [f for f in F if re.search(r'crotch|bulge|genital|nipple|naked', str(x.get(f, '')), re.I)]
    return b + (['swing'] if x.get('swing') not in ('left', 'right', 'both', 'none') else []) + (['grip'] if x.get('grip') not in GRIP else []) + ([] if 'other' in x else ['other'])
def ask(system, rows, ids, keys, name):
    snd = keys is F; msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in keys) + (', "sounds"' if snd else '') + '}.'
    def go():
        r = P.lastjson(P.ask(system, msg, effort='low', writes=False)[0], len(ids)); [x.update(id=i) for x, i in zip(r, ids) if i.endswith('/' + x['id'])]; assert [x['id'] for x in r] == ids, 'ids'
        bad = [(x['id'], b) for x in r if (b := check(x, keys))]; assert not bad, bad[:3]; assert not snd or all(PS.FIELDS <= set(x.get('sounds') or {}) for x in r), 'sounds missing'; return [{'id': x['id'], **{f: x[f].strip() for f in keys}, **({'sounds': sounds(x)} if snd else {})} for x in r]
    return P.tries(go, name)
def sounds(x):
    """the poser picks the sounds in the same answer (D-1103 pts 3920, 3934); code turns every name into a listed one (E-0758 pose_sounds.py)"""
    s, mended = PS.check(x['sounds'], skill(get(x['id'])[0])); mended and print('  sounds', x['id'], mended, flush=True); return s
def write(which, ids, name):
    if which == 'concept': return ask(HEAD + read('concept.md') + ideas(ids), [row(s) for s in ids], ids, C, name)
    K = concepts(); return ask(HEAD + read('art.md') + '\n\n' + PS.PART, [row(s, ideas={c: K[s][c] for c in C}) for s in ids], ids, F, name)
def concepts():
    """the pilot's eighteen keep the ideas they were drawn with"""
    return {x['id']: x for f in sorted(glob.glob(HERE + '/concept/*/*.json')) + sorted(glob.glob(HERE + '/fix/*.json')) + glob.glob(HERE + '/pilot/concept.json') for x in J(f)}
def jobs(which, rx):
    for t in TABLES:
        for k in ('merc', 'thrall'):
            if re.search(rx, f'{t}-{k}'):
                B = batches(t, k); B = [b[i:i + 5] for b in B for i in range(0, len(b), 5)] if which == 'art' else B
                for i, b in enumerate(B): yield f'{HERE}/{which}/{t}-{k}/{i:02}.json', b
def bulk(which):
    N = int(sys.argv[2]) if len(sys.argv) > 2 else 5; A = list(jobs(which, sys.argv[3] if len(sys.argv) > 3 else '')); T = [(f, b) for f, b in A if not os.path.exists(f)]; random.Random(1).shuffle(T) if N > 1 else 0; print(len(A), 'batches,', len(T), 'to write', flush=True)
    def one(z):
        f, b = z
        if os.path.exists(HERE + '/STOP'): return
        try: r = write(which, b, '/'.join(f.split('/')[-2:]))
        except SystemExit as e: print('GAVE UP', e, flush=True); return
        os.makedirs(os.path.dirname(f), exist_ok=True); json.dump(r, open(f + '.tmp', 'w'), indent=1, ensure_ascii=False); os.replace(f + '.tmp', f)
    with cf.ThreadPoolExecutor(N) as ex: list(ex.map(one, T))
    print('END', time.strftime('%H:%M'), sum(os.path.exists(f) for f, _ in A), 'of', len(A), flush=True)
GRIP = {'right hand': 'the weapon is in the near hand', 'left hand': 'the weapon is in the far hand', 'both hands': 'both hands on the weapon, the near hand lower on the grip', 'one weapon in each hand': 'one weapon in each hand'}
def walk(x):
    h = 'her' if '-woman/' in x['id'] else 'his'; c = Q.dot(x['carry']); a, b = {'left': ('Left arm forward. ', 'Left arm back. '), 'right': ('Right arm back. ', 'Right arm forward. '), 'both': ('Left arm forward. ', 'Right arm forward. '), 'none': ('', '')}[x['swing']]
    return f'Walking to the right, RIGHT LEG FORWARD. Body turned a little toward us, we see some of {h} chest. {a}{c}\n12. Walking to the right, LEFT LEG FORWARD. Body turned a little away from us, we see some of {h} back. {b}{c}'
def under(i):
    """the beast men are furred or scaled all over; without this the painter put human skin under the torn clothes (the designer, 2026-12-24)"""
    k = {'wolfkin-man': 'fur', 'catkin-man': 'fur', 'dragonkin-man': 'scales'}.get(i.split('/')[0]); return f' His whole body is covered in {k}: where the clothes are torn, the same {k} as on his arms {"shows" if k == "fur" else "show"}.' if k else ''
def text(x):
    D = Q.dot; g = 'woman' if '-woman/' in x['id'] else 'man'; sil = f" The {x['other']} is there in both work pictures, 9 and 10, as a flat dark silhouette without a face, a grown adult {g}." if x['other'] else ''
    torn = f"Struck by a blow and shocked, clothes torn. {D(x['surprised'])} Torn, plain to see: {x['torn'].strip().rstrip('.')}.{under(x['id'])}" if x['torn'].strip() else f"Struck by a blow and shocked. {D(x['surprised'])}"   # an empty "torn" keeps the clothes whole
    return f'''Draw a 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): fourteen full-body pictures of one adult. Input 1 is the layout: keep its thin cyan lines and cells exactly, and put the character, at the same height, in place of the placeholder figures. Input 2 is the splash of the character: take the face, hair, build, colours, clothes and gear from it and leave its scenery out.
{S.STYLE['proportions']} {S.STYLE['rendering']}
The character: adult {x['who'].strip().rstrip('.')}.
Top row, pictures 1 to 5, one in each cell.
1. Idle. {D(x['idle'])}
2. Sad. {D(x['sad'])}
3. At leisure. {D(x['leisure'])}
4. Resting. {D(x['rest'])}
5. {torn}
Middle row, pictures 6 to 10, one in each cell.
6. Angry. {D(x['angry'])}
7. Talking. {D(x['talk'])}
8. Celebrating. {D(x['celebrate'])}
9. At work, the movement starts. {D(x['a'])}
10. At work, the same movement finished. {D(x['b'])}
In both work pictures the thing they work on, and anybody else, is small enough to be seen whole, with free magenta to its left and right.
Bottom row, pictures 11 to 14, one in each cell.
11. {walk(x)}
13. The wind-up. {D(x['windup'])}
14. The attack, the same blow landing, reaching to the right through its wide cell. {D(x['attack'])} In the wind-up and in the attack alike: {GRIP[x['grip']]}.
In every picture the face, the size, the clothes and the weapon stay the same, the clothes as open or as closed as in the splash{'; only the shocked picture has them torn' if x['torn'].strip() else ''}. The character is turned to the right in three-quarter view; the two walking pictures turn as written there.{sil}
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure, and every thing and person with it, is drawn whole and small enough to stand inside its own cell with free magenta on all sides.
Effects: none, no lines, marks, letters or sparkles; the game adds them later.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
'''
def pilot(which):
    os.makedirs(HERE + '/pilot', exist_ok=True); U = J(HERE + '/pilot/units.json'); B = [U[i:i + (9 if which == 'concept' else 6)] for i in range(0, len(U), 9 if which == 'concept' else 6)]
    if which == 'prompts': return prompts()
    with cf.ThreadPoolExecutor(3) as ex: r = [x for y in ex.map(lambda b: write(which, b, f'{which} {b[0]}'), B) for x in y]
    json.dump(r, open(f'{HERE}/pilot/{which}.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: a = get(x['id'])[0]; print('\n' + x['id'], '|', a['name'], '|', a['twist'], '|', job(a), *[f'\n  {k}: {x[k]}' for k in (C if which == 'concept' else F)])
def retest(ids, tag='new-'):
    """whole sheets again with today's art brief and fixed text: new- in front of the name"""
    r = write('art', ids, 'retest'); O = {x['id']: x for f in ('art', 'art-new') if os.path.exists(f'{HERE}/pilot/{f}.json') for x in J(f'{HERE}/pilot/{f}.json')} | {x['id']: x for x in r}; json.dump(list(O.values()), open(HERE + '/pilot/art-new.json', 'w'), indent=1, ensure_ascii=False); D = {}
    for x in r: m = Q.Q8(x['id']); D[tag + m] = [f'{W}/in/template.png', f'{W}/raw/inputs/{m}.png']; open(f'{HERE}/prompts/{tag}{m}.txt', 'w').write(text(x)); print(x['id'], *[f'\n  {k}: {x[k]}' for k in LINES])
    json.dump(D, open(W + '/jobs.json', 'w'), indent=1)
def layout():
    """E-0640's layout, but the wide rest cell holds one wide curled shape: with a slim figure there the painter fitted two people, or a sixth column"""
    from PIL import Image, ImageDraw
    os.makedirs(W + '/in', exist_ok=True); Q.template(); f = W + '/in/template.png'; im = Image.open(f).convert('RGB'); x0 = 216 + 6 + 216 + 6; fig = im.crop((x0 + 2, 0, x0 + 228, 330)); d = ImageDraw.Draw(im); X0 = x0 + 230 + 6; d.rectangle((X0, 0, X0 + 329, 332), fill='#ff00ff')
    import numpy as np
    a = np.array(fig).astype(int); b = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)); ys, xs = np.where(b); m = fig.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); h = m.height; w = 250; m = m.resize((w, round(h * .72)), Image.LANCZOS); q = np.array(m); mg = (q[..., 0] > 170) & (q[..., 1] < 110) & (q[..., 2] > 170); im.paste(m, (X0 + (330 - w) // 2, 316 - m.height), Image.fromarray((~mg * 255).astype('uint8'))); im.save(W + '/in/template.png')
def prompts():
    os.makedirs(HERE + '/prompts', exist_ok=True); os.makedirs(W + '/in', exist_ok=True); Q.template(); S.HERE = W; D = {}
    for x in J(HERE + '/pilot/art.json'): s = x['id']; m = Q.Q8(s); S.cut(s); D[m] = [f'{W}/in/template.png', f'{W}/raw/inputs/{m}.png']; open(f'{HERE}/prompts/{m}.txt', 'w').write(text(x))
    json.dump(D, open(W + '/jobs.json', 'w'), indent=1); print(len(D), 'prompts', [n(open(f'{HERE}/prompts/{m}.txt').read()) for m in D])
def new(ids):
    """people added to the unit table later: both passes, up to nine a call -> concept/new, art/new"""
    for w in ('concept', 'art'):
        os.makedirs(f'{HERE}/{w}/new', exist_ok=True)
        for i in range(0, len(ids), 9): b = ids[i:i + 9]; f = f"{HERE}/{w}/new/{b[0].replace('/', '--')}.json"; os.path.exists(f) or json.dump(write(w, b, f'{w} {b[0]}'), open(f, 'w'), indent=1, ensure_ascii=False)
def merge():
    A = {x['id']: x for f in sorted(glob.glob(HERE + '/art/*/*.json')) + [HERE + '/pilot/art.json', HERE + '/pilot/art-new.json'] for x in J(f)}; K = concepts()   # the pilot's people keep the lines they were drawn with
    for i, d in (J(HERE + '/mend.json') if os.path.exists(HERE + '/mend.json') else {}).items(): A[i].update(d)   # final.py
    for f in sorted(glob.glob(HERE + '/work/*.json')):   # work.py: one movement, a second person only where the job needs one
        for x in J(f): K[x['id']]['work'] = x['work']; A[x['id']].update({k: x[k] for k in ('a', 'b', 'other')})
    Z = J(HERE + '/mended.json') if os.path.exists(HERE + '/mended.json') else {'art': {}, 'concept': {}}   # E-0710: the cast mended, over everything before it
    for i, d in Z['art'].items(): A[i].update(d)
    for i, d in Z['concept'].items(): K[i].update(d)
    os.makedirs(HERE + '/table', exist_ok=True)
    for t in TABLES: r = [{'id': i, 'concept': {c: K[s][c] for c in C}, **({'art': {f: A[s][f] for f in F}} if s in A else {}), **({'sounds': A[s]['sounds']} if 'sounds' in A.get(s, {}) else {})} for i in table(t)[0] if (s := f'{t}/{i}') in K]; json.dump(r, open(f'{HERE}/table/{t}.json', 'w'), indent=1, ensure_ascii=False); print(t, len(r), sum('art' in x for x in r))
def state():
    for w in ('concept', 'art'): A = [f for f, _ in jobs(w, '')]; print(w, sum(map(os.path.exists, A)), 'of', len(A), 'batches')
if __name__ == '__main__':
    a = sys.argv[1]
    if a in ('concept', 'art'): bulk(a)
    else: {'pilot': lambda: pilot(sys.argv[2]), 'retest': lambda: retest(sys.argv[2:]), 'draw': lambda: Q.draw(int(sys.argv[2])), 'merge': merge, 'new': lambda: new(sys.argv[2:]), 'state': state}[a]()
