# Song of Syx model: each need takes a fixed weekly quantity per merc, split across the allowed goods.
# More goods = more Morale (variety), not more volume. The basket's value rises as higher-tier goods enter.
goods = {1: 1, 2: 4, 3: 3, 4: 3}          # goods per need per tier (typical)
val = {1: 1, 2: 2, 3: 4, 4: 8}            # WP to make one unit, inputs included (a refine step ~ doubles value)
phases = [(1, 9, 30, 6, 2, 1), (2, 14, 90, 9, 6, 2), (3, 18, 170, 12, 10, 3), (4, 20, 240, 15, 14, 3)]
W = lambda L: 1 + 0.35 * (L - 1)
bmul = {1: 1.0, 2: 1.25, 3: 1.5, 4: 1.75}
Q = 0.5                                    # units per merc per need per week
n = v = 0
print("tier exitLv wk  mercs capt home  basket  demand/merc  demand  supply  ratio  slack")
for t, L, wk, m, c, sq in phases:
    n += goods[t]; v += goods[t] * val[t]; basket = v / n
    per = 6 * Q * basket
    demand = m * per + c * per * 2 / 3
    home = m - sq + c
    sup = home * W(L) * bmul[t]
    print(f"{t:4} {L:6} {wk:3} {m:5} {c:5} {home:4}  {basket:6.2f}  {per:10.1f}  {demand:6.0f}  {sup:6.0f}  {sup/demand:5.2f}  {sup-demand:5.0f}")
