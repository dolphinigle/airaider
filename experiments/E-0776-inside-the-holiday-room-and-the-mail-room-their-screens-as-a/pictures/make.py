"""The prompts of every picture the Holiday Room and the Mail Room need, from the rows in this folder, with the word for word prompt code of the sets they join. Draws nothing.
  python3 pictures/make.py  -> pictures/prompts/*.txt, pictures/plan/*.png (what the painter gets attached), pictures/table.json (for the art gate), and checks"""
import glob, json, os, re, runpy, sys
H = os.path.dirname(os.path.abspath(__file__)); E = os.path.dirname(os.path.dirname(H)); X = lambda n: glob.glob(f'{E}/E-{n}-*')[0]; P = H+'/prompts/'
sys.path[:0] = [X('0709'), X('0691'), X('0648')]; import rows as W, from_row as F, one_room as O, rooms_box as B; from PIL import Image
W.X = W.H = H; ROOMS = ('Holiday Room', 'Mail Room'); BLANK = 'No writing and no numbers anywhere: every letter is blank paper, folded or sealed'
def out(k, t):   # the sets' own last line says "no letters", which a room full of letters must not hear
    if re.search('mail|sheet-two|goals-two', k):
        for a, c in (('No text, letters or numbers', BLANK), ('no words, no letters, no numbers.', BLANK[0].lower()+BLANK[1:]+'.'), ('no words, no letters, no frame.', 'no writing, no frame.'), ('No words, no letters, no numbers.', BLANK+'.'), ('no words, no labels,', 'no writing, no labels,')): t = t.replace(a, c)
        assert not re.search(r'\bno letters|text, letters', t), k
    open(P+k+'.txt', 'w').write(t)
T = []; J = []
C = {}; b = None
for l in open(H+'/names.txt'):
    if l.startswith('= '): b = l[2:].split(' >')[0]
    elif re.match(r'\d ', l): t, r = l[0], l[2:].strip().split(' | '); C[b, int(t)] = r
# 1. rooms: E-0691
for b in ROOMS:
    for t in (1, 2, 3, 4):
        for u in (False, True):
            r = F.row(b, t, u); s = 'solo-'+F.slug(b, t, u); x = F.words(O.text(r, t), r); out(s, x); O.mark(b, r, t, f'{H}/plan/{s}.png'); im = Image.open(f'{H}/plan/{s}.png'); F.fore(im, r); im.save(f'{H}/plan/{s}.png'); T.append(dict(id=s, concept=f"{C[b, t][0]}: {r['space']}", artConcept=f"{r['big']}. Walls: {r['walls']}. {r['things']}. {r['mood']}")); J.append((s, r['open'] or 'closed', len(x.split())))
# 2. the pictures of the next tier: E-0709. A box has no terrace
B.CUT.append((', one wide arch at its back on the right open onto a terrace', '')); B.CUT.append((', a wide arch at the back on the right with a grand bedroom just behind it', ''))
B.CUT.append((' beside the arch', ' on the right'))
for b in ROOMS: k = 'room-'+B.slug(b); x = B.prompt(b); out(k, x); T.append(dict(id=k, concept=f'{b}, tiers 1 to 4, for the upgrade screen', artConcept=x.split('\n\n')[3])); J.append((k, '', len(x.split())))
# 3. everything small
S = [[c.strip() for c in l.split(' | ')] for l in open(H+'/small.txt') if l[0] not in '#\n']; K = lambda k: [r for r in S if r[0] == k]
for r in S: T.append(dict(id=f'{r[0]}-{r[1]}', concept=r[2], artConcept=' '.join(r[3:])))
def src(f, a, z): s = open(f).read(); i = s.index(a); return s[i:s.index(z, i)+len(z)]   # a prompt function taken out of a script that draws or writes when it is imported
g = {}; d = X('0670')+'/prompts.py'; s = open(d).read(); end = re.search(r'^END = .*$', s, re.M)[0]; exec(end+'\n'+src(d, 'def icons4(L)', '{END}"""'), g); out('mail-icons', g['icons4']([r[3] for r in K('icon')]))
a = open(X('0678')+'/strips.py').read(); f = a[a.index("f'''A design sheet"):a.rindex("''')")+3]; out('sheet-two', eval(f, dict(k='two', s=[(r[1], r[3]) for r in K('strip')])))
class Sheet:   # stands in for the file that the borrowed code writes to
    def __init__(s, p, m): s.k = os.path.basename(p)[:-4]
    def write(s, t): out(s.k, t)
a = src(X('0692')+'/buildings/make.py', "END = '''", 'def check(k)'); g = dict(open=Sheet, T={r[1]: r[3:7] for r in K('wood')}); exec(a[:-len('def check(k)')], g); [g['prompts'](r[1]) for r in K('wood')]
a = open(X('0701')+'/prompts/goals-8.txt').read(); i, j = a.index('SCENE.'), a.index('STYLE.'); L, R = [r[3] for r in K('goal')]
out('goals-two', a[:i]+f'SCENE. Wide picture, 3:2. Two small separate drawings side by side in one row on one plain white sheet, both the same size, each standing free in its own half with a wide empty white gap round it. Every person is a full-grown adult, broad and sturdy.\nLeft: {L}\nRight: {R}\n\n'+a[j:])
# decorations: E-0740, nine to a sheet (larger ones came out too sharp): four tries of the one, five of the other
a = open(X('0740')+'/prompts/all18.txt').read(); d1, d2 = [r[3] for r in K('deco')]; N = [d1]*4+[d2]*5; m = re.search(r'(1\. .*\n9\. [^\n]*)', a, re.S)
out('deco-nine', a[:m.start()]+'\n'.join(f'{i+1}. {x}' for i, x in enumerate(N))+a[m.end():].replace('Each is beautiful and well made,', 'Where a sentence comes again, draw another design of the same thing. Each is beautiful and well made,', 1))
json.dump(T, open(H+'/table.json', 'w'), indent=1, ensure_ascii=False)
for j in J: print(*j)
print(len(T), 'rows', len(glob.glob(P+'*.txt')), 'prompts')
