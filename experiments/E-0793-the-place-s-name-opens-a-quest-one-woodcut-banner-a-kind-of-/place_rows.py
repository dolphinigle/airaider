"""E-0793: the rows place/<kind>: what stands there grows out behind the name and one thing in it moves. Read by title_rows.py.
Everything stands between x 388 and 1212 (the strip's ends) and below y 103 (the interface)."""
import os
def PLACES():
    import title_rows as t
    piece, wv, mv, size, END = t.piece, t.wv, t.mv, t.size, t.END; R = {}
    def row(p, *s):
        # Two pictures that change places keep their own widths: the same scale for both, not the same width.
        for q in p:
            if 'or' in q and not q['picture'].startswith('forest-'): q['scale'] = round(q.pop('wide') / size(q['picture'])[0], 4)
        return t.row(p, [t.PAPER, *s], wide=820)
    def S(k):
        def stand(n, x, h, at, turned=0, foot=282, sway=0, most=330, **k2):
            w, H = size(f'{k}-{n}'); h = min(h, foot - 103, most * H / w); W = h * w / H; x = min(max(x, 388 + W / 2), 1212 - W / 2); waves = [wv('turn', sway, 2.4, x * .011), wv('turn', sway * .43, 4.1, x)] if sway else []
            return t.up(f'{k}-{n}', round(x), foot, h, at, grow=.32, waves=waves + k2.pop('waves', []), **({'isTurnedRound': True} if turned else {}), **k2)
        def bird(a, b, x, y, at, vx, vy, wide, flaps=10, turn=-.1, turned=0): W = size(f'{k}-{a}')[0]; return piece(f'{k}-{a}', x, y, wide, at, [mv('size', 1, at, .2), mv('x', vx * (END - at), at, END - at, 'even', True), mv('y', vy, at, .9)], (), {'size': 0, 'turn': turn}, **{'or': f'{k}-{b}', 'flaps': flaps, 'flap': round(20 - at * flaps, 2) % 2}, **({'isTurnedRound': True} if turned else {}))
        def thing(n, x, y, h, at, moves, until=None, starts=None, waves=(), **k2): w, H = size(f'{k}-{n}'); return piece(f'{k}-{n}', x, y, h * w / H, at, moves, waves, starts, **({'until': until} if until else {}), **k2)
        return stand, bird, thing
    def forest():
        def tree(n, x, h, at, turned=0, foot=280): return t.up(n, x, foot, h, at, grow=.32, waves=[wv('turn', .028, 2.4, x * .011), wv('turn', .012, 4.1, x)], **({'isTurnedRound': True} if turned else {}))
        def bird(a, b, x, y, at, vx, vy, wide): return piece(a, x, y, wide, at, [mv('size', 1, at, .2), mv('x', vx * (END - at), at, END - at, 'even', True), mv('y', vy, at, .9)], (), {'size': 0, 'turn': -.1}, **{'or': b, 'flaps': 10, 'flap': -at * 10})
        p = [tree('forest-4', 572, 158, .22), tree('forest-2', 690, 178, .14), tree('forest-b-1', 905, 174, .18), tree('forest-2', 1055, 162, .26, 1), tree('forest-4', 1168, 146, .4, 1), tree('forest-b-1', 425, 156, .42, 1),
             tree('forest-3', 492, 152, .34), tree('forest-b-2', 985, 122, .32, 1), tree('forest-1', 795, 174, .1), tree('forest-b-1', 1112, 150, .38), tree('forest-b-2', 622, 112, .3)]
        p += [t.up('forest-5', x, 262, 54, b, grow=.25, waves=[wv('turn', .02, 3, x)], **({'isTurnedRound': True} if x > 800 else {})) for x, b in ((440, .5), (1160, .56))]
        p += [bird('forest-b-3', 'forest-b-4', *a) for a in ((800, 172, .95, 190, -34, 84), (880, 178, 1.12, 150, -8, 72), (735, 178, 1.3, 175, -40, 78))]
        return row(p, ('p-leaves', .1, .8), ('p-wings', .95, .9))
    def snowy_woods():
        s, b, th = S('snowy-woods'); w = .014
        p = [s(2, 560, 166, .2, sway=w), s(3, 955, 170, .24, 1, sway=w), s(3, 440, 158, .36, sway=w), s(2, 850, 174, .16, 1, sway=w), s(2, 1165, 150, .4, 1, sway=w), s(1, 700, 178, .1, sway=w), s(1, 1060, 170, .28, 1, sway=w), s(4, 500, 118, .42), s(4, 945, 112, .46, 1), s(4, 1140, 104, .5), s(6, 610, 70, .5, foot=266), s(6, 1010, 64, .54, 1, foot=264)]
        for x, y, at, h in ((735, 138, .9, 62), (1030, 140, 1.4, 56), (565, 146, 1.95, 54)): p.append(th(5, x, y, h, at, [mv('size', .6, at, .15), mv('y', 105, at + .1, .75, 'gallop', True), mv('x', 12, at, .8, 'even'), mv('clear', -1, at + .75, .12, 'even')], at + .87, {'size': .4}))
        return row(p, ('p-wind', .05, .7), ('p-snow', 1.0, 1), ('p-snow', 1.5, .7), ('p-snow', 2.05, .6))
    def jungle():
        s, b, th = S('jungle'); w = .024
        p = [s(1, 540, 178, .16, sway=w), s(1, 1075, 176, .22, 1, sway=w), s(2, 805, 178, .1, sway=.01), s(3, 430, 148, .36, sway=w), s(2, 1165, 158, .34, 1, sway=.01), s(3, 660, 156, .26, sway=w), s(3, 955, 152, .3, 1, sway=w), s(4, 550, 98, .46, foot=264, sway=w), s(4, 1060, 98, .5, 1, foot=264, sway=w)]
        p.append(b(5, 6, 590, 178, .95, 205, -18, 128, 8)); return row(p, ('p-leaves', .1, .6), ('p-parrot', 1.0, 1))
    def swamp():
        s, b, th = S('swamp'); w = .016
        p = [s(1, 600, 178, .12, sway=w), s(1, 1080, 170, .22, 1, sway=w), s(2, 880, 168, .18), s(2, 450, 150, .34, 1), s(3, 745, 156, .28, sway=.03), s(3, 1180, 138, .4, 1, sway=.03), s(3, 520, 132, .42, 1, sway=.03), s(3, 1000, 158, .36, sway=.03), s(4, 660, 70, .46, foot=246), s(4, 920, 70, .52, 1, foot=246)]
        a = [(5, 660, .62, 1.2), (5, 920, 1.68, None)]; p += [t.up('swamp-5', x, 212, 74, at, grow=.18, waves=[wv('high', .05, 9, 0, 'nods')], **({'until': u} if u else {})) for _, x, at, u in a]
        p.append(th(6, 660, 172, 94, 1.2, [mv('x', 260, 1.2, .48, 'even', True), mv('y', -28, 1.2, .48, 'pulse', True), mv('turn', .7, 1.2, .48, 'even', True)], 1.68, {'turn': -.35})); return row(p, ('p-frogs', .05, .9), ('p-plop', 1.66, .8))
    def hills():
        s, b, th = S('hills')
        p = [s(1, 590, 168, .1), s(2, 1000, 160, .16, most=400), s(3, 800, 160, .24, sway=.02), s(3, 1150, 132, .34, 1, sway=.02), s(3, 440, 128, .38, sway=.02), s(6, 470, 62, .44, foot=268), s(6, 1120, 62, .48, 1, foot=268)]
        for i, x in enumerate((600, 800, 1000)): p.append(s(4, x, 92, .4 + i * .06, foot=270, sway=.02, **{'or': 'hills-5', 'flaps': 2.4, 'flap': round(1.7 - i * .33, 2)}))
        return row(p, ('p-corn', .1, 1))
    def mountains():
        s, b, th = S('mountains')
        p = [s(1, 1040, 176, .24, 1), s(2, 880, 168, .16), s(1, 690, 179, .1), s(2, 500, 138, .28, 1), s(3, 1150, 142, .36, 1), s(3, 600, 120, .4), s(3, 440, 112, .44)]
        p += [th(6, x, y, 30, at, [mv('size', 1, at, .25, 'back'), mv('x', d, at, END - at, 'even', True)], None, {'size': 0}, **({'isTurnedRound': True} if d > 60 else {})) for x, y, at, d in ((960, 200, .45, 60), (560, 190, .55, 70))]
        e = b(4, 5, 570, 192, .95, 215, 0, 160, 4); e['moves'] += [mv('y', -28, .95, 2.45, 'pulse', True), mv('turn', .22, .95, 2.45, 'even', True)]; p.append(e); return row(p, ('p-wind', .05, .9), ('p-eagle', 1.0, .9), ('p-eagle', 1.75, .5))
    def volcano():
        s, b, th = S('volcano'); p = []
        for i, at in enumerate((.5, .95, 1.4, 1.85, 2.3)): d = (-1, 1)[i % 2]; p.append(th(4, 805, 152, 78, at, [mv('size', .6, at, 1.1), mv('x', d * 70, at, 1.1), mv('y', -14, at, 1.1), mv('turn', d * .5, at, 1.1, 'even', True), mv('clear', -1, at + .75, .35, 'even')], at + 1.1, {'size': .3, 'turn': i * .9}))
        for x, hi, at, h in ((-150, 60, .8, 46), (120, 66, .9, 42), (190, 52, 1.35, 46), (-95, 70, 1.5, 40), (160, 62, 2.0, 46), (-185, 55, 2.1, 42)): p.append(th(5, 805, 150, h, at, [mv('x', x, at, .8, 'even', True), mv('y', 90, at, .8, 'gallop', True), mv('y', -hi, at, .8, 'pulse', True), mv('turn', (5, -5)[x < 0], at, .8, 'even', True)], at + .8))
        p += [s(2, 555, 172, .2), s(2, 1050, 164, .24, 1), s(1, 800, 154, .1), s(3, 445, 150, .34, sway=.012), s(3, 1155, 146, .38, 1, sway=.012), s(6, 620, 84, .42, foot=274), s(6, 985, 84, .46, 1, foot=274)]
        return row(p, ('p-rumble', .1, 1))
    def desert():
        s, b, th = S('desert'); p = [s(3, 1085, 176, .18), s(3, 655, 150, .22, 1), s(2, 470, 174, .26, sway=.024), s(6, 575, 148, .32, sway=.024), s(2, 940, 160, .3, 1, sway=.024), s(1, 810, 150, .1, most=440), s(4, 590, 92, .38, foot=266, most=420), s(4, 1010, 92, .42, 1, foot=266, most=420)]
        for x, y, at, h in ((740, 172, .7, 58), (950, 196, 1.05, 52), (560, 196, 1.4, 54), (780, 168, 1.75, 58), (970, 194, 2.1, 52)): p.append(th(5, x, y, h, at, [mv('clear', .95, at, .25, 'even'), mv('x', 150, at, .95, 'even', True), mv('y', -14, at, .95, 'even', True), mv('clear', -.95, at + .6, .35, 'even')], at + .95, {'clear': 0}))
        return row(p, ('p-sand', .15, 1))
    def wastes():
        s, b, th = S('wastes'); p = [s(1, 480, 176, .16, sway=.01), s(1, 1110, 168, .22, 1, sway=.01), s(3, 625, 140, .28), s(3, 975, 146, .3, 1), s(2, 800, 160, .1), s(4, 560, 62, .4, foot=264), s(4, 1060, 62, .44, 1, foot=264), s(6, 985, 110, .48, foot=262)]
        p.append(t.up('wastes-5', 410, 240, 88, .8, grow=.15, moves=[mv('x', 760, .8, 2.5, 'even', True), mv('turn', 14, .8, 2.5, 'even', True)], waves=[wv('y', 26, 5.2, -4.2, 'hops')], pivot=[.5, .5])); return row(p, ('p-gaps', .05, 1))
    def river():
        s, b, th = S('river'); w = .02; p = [s(1, 510, 178, .12, sway=w), s(1, 1085, 174, .18, 1, sway=w), s(3, 690, 166, .22, sway=w), s(3, 925, 160, .26, 1, sway=w), s(2, 610, 142, .34, sway=.03), s(2, 1000, 138, .38, 1, sway=.03), s(2, 1180, 128, .44, sway=.03), s(2, 812, 124, .4, 1, sway=.03), s(2, 420, 126, .42, 1, sway=.03)]
        p.append(th(5, 730, 206, 100, .98, [mv('x', 150, 1.0, .8, 'even', True), mv('y', -66, 1.0, .8, 'pulse', True), mv('turn', 1.5, 1.0, .8, 'even', True)], 1.8, {'turn': -.75}))
        p += [t.up('river-6', x, 236, 56, at, grow=.15, until=at + .42, moves=[mv('high', -.8, at + .18, .24, 'even')]) for x, at in ((728, .98), (882, 1.76))]
        p += [s(4, x, 76, at, t2, foot=262, waves=[wv('x', 12, 2.6, x), wv('y', 4, 3.4, x)]) for x, at, t2 in ((560, .4, 0), (800, .44, 1), (1040, .48, 0))]; return row(p, ('p-stream', .05, .9), ('p-fish', 1.0, .7), ('p-fish', 1.76, 1))
    def coast():
        s, b, th = S('coast'); p = [s(1, 500, 178, .1), s(1, 1110, 170, .16, 1), s(2, 690, 168, .22), s(2, 965, 142, .26, 1)]
        p += [s(3, x, h, at, 0, foot=274, waves=[wv('x', 20, 2.2, x * .01), wv('y', 7, 2.2, x * .01 + 1.5), wv('turn', .05, 2.2, x * .01)]) for x, h, at in ((820, 132, .32), (600, 104, .4), (1020, 108, .44))]
        p += [s(4, x, 66, at, t2, foot=262, waves=[wv('x', 16, 2.6, x), wv('y', 5, 2.6, x + 1)]) for x, at, t2 in ((520, .46, 0), (800, .5, 1), (1080, .54, 0))]
        p += [b(5, 6, *a) for a in ((560, 168, .85, 175, -34, 86, 5), (700, 150, 1.05, 165, -22, 70, 5), (470, 176, 1.35, 190, -40, 76, 5))]; return row(p, ('p-waves', .05, 1), ('p-gulls', .95, .8))
    def ice():
        s, b, th = S('ice'); at = .92; p = [s(1, 1055, 168, .2, 1), s(3, 730, 160, .24), s(2, 860, 158, .14), s(3, 1160, 146, .34, 1), s(2, 460, 122, .3, 1), s(3, 530, 150, .32), s(1, 635, 178, .1, moves=[mv('turn', .02, at - .05, .12, 'pulse')]), s(3, 965, 140, .36, 1), s(5, 540, 78, .44, foot=270), s(5, 1040, 78, .48, 1, foot=270)]
        for x, y, a, h in ((700, 150, at, 88), (1000, 154, 1.75, 76)): p += [th(4, x, y, h, a, [mv('y', 80, a, .42, 'gallop', True), mv('x', 26, a, .42, 'even', True), mv('turn', 1.1, a, .42, 'even', True)], a + .46), th(6, x + 26, 212, 74, a + .36, [mv('size', .7, a + .4, .5), mv('clear', -1, a + .6, .35, 'even')], a + .95, {'size': .4})]
        return row(p, ('p-ice', .8, 1), ('p-ice', 1.65, .6))
    def cave():
        s, b, th = S('cave'); p = [s(2, 560, 168, .18), s(2, 1045, 160, .22, 1), s(6, 455, 118, .34), s(6, 1145, 118, .38, 1), s(1, 800, 178, .1), s(3, 640, 96, .42, foot=274), s(3, 965, 96, .46, 1, foot=274)]
        p += [b(4, 5, x, y, at, vx, vy, w, 11 + round(at * 7) % 3, 0) for x, y, at, vx, vy, w in ((800, 190, .85, -165, -30, 84), (805, 194, .98, 180, -40, 70), (795, 190, 1.14, -80, -52, 58), (808, 192, 1.3, 105, -44, 78), (798, 194, 1.5, -195, -34, 66), (804, 190, 1.68, 210, -30, 68))]; return row(p, ('p-bats', .75, 1))
    def ruins():
        s, b, th = S('ruins'); p = [s(3, 1075, 160, .2), s(2, 500, 176, .16), s(2, 940, 170, .24, 1), s(1, 715, 176, .1, moves=[mv('turn', .012, .95, .12, 'pulse')]), s(4, 590, 118, .34), s(4, 1165, 122, .38, 1), s(6, 840, 76, .42, foot=270), s(6, 440, 70, .46, 1, foot=270)]
        for x, y, a, h in ((762, 148, .92, 62), (982, 146, 1.65, 54)): p += [th(5, x, y, h, a, [mv('y', 70, a, .36, 'gallop', True), mv('turn', 1.3, a, .36, 'even', True), mv('x', 10, a, .36, 'even', True)], a + .4), th(7, x + 10, 212, 84, a + .34, [mv('size', .7, a + .34, .55), mv('y', -14, a + .34, .55), mv('clear', -1, a + .55, .35, 'even')], a + .9, {'size': .4})]
        return row(p, ('p-pebbles', 1.2, 1), ('p-pebbles', 1.93, .6))
    def temple():
        s, b, th = S('temple'); p = [s(3, 425, 166, .3, sway=.012), s(3, 1175, 166, .34, 1, sway=.012), s(6, 505, 174, .22), s(6, 1095, 174, .26, 1), s(1, 800, 174, .1), s(2, 600, 132, .36), s(2, 1000, 132, .4, 1)]
        p += [t.up('temple-4', x, 169, 58, at, grow=.25, starts={'high': .9}, waves=[wv('high', .1, 17, x), wv('turn', .05, 7, x)], **{'or': 'temple-5', 'flaps': 8, 'flap': f}) for x, at, f in ((600, .6, 0), (1000, .68, 1))]; return row(p, ('p-torch', .5, 1), ('p-bell', .75, .9))
    def town():
        s, b, th = S('town'); p = []; H = [(1, 615, 178, .1, 0), (3, 960, 179, .14, 0), (4, 480, 160, .24, 0), (4, 1070, 164, .28, 1), (1, 1160, 150, .36, 1), (2, 795, 154, .18, 0), (6, 700, 104, .42, 0), (6, 1010, 100, .46, 1)]
        for n, x, h, at, tu in H:
            if n in (1, 2):
                cx, cy = CHIMNEY[n]; w, hh = size(f'town-{n}'); W = h * w / hh; X = min(max(x, 388 + W / 2), 1212 - W / 2); sx = X + ((-1 if tu else 1) * (cx - .5)) * W; sy = 282 - h * (1 - cy)
                for i in range(4): a = .55 + i * .6 + at * .5; p.append(t.up('town-5', sx, sy + 4, 46, a, grow=.5, how='out', until=a + 1.0, moves=[mv('x', 24, a, 1.0, 'even', True), mv('y', -12, a, 1.0, 'even', True), mv('clear', -1, a + .6, .4, 'even')], waves=[wv('turn', .1, 3, i)]))
        p += [s(n, x, h, at, tu) for n, x, h, at, tu in H]; return row(p, ('p-church', .5, 1))
    def castle():
        s, b, th = S('castle'); T = [(2, 585, 144, .16, 0), (2, 1015, 144, .2, 1), (3, 475, 114, .28, 0), (3, 1110, 114, .32, 1)]; p = []
        for n, x, h, at, tu in T: w, H = size('castle-5'); fh = 52 if n == 2 else 62; p.append(t.up('castle-5', x + .3 * fh * w / H, 282 - h + 9, fh, at + .4, grow=.2, pivot=[.2, 1], waves=[wv('high', .05, 9, x)], **{'or': 'castle-6', 'flaps': 6, 'flap': round(x / 300, 2)}))
        p += [s(n, x, h, at, tu) for n, x, h, at, tu in T] + [s(4, 680, 88, .34), s(4, 920, 88, .38, 1), s(1, 800, 168, .1)]; return row(p, ('p-flags', .45, 1))
    def otherworld():
        s, b, th = S('otherworld'); F = lambda n, x, y, h, at, tu=0, by=14, sp=2.1: th(n, x, y, h, at, [mv('y', -120, at, .45, 'back')], None, {'y': 120}, [wv('y', by, sp, x), wv('turn', .025, sp * .8, x)], **({'isTurnedRound': True} if tu else {}))
        p = [th(4, 800, 180, 140, .1, [mv('y', -110, .1, .5, 'back')], None, {'y': 110})] + [th(6, x, y, h, at, [mv('size', 1, at, .2, 'back')], None, {'size': 0}, [wv('size', .16, 6, x), wv('turn', .1, 2, x)]) for x, y, h, at in ((695, 130, 40, .6), (905, 128, 44, .7), (500, 126, 34, .8), (1112, 128, 36, .9))]
        p += [F(1, 590, 188, 146, .18), F(2, 1015, 190, 140, .24), F(5, 450, 190, 88, .36), F(5, 1160, 196, 74, .4, 1), F(3, 800, 198, 108, .32, by=16)]; return row(p, ('p-shimmer', .1, 1))
    CHIMNEY = {1: (.7, .04), 2: (.74, .03)}
    for f in (forest, snowy_woods, jungle, swamp, hills, mountains, volcano, desert, wastes, river, coast, ice, cave, ruins, temple, town, castle, otherworld):
        k = f.__name__.replace('_', '-')
        if os.path.exists(f'{t.PLACE}{k}-1.webp'): R['place/' + k] = f()
    return R
