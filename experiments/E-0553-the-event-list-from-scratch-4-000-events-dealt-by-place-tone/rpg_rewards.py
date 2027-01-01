"""The reward table (reward_table.py, its targets) with the RPG events in, and the 27 of round three with their first and their shifted effects -> table/rpg/PICKS3.md (D-1103 point 4328)"""
import json, io, contextlib, collections
with contextlib.redirect_stdout(io.StringIO()):
    import weights as WT
T = WT.T; T.BAD[('injury', '')] = 'An injury'
J = lambda f: [json.loads(l) for l in open(f'table/rpg/{f}.jsonl')]
OLD, NEW = J('written') + J('written2'), J('written3')
IDEA = {l.split(' | ')[0]: [x.strip() for x in l.split(' | ')] for l in open('table/rpg/ideas3.txt') if ' | ' in l}
AS = {"lootbox": 'A lootbox', "clothing need met free": 'A need met free', "drink need met free": 'A need met free', "free-time need met free": 'A need met free', "lasts longer": 'A need used up slower', "used up faster": 'A need used up faster', "morale": 'Morale', "pays more": "This week's quest pays more", "pays less": "This week's quest pays less", "favour": 'Favour up', "likes us more": 'Favour up', "become friends": 'Two become friends', "captive": 'A captive', "potion": 'A healing potion', "relic": 'An unknown relic', "xp": 'XP', "joins us": 'A recruit', "works less": 'Somebody works less', "terror up": 'Terror up', "terror down": 'Terror down', "gold": 'Gold'}
def first(t, side):
    for k, v in AS.items():
        if k in IDEA[t][3].lower(): return {'Morale': 'Morale up' if side == 'good' else 'Morale down', 'Gold': 'Gold gained' if side == 'good' else 'Gold lost'}.get(v, v)
base = T.R + OLD; n = collections.Counter((e['side'], e['star']) for e in base); C = collections.Counter((e['side'], e['star'], x) for e in base for x in WT.names(e))
pct = lambda s, k, x: 100 * C[s, k, x] / n[s, k]; want = lambda s, k, x: T.WANT[s].get(x, [0]*5)[k-1]
out = []; better = worse = 0
for i, e in enumerate(NEW):
    s, k = e['side'], e['star']; b = sorted(WT.names(e))[0]; a = first(e['pick'], s); k0 = int(IDEA[e['pick']][2][0])
    f = lambda k, x: f'{pct(s, k, x):.1f}% of {want(s, k, x)}%'
    out.append((f"e{8268+i}", e['pick'], k0, k, s, a, f(k0, a), b, f(k, b), 'kept' if (a, k0) == (b, k) else 'moved'))
if __name__ == '__main__':
    H = '# The 27 picked from the third round of ideas, and how their effects were moved\n\nThe designer (D-1103 point 4328): "do check our intended reward table to make things balanced and see if you can shift the results around". Each percentage is the share of that star\'s good (or bad) random events that give this now, with the first 64 RPG events in, beside its target (`reward_table.py`). Made by `rpg_rewards.py`.\n\n| Id | Title | Star | First effect | now, target | Effect | now, target | |\n|---|---|---|---|---|---|---|---|\n'
    open('table/rpg/PICKS3.md', 'w').write(H + ''.join(f"| {r[0]} | {r[1]} | {r[3]}★ {r[4]}{'' if r[2] == r[3] else f' (was {r[2]}★)'} | {r[5]} | {r[6]} | {r[7]} | {r[8]} | {r[9]} |\n" for r in out))
    for r in out: print(*r, sep=' | ')
    full = sum(1 for r in out if float(r[6].split('%')[0]) >= float(r[6].split('of ')[1][:-1])); fn = sum(1 for r in out if float(r[8].split('%')[0]) >= float(r[8].split('of ')[1][:-1]))
    print('in a row already full: first', full, 'now', fn, '| moved', sum(r[9] == 'moved' for r in out), '| good', sum(r[4] == 'good' for r in out), '| stars', collections.Counter(r[3] for r in out))
    print('the 64 in full rows:', collections.Counter((e['star'], x) for e in OLD for x in WT.names(e) if want(e['side'], e['star'], x) and pct(e['side'], e['star'], x) >= want(e['side'], e['star'], x)))
