"""E-0793: the rows place/<kind>: what stands there grows out behind the name and one thing in it moves. Read by title_rows.py."""
def PLACES():
    import __main__ as m, title_rows as t
    up, piece, wv, mv, size, END = t.up, t.piece, t.wv, t.mv, t.size, t.END
    row = lambda p, s: t.row(p, [t.PAPER, *s], wide=820)
    def tree(n, x, h, at, turned=0, foot=280): return up(n, x, foot, h, at, grow=.32, waves=[wv('turn', .028, 2.4, x * .011), wv('turn', .012, 4.1, x)], **({'isTurnedRound': True} if turned else {}))
    def bird(a, b, x, y, at, vx, vy, wide, scale=1): return piece(a, x, y, wide, at, [mv('size', 1, at, .2), mv('x', vx * (END - at), at, END - at, 'even', True), mv('y', vy, at, .9)], (), {'size': 0, 'turn': -.1}, **{'or': b, 'flaps': 10, 'flap': -at * 10})
    def forest():
        p = [tree('forest-4', 572, 158, .22), tree('forest-2', 690, 178, .14), tree('forest-b-1', 905, 174, .18), tree('forest-2', 1055, 162, .26, 1), tree('forest-4', 1168, 146, .4, 1), tree('forest-b-1', 425, 156, .42, 1),
             tree('forest-3', 492, 152, .34), tree('forest-b-2', 985, 122, .32, 1), tree('forest-1', 795, 174, .1), tree('forest-b-1', 1112, 150, .38), tree('forest-b-2', 622, 112, .3)]
        p += [up('forest-5', x, 262, 54, b, grow=.25, waves=[wv('turn', .02, 3, x)], **({'isTurnedRound': True} if x > 800 else {})) for x, b in ((440, .5), (1160, .56))]
        p += [bird('forest-b-3', 'forest-b-4', *a) for a in ((800, 172, .95, 190, -34, 84), (880, 178, 1.12, 150, -8, 72), (735, 178, 1.3, 175, -40, 78))]
        return row(p, [('p-leaves', .1, .8), ('p-wings', .95, .9)])
    return {'place/forest': forest()}
