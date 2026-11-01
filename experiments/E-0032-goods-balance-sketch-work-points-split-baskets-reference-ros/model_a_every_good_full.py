# Goods balance sketch: work points (WP) per week. Reference path, end of each need tier.
# good-slots per tier across the 6 needs (goods only, rooms excluded) ~ from the ledger
slots = {1: 6, 2: 18, 3: 17, 4: 16}
val = {1: 1.0, 2: 1.4, 3: 2.0, 4: 2.8}   # WP per merc per week for one good-slot of that tier (value up, quantity down)
phases = [  # tier, exit level, weeks, mercs, captives, squad
  (1, 9, 30, 6, 2, 1), (2, 14, 90, 9, 6, 2), (3, 18, 170, 12, 10, 3), (4, 20, 240, 15, 14, 3)]
W = lambda L: 1 + 0.35 * (L - 1)          # worker skill output, before building multipliers
bmul = {1: 1.0, 2: 1.25, 3: 1.5, 4: 1.75} # building tiers + toggles + relics in slots
cum = 0
print("tier exitLv wk mercs capt home  demand/merc  demand  W(L)  bmul  supply  ratio")
for t, L, wk, m, c, sq in phases:
    cum += slots[t] * val[t]
    demand = m * cum + c * cum * 2 / 3 * 0.5   # captives: 2/3 of a merc, and Terror tiers are lighter goods (~half value)
    home = m - sq + c
    sup = home * W(L) * bmul[t]
    print(f"{t:4} {L:6} {wk:3} {m:5} {c:4} {home:4}  {cum:10.1f}  {demand:6.0f}  {W(L):4.1f}  {bmul[t]:4.2f}  {sup:6.0f}  {sup/demand:5.2f}")
