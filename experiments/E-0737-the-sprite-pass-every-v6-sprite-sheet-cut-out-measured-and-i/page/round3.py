"""The page's third round: 20 by chance from the whole cast, lined up (raw/pairs) and moving, on a tab before the two accepted ones. python3 -B page/round3.py -> raw/page/three/index.html (made from raw/page/two/index.html). No marks: their second pass was still to come."""
import sys, os, random; ME = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ME); sys.argv = ['x']
import round2 as R; from round2 import *
def size(f, k):
    """one scale for everybody, as in the game: the figure as wide as it is in centimetres"""
    w = int(re.search(r'max-width:(\d+)px', f)[1]) / k; return re.sub(r'max-width:\d+px', f'width:calc({w:.1f}*var(--cm))', f, count=1), w
def unit(u):
    fr = load(u)[0]; d = json.load(open(f'{final.R}/pairs/{u}.json')); p = PEOPLE[u.replace('--', '/', 1)]; D = {'frames': {n: {'items': []} for n in fr}}; k = json.load(open(f'{final.R}/tmp/first-data/{u}.json'))['px_per_cm']
    (a, w), (b, v) = (size(R.fig(fr, D, d[g]['shift'], x, y, s, p['name']), k) for g, x, y, s in (('work', 'work', 'work-b', 'Work'), ('windup', 'windup', 'attack', 'Attack')))
    return f'<article><h2>{html.escape(p["name"])}</h2><div class="r3">{a}{b}</div></article>', w + v, max(w, v)
if __name__ == '__main__':
    t = open(OUT + '/two/index.html').read(); A = json.load(open(final.R + '/people.json')); seen = {i for i in A if t.count(f'<h2>{html.escape(A[i]["name"])}</h2>')}
    L = sorted(i.replace('/', '--') for i in A if i not in seen); random.seed('30 December'); U = random.sample(L, 20); json.dump(U, open(OUT + '/three.json', 'w')) if os.path.isdir(OUT) else None
    with ProcessPoolExecutor(3) as X: r = list(X.map(unit, U)); new = ''.join(x[0] for x in r); two, one = max(x[1] for x in r), max(x[2] for x in r)
    def sub(a, b):
        global t; assert t.count(a) == 1, (a[:60], t.count(a)); t = t.replace(a, b)
    sub('<section id="new" class="marks" role="tabpanel" aria-labelledby="t1">', f'<section id="cast" role="tabpanel" aria-labelledby="t0"><div class="g2">{new}</div></section><section id="new" class="marks" role="tabpanel" aria-labelledby="t1" hidden>')
    sub('#new{display:block}', '#new,#cast{display:block}'); sub('#new figcaption', '#new figcaption,#cast figcaption'); sub('</style>', f'#cast{{--cm:min(1.55px,calc((100vw - 130px)/{2 * two + 12:.0f}))}}.r3{{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end}}.r3 figure{{margin:0}}.r3 .m2{{max-width:none}}@media(max-width:900px){{#cast{{--cm:min(1.55px,calc((100vw - 60px)/{one:.0f}))}}}}</style>'); sub('T[1-i]', "T[(i+(e.key==='ArrowRight'?1:T.length-1))%T.length]")
    sub('<button role="tab" id="t1" aria-controls="new" aria-selected="true">From the big run</button>', '<button role="tab" id="t0" aria-controls="cast" aria-selected="true">The whole cast</button><button role="tab" id="t1" aria-controls="new" aria-selected="false" tabindex="-1">First people read, accepted</button>')
    i = t.index('<p>', t.index('<header>')); j = t.index('</p>', i); t = t[:i] + '<p>All 6,212 mercs and thralls are cut out, measured and lined up. These are 20 of them by chance; each switches between its two pictures. Everybody is at one scale, by their height in centimetres.' + t[j:]
    os.makedirs(OUT + '/three', exist_ok=True); open(OUT + '/three/index.html', 'w').write(t); print(round(len(t) / 1e6, 1), 'MB', len(seen), 'seen; widest', round(two), round(one))
