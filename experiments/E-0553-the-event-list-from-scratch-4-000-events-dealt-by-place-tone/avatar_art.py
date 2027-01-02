"""The two stories of e5719 told only when the player's own character earns the epithet (`avatar_cards`): the game's tellings 5 and 6, which no count of `cards` sees (found by folder 3, 2 January 2027). Steps and rules of rest_art.py, under the same yes (point 4310).
RUN=1 python3 avatar_art.py ; then gentle_draw.sh av1 e5719-5 e5719-6 ; gentle_file.py new e5719-5 e5719-6"""
import json, os
import rest_art as R
e = R.E['e5719']; n = len(e['cards']); e['cards'] = e['cards'] + [{**c, 'v': n + k} for k, c in enumerate(e['avatar_cards'], 1)]; ids = [f'e5719-{n + k}' for k in range(1, len(e['avatar_cards']) + 1)]
old = R.rows
def rows(i):
    L = old(i)
    for r in L: r['v'] = 0
    return L
R.G.rows = rows
if __name__ == '__main__': os.makedirs(R.D + 'av1', exist_ok=True); json.dump(ids, open(R.D + 'av1/ids.json', 'w')); R.one('av1')
