"""page2.html -> raw/page/index2.html: a fort of six rooms, its rooms drawn in each style"""
import json, os; import build as B, styles as T
NOTE = {'before': 'As in the game now: 16:9 rooms (about 3:5.3), people at about 48% of the room. Darkened by code; the Depth button shows them as drawn.', 'rich': 'The same words for the style as now, but 3:6, people at 60%, and dark wall colours asked for in the prompt.', 'bold': 'Few, oversized things; thick clean lines, flat colour, hard shadows.', 'woodcut': "Like the game's icons: carved lines, a few flat inks.", 'gouache': 'Rounded shapes, matte brush strokes, no lines.', 'chunky': 'Warped thick timbers and oversized tools, bright painted edges.', 'film': 'Calm flat walls, thin coloured lines, soft glowing light.'}
SETS = [['before', 'As now', NOTE['before']]] + [[k, v[0].replace(' (now)', ', 3:6'), NOTE[k]] for k, v in T.ALL.items()]
FORT = {'0,0': 'smithy', '1,0': 'gate', '2,0': 'cookhouse', '0,1': 'farm', '1,1': 'mage-s-study', '1,-1': 'brewhouse-below'}
STAIRS = [[0, 1.0, 0], [-1, 1.68, 0]]; DECOR = [[0, 0, .14, .6], [6, 1, .12, .6], [4, 1, 1.86, .6], [7, 0, 2.87, .55], [3, -1, 1.1, .5]]
HANG = [['pennon', 0, 1, 60, 'hang', .7], ['pennon', 0, 2, 60, 'hang', .7], ['banners-3', 0, 2.93, 300]] + [['banners-6' if k % 3 else 'banners-5', 0, x, 752, 'land', .95] for s in (0, 1) for k, x in enumerate((-.15, -.38, -.64, -.88, -1.12) if not s else (3.15, 3.38, 3.64, 3.88, 4.12))] + [['banners-4', 0, 3.12, 757, 'land', .6], ['banners-4', 0, -.75, 757, 'land', .7]]
def side():   # small copies of every fort, made from shots2.mjs's pictures
    from PIL import Image; o = '<h2>Every style at once</h2><p>Zoomed out, as in the whole fort.</p><div class="two">'
    for v, t in (('fort', None), ('three', '</div><h2>The same, zoomed in</h2><div class="two">')):
        o += t or ''
        for k, n, _ in SETS:
            f = f'{B.H}/raw/shots2/{k}-{v}.png'
            if not os.path.exists(f): continue
            im = Image.open(f).convert('RGB'); w, hh = im.size; im = im.crop((round(w*.17), 0, round(w*.83), hh)) if v == 'fort' else im; im.resize((900, round(900*im.height/im.width)), Image.LANCZOS).save(f'{B.O}/k/side-{k}-{v}.webp', quality=88); o += f'<div class="card"><h3>{n}</h3><img class="pic" src="k/side-{k}-{v}.webp" alt="The fort with rooms drawn as: {n}"></div>'
    open(B.H + '/side.html', 'w').write(o + '</div>')
if __name__ == '__main__':
    side()
    P = B.J('people'); P['rooms'] = {r: P['rooms'][r] for r in FORT.values()}; w = {r: [] for r in FORT.values()}; import assets as A
    idx = json.load(open(B.H + '/raw/kit/people-index.json'))
    for r, L in B.J('wide').items(): w[r] = [[idx[f'{k}|{f}'], x, h, y, int(l)] for k, f, x, h, y, l in L]
    h = open(B.H + '/page2.html').read()
    for k, v in {'/*DATA*/null': {'kit': B.J('kit'), 'people': P, 'wide': w, 'two': B.J('two')}, '/*FORT*/{}': FORT, '/*KIND*/{}': {k: v for k, v in B.KIND.items() if k in w}, '/*STAIRS*/[]': STAIRS, '/*DECOR*/[]': DECOR, '/*HANG*/[]': HANG, '/*UPS*/[]': [], '/*DOWNS*/[]': [], '/*SETS*/[]': SETS}.items(): assert h.count(k) == 1, k; h = h.replace(k, json.dumps(v, separators=(',', ':')))
    for n, f in (('HOW', 'how'), ('KIT', 'kit'), ('SIDE', 'side')): p = f'{B.H}/{f}.html'; h = h.replace(f'<!--{n}-->', open(p).read() if os.path.exists(p) else '')
    open(B.O + '/index2.html', 'w').write(h); print(len(h)//1024, 'KB')
