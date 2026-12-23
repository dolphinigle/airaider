"""E-0644: the fourteen v6 poses written in two passes (concept, then art), drawn as whole sheets.  python3 -B two.py concept | art | prompts | draw N"""
import glob, json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{HERE}/../E-0{n}-*')[0]; sys.path.insert(0, X(640)); import poses as Q
W = '/mnt/work/airaider-splash/pages/pose5'; S = Q.S; P = Q.P; Q.W = W; Q.HERE = HERE; os.makedirs(W + '/in', exist_ok=True); J = lambda f: json.load(open(f)); POOL = X(639) + '/pool/'
UNITS = ['elf-woman/doctor-4', 'easterner-man/two-handed-heavy-2', 'dragonkin-woman/ranged-unorthodox-4', 'northerner-man/negotiation-3', 'wolfkin-man/thrall-artistry-4', 'orc-woman/thrall-crafting-2']
WORK = {'easterner-man/two-handed-heavy-2': 'Intimidation: Punisher at the Pillory Hall, locks prisoners in the pillories and keeps them meek', 'dragonkin-woman/ranged-unorthodox-4': 'Overseer: keeps watch over the thralls from the top of the stone Watchtower'}   # point 2183
C = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'work', 'walk', 'blow']; F = ['who', 'idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'torn', 'celebrate', 'a', 'b', 'other', 'windup', 'attack', 'carry', 'swing', 'grip']
HEAD = 'You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each character is fixed: the row says who they are, the splash how they look and what they wear and carry. Each gets a sheet of small game sprites, turned to the right.\n\n'
def ideas(k=12):
    r = random.Random('E-0644'); o = ''
    for f in C[:8]: o += f'\n\n{f.upper()}:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(J(POOL + f + '.json'), k))
    T = J(POOL + 'work.json'); jobs = [t for t in T if any(S.unit(s)[0]['work'].split(':')[0].strip().lower() == t for s in UNITS if s not in WORK)] + ['intimidation']
    o += '\n\nWORK, start / finish:\n' + '\n'.join(f"- {t}: {x['a']} / {x['b']}" for t in jobs for x in r.sample(T[t], 4))
    return o + '\n\nBLOW:\n' + '\n'.join(f"- {x['windup']} / {x['attack']}" for L in J(POOL + 'blows.json').values() for x in r.sample(L, 4))
def row(s, **k):
    r, l = S.unit(s); return json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': WORK.get(s, r['work']), 'splash': {'pose': l['pose'], 'faces': l['faces'], 'look': l['look'], 'out': S.BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}, **k}, ensure_ascii=False)
def ask(system, rows, keys, name):
    open(f'{HERE}/sent-{name}.txt', 'w').write(system + '\n\n=====\n\n' + '\n'.join(rows)); msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in keys) + '}.'
    def go():
        r = P.lastjson(P.ask(system, msg, effort='low', writes=False)[0], len(UNITS)); assert [x['id'] for x in r] == UNITS
        for x in r: assert all(x.get(f) for f in keys if f != 'other') and set(keys) <= set(x) and not re.search(r'crotch|bulge|genital', json.dumps(x), re.I), x['id']
        return r
    r = P.tries(go, name); json.dump(r, open(f'{HERE}/{name}.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print(x['id'], *[f'\n  {k}: {x[k]}' for k in keys])
def concept(): ask(HEAD + open(HERE + '/concept.md').read() + ideas(), [row(s) for s in UNITS], C, 'concept')
def art(): K = {x['id']: x for x in J(HERE + '/concept.json')}; ask(HEAD + open(HERE + '/art.md').read(), [row(s, ideas={c: K[s][c] for c in C}) for s in UNITS], F, 'art')
def walk(x):
    h = 'her' if '-woman/' in x['id'] else 'his'; c = Q.dot(x['carry']); a, b = {'left': ('Left arm forward. ', 'Left arm back. '), 'right': ('Right arm back. ', 'Right arm forward. '), 'both': ('Left arm forward. ', 'Right arm forward. '), 'none': ('', '')}[x['swing']]
    return f'Walking to the right, RIGHT LEG FORWARD. Body turned a little toward us, we see some of {h} chest. {a}{c}\nWalking to the right, LEFT LEG FORWARD. Body turned a little away from us, we see some of {h} back. {b}{c}'
GRIP = {'right hand': 'the weapon is in the near hand', 'left hand': 'the weapon is in the far hand', 'both hands': 'both hands on the weapon, the near hand lower on the grip', 'one weapon in each hand': 'one weapon in each hand'}
def text(x):
    D = Q.dot; g = 'woman' if '-woman/' in x['id'] else 'man'
    sil = f" The {x['other']} in the two work pictures is a flat dark silhouette without a face, a grown adult {g}." if x['other'] else ''
    return f'''Draw a 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): fourteen full-body pictures of one adult. Input 1 is the layout: draw its thin cyan lines and its cells as they are, and put the character in place of the placeholder figures. The placeholder shows how tall the character is. The rest cell and the two work cells are wide, the attack cell is the widest; keep the cyan lines exactly where the layout has them, and leave free magenta on both sides of every figure. Input 2 is the splash of the character: take the face, hair, build, colours, clothes and gear from it and leave its scenery out.
{S.STYLE['proportions']} {S.STYLE['rendering']}
The character: adult {x['who'].strip().rstrip('.')}.
Top row, five pictures, left to right.
Idle. {D(x['idle'])}
Sad. {D(x['sad'])}
At leisure. {D(x['leisure'])}
Resting. {D(x['rest'])}
Talking. {D(x['talk'])}
Middle row, five pictures, left to right.
Angry. {D(x['angry'])}
Struck by a blow and shocked, clothes torn. {D(x['surprised'])} Torn, plain to see: {x['torn'].strip().rstrip('.')}.
Celebrating. {D(x['celebrate'])}
At work, the movement starts. {D(x['a'])}
At work, the same movement finished. {D(x['b'])}
Bottom row, four pictures, left to right.
{walk(x)}
The wind-up. {D(x['windup'])}
The attack, the same blow landing, reaching to the right through its wide cell. {D(x['attack'])} In the wind-up and in the attack alike: {GRIP[x['grip']]}. No hand changes over; the near hand is the one closest to us.
In every picture the face, the size, the clothes and the weapon stay the same, the clothes as open or as closed as in the splash; only the shocked picture has them torn. The character is turned to the right in three-quarter view; the two walking pictures turn as written there. In every picture the layout's floor line is the ground. From the first work picture to the second the feet and the work station stay in place.{sil}
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure fits inside its own cell with a clear margin all around.
Effects: every cell shows only the character and the things named here. Draw no sleep letters, speech lines, anger marks, shock lines, motion lines, slashes, steam, flying scraps, sparkles or any other effect; the game adds every effect later.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
'''
def prompts():
    Q.template(); S.HERE = W; jobs = {}
    for x in J(HERE + '/art.json'):
        s = x['id']; n = Q.Q8(s); S.cut(s); jobs[n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
        open(f'{HERE}/prompts/{n}.txt', 'w').write(text(x))
    json.dump(jobs, open(W + '/jobs.json', 'w'), indent=1); print(len(jobs), 'prompts')
LEAN = ['easterner-man/two-handed-heavy-2', 'dragonkin-woman/ranged-unorthodox-4', 'orc-woman/thrall-crafting-2']
def lean():
    """the overspec check: shorter sentences for the same concepts (all six), then prompts for three: lean1 = the same fixed text, lean2 = the fixed text without its repeats"""
    K = {x['id']: x for x in J(HERE + '/concept.json')}; ask(HEAD + open(HERE + '/art-lean.md').read(), [row(s, ideas={c: K[s][c] for c in C}) for s in UNITS], F, 'art-lean')
def leanprompts():
    A = {x['id']: x for x in J(HERE + '/art.json')}; jobs = {}
    for x in J(HERE + '/art-lean.json'):
        s = x['id']
        if s not in LEAN: continue
        o = A[s]; x.update({k: o[k] for k in ('who', 'carry', 'swing', 'grip', 'other')}); n = Q.Q8(s); p = text(x)
        for a, b in CUTS: q = p.replace(a, b); assert q != p or a.startswith(' No hand'), a[:40]; p2 = q if a == CUTS[0][0] else p2.replace(a, b)
        for v, t in (('lean1-', p), ('lean2-', p2)): open(f'{HERE}/prompts/{v}{n}.txt', 'w').write(t); jobs[v + n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
    json.dump(jobs, open(W + '/jobs.json', 'w'), indent=1); print(len(jobs), 'prompts', len(p.split()), len(p2.split()), 'words')
CUTS = [('draw its thin cyan lines and its cells as they are, and put the character in place of the placeholder figures. The placeholder shows how tall the character is. The rest cell and the two work cells are wide, the attack cell is the widest; keep the cyan lines exactly where the layout has them, and leave free magenta on both sides of every figure.', 'keep its thin cyan lines and cells exactly, and put the character, at the same height, in place of the placeholder figures.'),
    (' No hand changes over; the near hand is the one closest to us.', ''), (" In every picture the layout's floor line is the ground.", ''), (' From the first work picture to the second the feet and the work station stay in place.', ''),
    ('every cell shows only the character and the things named here. Draw no sleep letters, speech lines, anger marks, shock lines, motion lines, slashes, steam, flying scraps, sparkles or any other effect; the game adds every effect later.', 'none, no lines, marks, letters or sparkles; the game adds them later.')]
if __name__ == '__main__': {'concept': concept, 'art': art, 'lean': lean, 'leanprompts': leanprompts, 'prompts': prompts, 'draw': lambda: Q.draw(int(sys.argv[2]))}[sys.argv[1]]()
