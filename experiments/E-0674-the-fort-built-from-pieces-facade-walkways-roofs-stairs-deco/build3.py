"""The full fort in the picked look (big and bold, 3:6), the six rooms over and over: python3 build3.py page3.html -> raw/page/index2.html
Every second copy of a room is mirrored and has the next two of its five people; each pair stands on open floor, away from the stairs in front of it."""
import json, os; import build as B, build2 as B2, two as W2, styles as T
s, c, g, m, f, b = 'smithy', 'cookhouse', 'gate', 'mage-s-study', 'farm', 'brewhouse-below'; N = 5
ROWS = {3: [None, None, m, None, None], 2: [None, c, s, c, None], 1: [f, m, c, m, f], 0: [s, c, g, s, c], -1: [None, b, b, b, None], -2: [None, b, b, None, None]}
FORT = {f'{x},{y}': r for y, R in ROWS.items() for x, r in enumerate(R) if r}
STAIRS = [[0, 1.0, 0], [0, 4.0, 1], [1, 2.0, 0], [2, 2.9, 1], [-1, 3.0, 1], [-2, 2.0, 0]]   # storey it starts on, its middle (in rooms), climbs to the left
DECOR = [[0, 0, .12, .6], [7, 0, 1.9, .55], [1, 0, 3.12, .6], [4, 0, 4.88, .6], [6, 1, .1, .6], [3, 1, 1.12, .55], [5, 1, 2.9, .6], [0, 1, 4.88, .6], [4, 2, 1.12, .6], [6, 2, 3.88, .6], [7, -1, 1.12, .55], [3, -1, 2.12, .5], [5, -2, 1.1, .6]]
HANG = [['stake-0', 2, 1.38, -40, 'land', 1.05], ['stake-1', 2, 1.62, -40, 'land', 1.05], ['stake-0', 2, 3.38, -40, 'land', 1.05], ['stake-1', 2, 3.62, -40, 'land', 1.05], ['banners-0', 2, 1.5, 110, 'hang', .92], ['banners-0', 2, 3.5, 110, 'hang', .92], ['pennon', 0, 2, 60, 'hang', .7], ['pennon', 0, 3, 60, 'hang', .7], ['banners-3', 1, .08, 300], ['banners-3', 1, 4.93, 300], ['banners-2', 2, 3.96, 760]] + [['banners-6' if k % 3 else 'banners-5', 0, x, 752, 'land', .95] for q in (0, 1) for k, x in enumerate((-.15, -.38, -.64, -.88, -1.12, -1.36) if not q else (5.15, 5.38, 5.64, 5.88, 6.12, 6.36))] + [['banners-4', 0, 5.12, 757, 'land', .6], ['banners-4', 0, -.75, 757, 'land', .7]]
HALF = .36   # half a stair, in rooms
def cells(style='bold'):
    P = B.J('people')['rooms']; seen, O = {}, {}
    for y in sorted(ROWS):
        for x, r in enumerate(ROWS[y]):
            if not r: continue
            n = seen[r] = seen.get(r, -1)+1; mir = n % 2; R = json.load(open(f'{B.H}/raw/check/two-{style}-{r}.json')); R = [{'open': [[100-b, 100-a] for a, b in q['open']], 'main': 100-q['main']} for q in R] if mir else R
            bad = [((mid-x-HALF)*100, (mid-x+HALF)*100) for fl, mid, _ in STAIRS if fl == y]; hid = lambda v: sum(max(0, min(b, v+8)-max(a, v-8)) for a, b in bad)/16
            free = lambda v: min(1, sum(sum(max(0, min(b, v+7)-max(a, v-7)) for a, b in q['open'])/14 for q in R)/len(R)); mm = sum(q['main'] for q in R)/len(R)
            a, d = max(((a, d) for a in range(13, 60, 2) for d in range(a+28, 88, 2)), key=lambda p: free(p[0])+free(p[1])-1.6*(hid(p[0])+hid(p[1]))-.02*sum(max(0, 10-abs(v-mm)) for v in p)-.004*max(0, p[1]-p[0]-50))
            e = max(range(16, 85, 2), key=lambda v: free(v)-1.6*hid(v)-.02*max(0, 12-abs(v-mm))-.012*max(0, abs(v-mm)-18)-.004*abs(v-50))   # one alone: open floor, beside the main thing
            i = [(2*n) % 5, (2*n+1) % 5]; O[f'{x},{y}'] = {'mir': mir, 'who': [[P[r][i[0]][0], a, 60, 93, 0], [P[r][i[1]][0], d, 58, 91, 1]], 'one': [[P[r][i[0]][0], e, 60, 93, int(e > mm)]], 'hid': round(hid(a)+hid(d)+hid(e), 2)}
    return O
NOTE = '<p>Both shapes are equally wide. 9:5 is a ninth taller, so posts, corner posts and stairs are longer. People are drawn the same size in both: a front worker of 185 cm fills 60% of a 6:3 room and 54% of a 9:5 one. The room pictures were drawn for 6:3 and are enlarged and trimmed at the sides for 9:5.</p>'
def side():   # both shapes at one width, from shots3.mjs's pictures
    from PIL import Image; o = NOTE
    for v, t in (('fort', 'The whole fort'), ('three', 'Four rooms'), ('one', 'One room')):
        o += f'<h2>{t}</h2><div class="two">'
        for n, a in ((720, '6:3'), (800, '9:5')):
            f = f'{B.H}/raw/shots3/{n}-{v}.png'
            if os.path.exists(f): im = Image.open(f).convert('RGB'); im.resize((1000, round(1000*im.height/im.width)), Image.LANCZOS).save(f'{B.O}/k/shape-{n}-{v}.webp', quality=88); o += f'<div class="card"><h3>{a}</h3><img class="pic" src="k/shape-{n}-{v}.webp" alt="{t}, rooms {a}"></div>'
        o += '</div>'
    open(B.H + '/side3.html', 'w').write(o)
if __name__ == '__main__':
    h = open(B.H + '/page3.html').read()
    def r_(a, b, n=1): global h; assert h.count(a) == n, (h.count(a), a); h = h.replace(a, b)
    C = cells(); print(len(FORT), 'rooms; hidden behind stairs:', {k: v['hid'] for k, v in C.items() if v['hid']})
    P = B.J('people'); use = set(FORT.values()); P['rooms'] = {r: P['rooms'][r] for r in use}; idx = json.load(open(B.H + '/raw/kit/people-index.json')); w = {r: [[idx[f'{k}|{f}'], x, hh, y, int(l)] for k, f, x, hh, y, l in L] for r, L in B.J('wide').items()}
    for k, v in {'/*DATA*/null': {'kit': B.J('kit'), 'people': P, 'wide': w, 'cells': C}, '/*FORT*/{}': FORT, '/*KIND*/{}': {k: v for k, v in B.KIND.items() if k in use}, '/*STAIRS*/[]': STAIRS, '/*DECOR*/[]': DECOR, '/*HANG*/[]': HANG, '/*UPS*/[]': [], '/*DOWNS*/[]': [], '/*SETS*/[]': [['bold', 'Big and bold', '']]}.items(): r_(k, json.dumps(v, separators=(',', ':')))
    for n, fl in (('HOW', 'how3'), ('KIT', 'kit')): r_(f'<!--{n}-->', open(f'{B.H}/{fl}.html').read())
    r_('<!--SIDE-->', ''); open(B.O + '/index2.html', 'w').write(h); print(len(h)//1024, 'KB')
