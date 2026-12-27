"""Round 7's page: any outline of fort, its roofs, ends and ground by their neighbours.  python3 build4.py (page4.html) -> raw/page/index3.html
GRID says which room picture stands at each place once it is built; SHAPES are ready-made outlines: for each column, storeys above ground and basements below."""
import json, os; import build as B, build3 as B3, roofs as RF
s, c, g, m, f, b = 'smithy', 'cookhouse', 'gate', 'mage-s-study', 'farm', 'brewhouse-below'; N = 5
ROWS = {3: [m, s, c, m, s], 2: [c, m, s, c, m], 1: [s, c, m, s, c], 0: [f, m, g, s, f], -1: [b]*5, -2: [b]*5, -3: [b]*5}
STAIRX = {0: [1.0, 4.0], 1: [2.0], 2: [3.0], -1: [3.0], -2: [2.0], -3: [1.0]}   # steep stairs stand before the wall between two rooms
SHAPES = [['One long hall', [[2, 1], [2, 1], [2, 1], [2, 1], [2, 1]]], ['Tower in the middle', [[2, 0], [2, 1], [4, 2], [2, 2], [2, 1]]], ['Steps down to the right', [[4, 2], [3, 2], [2, 1], [1, 1], [1, 0]]], ['Low in the middle', [[3, 1], [1, 2], [1, 2], [1, 1], [2, 0]]], ['Two and three', [[2, 0], [2, 1], [1, 1], [1, 2], [1, 2]]], ['A tower at the end', [[4, 1], [2, 1], [2, 2], [2, 1], [2, 1]]], ['Two towers', [[3, 1], [2, 1], [2, 1], [3, 1], [1, 0]]], ['Every place built', [[4, 3]]*5], ['A small start', [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]], ['Three on top', [[2, 1], [2, 1], [2, 1], [1, 1], [1, 0]]]]
DECOR = [[0, 0, .11, .6], [7, 0, 2.9, .55], [6, 0, 4.87, .6], [1, 1, 3.12, .6], [6, 2, 2.12, .6], [3, -1, 1.12, .55], [7, -1, 4.12, .5]]   # few, clear of the stairs; the knight, the bear and the scarecrow (2, 4, 5) do not match the newer pieces
if __name__ == '__main__':
    B3.ROWS = ROWS; B3.HALF = .16; B3.STAIRS = [[k, x, 0] for k, v in STAIRX.items() for x in v]; C = B3.cells(); GRID = {f'{x},{y}': r for y, R in ROWS.items() for x, r in enumerate(R)}
    h = open(B.H + '/page4.html').read()
    def r_(a, b, n=1): global h; assert h.count(a) == n, (h.count(a), a); h = h.replace(a, b)
    P = B.J('people'); use = set(GRID.values()); P['rooms'] = {r: P['rooms'][r] for r in use}; idx = json.load(open(B.H + '/raw/kit/people-index.json')); w = {r: [[idx[f'{k}|{f}'], x, hh, y, int(l)] for k, f, x, hh, y, l in L] for r, L in B.J('wide').items()}
    for k, v in {'/*DATA*/null': {'kit': {**B.J('kit'), **B.J('kit3')}, 'people': P, 'wide': w, 'cells': C, 'tall': B.J('tall'), 'alive': B.J('alive'), 'lips': B.J('lips'), 'flags': B.J('flags'), 'flag': json.load(open(B.H + '/../../v6/flag/test.json'))}, '/*NEW*/{forts:{},sprites:[]}': json.load(open(B.H + '/newrooms.json')) if os.path.exists(B.H + '/newrooms.json') else {'forts': {}, 'sprites': []}, '/*GRID*/{}': GRID, '/*LINE*/{}': RF.LINE, '/*SHAPES*/[]': SHAPES, '/*STAIRX*/{}': STAIRX, '/*KIND*/{}': {k: v for k, v in B.KIND.items() if k in use}, '/*STAIRS*/[]': [], '/*DECOR*/[]': DECOR, '/*HANG*/[]': [], '/*SETS*/[]': [['bold', 'Big and bold', '']]}.items(): r_(k, json.dumps(v, separators=(',', ':')))
    for n, fl in (('HOW', 'how4' if os.path.exists(B.H + '/how4.html') else 'how3'), ('KIT', 'kit4'), ('ART', 'art4'), ('TABLE', 'table4')): r_(f'<!--{n}-->', open(f'{B.H}/{fl}.html').read())
    r_('<!--SIDE-->', ''); open(B.O + '/index3.html', 'w').write(h); print(len(h)//1024, 'KB')
