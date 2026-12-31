# E-0553, D-1103 points 3984, 3985: python3 weights.py -> table/final/weights.json. Every random event is equally likely, but goods come to 25% of a star's good (bad) events gold at 4 and 5 stars and the building events from 3 stars up to at most 15%, a land in danger at 4 stars too. Run it again whenever the list grows.
import collections, json, reward_table as T
T.GOOD.update({('land_pay', 'up'): "A land's good week", ('region_favour', ''): "Work in a faction's region counts more", ('faction_quests', ''): 'All quests come from one faction', ('enemy_pay', ''): 'A bounty on one enemy', ('recovery', 'sooner'): 'A former captive recovers sooner'}); T.BAD.update({('recovery', 'later'): 'A former captive recovers later', ('enemy_harder', ''): 'An enemy on the rise', ('need_goods', 'down'): 'Goods lost', ('building_goods', 'down'): 'Goods lost'})  # the category events (D-1103 point 3995)
CAPS = lambda k: {'Goods gained': .25, 'Goods lost': .25, **({'Gold gained': .15, 'Gold lost': .15} if k >= 4 else {}), **({'A building makes more': .15, 'A building makes less': .15} if k >= 3 else {}), **({'A land in danger': .15} if k >= 4 else {})}; out = {}  # the outliers and their limits
def names(e):  # a disaster that takes a building's goods counts as goods lost only, not as "makes less" too (D-1103 point 4084)
    big = any(d['t'] == 'building_goods' for d in e['does']); return {(T.GOOD if e['side'] == 'good' else T.BAD).get(T.key(d)) for d in e['does'] if not (big and d['t'] == 'output')} - {None}
if __name__ == '__main__':
    print('\nWEIGHTS')
    for s in ('good', 'bad'):
        for k in range(1, 6):
            L = [names(e) for e in T.R if e['side'] == s and e['star'] == k]; W = collections.defaultdict(lambda: 1.0)
            share = lambda: (lambda V: {x: sum(v for v, n in V if x in n) / sum(v for v, _ in V) for x in {y for _, n in V for y in n}})([(min([W[x] for x in n] or [1]), n) for n in L])
            before = share()
            for _ in range(400):
                for x, v in share().items():
                    if x in CAPS(k): cap = CAPS(k)[x]; W[x] = min(1, W[x] * (cap / v * (1 - v) / (1 - cap)) ** .5) if v < 1 else 1
            now = share(); out[f'{s} {k}'] = {x: round(w, 2) for x, w in sorted(W.items()) if w < .98}; print(s, k, len(L), 'events:', {x: f'weight {w}, {before[x]*100:.0f}% to {now[x]*100:.0f}%' for x, w in out[f'{s} {k}'].items()})
    json.dump(out, open('table/final/weights.json', 'w'), indent=1)
