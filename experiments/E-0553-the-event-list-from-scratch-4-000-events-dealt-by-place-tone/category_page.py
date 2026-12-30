# E-0553, D-1103 point 3989: python3 category_page.py -> raw/rewards/index.html (artifact "Event reward distribution"): the category events, settled and proposed, by star
import collections, os, re
os.environ.setdefault('EVD', 'table/run/')
import fill as F, reward_table as T, weights as W
M = collections.Counter((k, by, s) for k, _, s, by in F.missing()); cell = lambda k, by: [M[k, by, s] for s in range(1, 6)]
NEEDS = ('food', 'drink', 'hygiene', 'clothing', 'leisure', 'quarters', 'medicine')
have = collections.Counter((d['need'], d['is'], e['star']) for e in T.R for d in e['does'] if d['t'] == 'need' and d['who'] == 'mercs')
need = lambda k, stars=(1, 2, 3, 4, 5): [sum(not have[n, k, s] for n in NEEDS) if s in stars else 0 for s in range(1, 6)]  # one event a need and a star: the empty places
SET = [('A building makes more', '25 buildings', 'good', cell('output', 'up')), ('A building makes less', '25 buildings', 'bad', cell('output', 'down')), ('Favour up with a faction', '9 factions', 'good', cell('favour', 'up')), ('Favour down with a faction', '9 factions', 'bad', cell('favour', 'down')),
 ("A land's good week: quests there pay more gold", '14 kinds of land', 'good', [0, 14, 14, 14, 0]), ('A land in danger: stronger enemies there, and more pay', '14 kinds of land', 'bad', [0, 14, 14, 14, 0]),
 ("Quests in a faction's region give extra favour with it; at least one is on the board", '9 factions', 'good', [0, 9, 9, 9, 0]), ("All of this week's quests come from one faction", '9 factions', 'good', [0, 9, 0, 0, 0])]
OK = [('Bounty: quests against one kind of enemy pay more; at least one is on the board', '36 enemy factions', 'good', [0, 36, 0, 0, 0]), ('Enemy on the rise: one kind of enemy is stronger, and its quests pay more', '36 enemy factions', 'bad', [0, 0, 36, 0, 0]), ('Skill book: a book that teaches one skill', '21 skills', 'good', [0, 21, 0, 0, 0]), ('Skill week: everybody with one skill gains XP in it', '21 skills', 'good', [0, 21, 0, 0, 0]),
 ('A recruit from one people', '9 peoples', 'good', [0, 0, 0, 9, 9]), ('A captive from one people', '9 peoples', 'good', [0, 0, 0, 9, 9]), ("Need met free: one of the mercs' needs costs nothing", '7 needs', 'good', need('free')), ('Need used up faster', '7 needs', 'bad', need('faster')), ('Need used up slower', '7 needs', 'good', need('slower', (2, 3))), ('Blood Moon', 'one a star', 'bad', [0, 1, 1, 1, 1]), ('Dread Fog', 'one a star', 'bad', [0, 1, 1, 1, 1]), ('Faction treasure: a relic or a lootbox', '9 factions', 'good', [0, 0, 0, 9, 9])]
SET += OK  # the designer's yes, point 3990
PRO = []  # one faction pays less for its quests, 27: "not necessary", point 3992
tot = lambda L, i=None: sum(sum(r[3]) if i is None else r[3][i] for r in L)
def table(L):
    row = lambda r: f'<tr><td class="name">{r[0]}</td><td class="one">{r[1]}</td><td class="one">{r[2].capitalize()}</td>' + ''.join(f'<td>{n}</td>' if n else '<td class="zero">–</td>' for n in r[3]) + f'<td><b>{sum(r[3])}</b></td></tr>'
    return '<div class="scroll"><table><thead><tr><th class="name">Category</th><th class="one">One for each of</th><th class="one">Side</th>' + ''.join(f'<th>{i}★</th>' for i in range(1, 6)) + '<th>Events</th></tr></thead><tbody>' + ''.join(map(row, L)) + '<tr class="sum"><td class="name">Together</td><td></td><td></td>' + ''.join(f'<td>{tot(L, i)}</td>' for i in range(5)) + f'<td>{tot(L)}</td></tr></tbody></table></div>'
def allrow():
    out = ''
    for s in ('good', 'bad'):
        X = [r for r in SET + PRO if r[2] == s]; out += f'<tr><td class="name">{s.capitalize()} events: we have</td>' + ''.join(f'<td>{n:,}</td>' for n in T.D['n'][s]) + f'<td>{sum(T.D["n"][s]):,}</td></tr><tr><td class="name">{s.capitalize()} events: new, agreed</td>' + ''.join(f'<td>{sum(r[3][i] for r in X if r in SET)}</td>' for i in range(5)) + f'<td>{sum(sum(r[3]) for r in X if r in SET)}</td></tr><tr><td class="name">{s.capitalize()} events: new, proposed</td>' + ''.join(f'<td>{sum(r[3][i] for r in X if r in PRO)}</td>' for i in range(5)) + f'<td>{sum(sum(r[3]) for r in X if r in PRO)}</td></tr>'
    return '<div class="scroll"><table><thead><tr><th class="name"></th>' + ''.join(f'<th>{i}★</th>' for i in range(1, 6)) + '<th>All</th></tr></thead><tbody>' + out + '</tbody></table></div>'
ROW = {'A building makes more': 'A building makes more', 'A building makes less': 'A building makes less', 'Favour up': 'Favour up', 'Favour down': 'Favour down', "A land's good": "A land's good week", 'A land in danger': 'A land in danger', 'Quests in a fac': 'Quests in a region give extra favour', "All of this": "All quests from one faction", 'Bounty': 'Bounty on one kind of enemy', 'Enemy on': 'One kind of enemy is stronger', 'Skill book': 'A skill item', 'Skill week': 'XP', 'A recruit': 'A recruit', 'A captive': 'A captive', 'Need met': 'A need met free', 'Need used up f': 'A need used up faster', 'Need used up s': 'A need used up slower', 'Blood': 'Blood Moon', 'Dread': 'Dread Fog'}
short = lambda x: 'Blood Moon' if x.startswith('Blood') else 'Dread Fog' if x.startswith('Dread') else x
def shares(s, k, new, weighted):  # -> effect: (share in %, events)
    L = [{short(x) for x in W.names(e)} for e in T.R if e['side'] == s and e['star'] == k]
    for r in SET if new else []:
        if r[2] == s and r[3][k-1]:
            if r[0].startswith('Faction treasure'): L += [{'An unknown relic' if i % 2 == k % 2 else 'A lootbox'} for i in range(r[3][k-1])]
            else: L += [{next(v for a, v in ROW.items() if r[0].startswith(a))}] * r[3][k-1]
    w = collections.defaultdict(lambda: 1.0); caps = W.CAPS(k) if weighted else {}
    def now():
        V = [(min([w[x] for x in n] or [1]), n) for n in L]; S = sum(v for v, _ in V); return {x: sum(v for v, n in V if x in n) / S for x in {y for _, n in V for y in n}}
    for _ in range(300 if caps else 0):
        for x, v in now().items():
            if x in caps and v < 1: c = caps[x]; w[x] = min(1, w[x] * (c / v * (1 - v) / (1 - c)) ** .5)
    return {x: (100 * v, sum(x in n for n in L)) for x, v in now().items()}
SH = {s: [(shares(s, k, 0, 0), shares(s, k, 1, 1)) for k in range(1, 6)] for s in ('good', 'bad')}
pc = lambda v: '–' if not v else '<1%' if v < .5 else f'{v:.0f}%'
def dist(s):
    A = SH[s]; X = sorted({x for a, b in A for x in b}, key=lambda x: -sum(b.get(x, (0, 0))[0] for a, b in A)); out = ''
    for x in X:
        out += f'<tr><td class="name">{x}</td>'
        for a, b in A:
            o, n = a.get(x, (0, 0)), b.get(x, (0, 0)); out += '<td class="zero">–</td>' if not n[1] else f'<td><b>{pc(n[0]).replace("<", "&lt;")}</b><small>was {pc(o[0]).replace("<", "&lt;").replace("–", "0%")}</small></td>'
        out += '</tr>'
    return '<div class="scroll"><table><thead><tr><th class="name">Effect</th>' + ''.join(f'<th>{i}★</th>' for i in range(1, 6)) + '</tr></thead><tbody>' + out + '</tbody></table></div>'
css = re.search(r'<style>(.*?)</style>', T.H, re.S).group(1) + 'tr.sum td{border-top:2px solid var(--ink);font-weight:600}th.one,td.one{text-align:left;white-space:nowrap}td.one{color:var(--dim)}td.name{min-width:240px}'
body = f'''<header><h1>Event reward distribution</h1><p>What a random event gives or takes, once the {tot(SET)} new events are in and goods and gold come up less often. Nothing is written yet.</p></header>
<section><p class="note">Each number is the share of that star's good or bad events with this effect. Small: the share today, with every event equally likely. An event with two effects counts in both rows, so a column can add up to a little more than 100%.</p></section>
<section><h2>Good events</h2>{dist("good")}</section>
<section><h2>Bad events</h2>{dist("bad")}</section>
<section><h2>The {tot(SET)} new events</h2>{table(SET)}<p class="note">Buildings, favour and needs count only the events that are missing. Morale and Prestige buildings are left out.</p></section>'''
H = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event reward distribution</title><meta name="claude:search" content="The sets of new random events for a mercenary company game: one for each building, faction, land, enemy, skill and need, and the share of each reward by star."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>' + css + '</style></head><body>' + body + '</body></html>'
if __name__ == '__main__': open('raw/rewards/index.html', 'w').write(H); print('\nPAGE', tot(SET), tot(PRO), len(H)); [print(f'{s} | {x:36}', ' '.join(f'{pc(a.get(x, (0, 0))[0]):>4}>{pc(b.get(x, (0, 0))[0]):<4}({b.get(x, (0, 0))[1]:3})' for a, b in SH[s])) for s in SH for x in sorted({x for _, b in SH[s] for x in b}, key=lambda x: -sum(b.get(x, (0, 0))[0] for _, b in SH[s]))]
