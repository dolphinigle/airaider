# E-0553, D-1103 point 3989: python3 category_page.py -> raw/rewards/index.html (artifact "Event reward distribution"): the category events, settled and proposed, by star
import collections, os, re
os.environ.setdefault('EVD', 'table/run/')
import fill as F, reward_table as T
M = collections.Counter((k, by, s) for k, _, s, by in F.missing()); cell = lambda k, by: [M[k, by, s] for s in range(1, 6)]
NEEDS = ('food', 'drink', 'hygiene', 'clothing', 'leisure', 'quarters', 'medicine')
have = collections.Counter((d['need'], d['is'], e['star']) for e in T.R for d in e['does'] if d['t'] == 'need' and d['who'] == 'mercs')
need = lambda k: [sum(not have[n, k, s] for n in NEEDS) for s in range(1, 6)]  # one event a need and a star: the empty places
SET = [('A building makes more', '25 buildings', 'good', cell('output', 'up')), ('A building makes less', '25 buildings', 'bad', cell('output', 'down')), ('Favour up with a faction', '9 factions', 'good', cell('favour', 'up')), ('Favour down with a faction', '9 factions', 'bad', cell('favour', 'down')),
 ("A land's good week: quests there pay more gold", '14 kinds of land', 'good', [0, 14, 14, 14, 0]), ('A land in danger: stronger enemies there, and more pay', '14 kinds of land', 'bad', [0, 14, 14, 14, 0]),
 ("Quests in a faction's region give extra favour with it; at least one is on the board", '9 factions', 'good', [0, 9, 9, 9, 0]), ("All of this week's quests come from one faction", '9 factions', 'good', [0, 9, 0, 0, 0])]
OK = [('Bounty: quests against one kind of enemy pay more; at least one is on the board', '36 enemy factions', 'good', [0, 36, 0, 0, 0]), ('Enemy on the rise: one kind of enemy is stronger, and its quests pay more', '36 enemy factions', 'bad', [0, 0, 36, 0, 0]), ('Skill book: a book that teaches one skill', '21 skills', 'good', [0, 21, 0, 0, 0]), ('Skill week: everybody with one skill gains XP in it', '21 skills', 'good', [0, 21, 0, 0, 0]),
 ('A recruit from one people', '9 peoples', 'good', [0, 0, 0, 9, 9]), ('A captive from one people', '9 peoples', 'good', [0, 0, 0, 9, 9]), ("Need met free: one of the mercs' needs costs nothing", '7 needs', 'good', need('free')), ('Need used up faster', '7 needs', 'bad', need('faster')), ('Blood Moon', 'one a star', 'bad', [0, 1, 1, 1, 1]), ('Dread Fog', 'one a star', 'bad', [0, 1, 1, 1, 1]), ('Faction treasure: a relic or a lootbox', '9 factions', 'good', [0, 0, 0, 9, 9])]
SET += OK  # the designer's yes, point 3990
PRO = [('One faction pays less for its quests', '9 factions', 'bad', [0, 0, 9, 9, 9])]
tot = lambda L, i=None: sum(sum(r[3]) if i is None else r[3][i] for r in L)
def table(L):
    row = lambda r: f'<tr><td class="name">{r[0]}</td><td class="one">{r[1]}</td><td class="one">{r[2].capitalize()}</td>' + ''.join(f'<td>{n}</td>' if n else '<td class="zero">–</td>' for n in r[3]) + f'<td><b>{sum(r[3])}</b></td></tr>'
    return '<div class="scroll"><table><thead><tr><th class="name">Category</th><th class="one">One for each of</th><th class="one">Side</th>' + ''.join(f'<th>{i}★</th>' for i in range(1, 6)) + '<th>Events</th></tr></thead><tbody>' + ''.join(map(row, L)) + '<tr class="sum"><td class="name">Together</td><td></td><td></td>' + ''.join(f'<td>{tot(L, i)}</td>' for i in range(5)) + f'<td>{tot(L)}</td></tr></tbody></table></div>'
def allrow():
    out = ''
    for s in ('good', 'bad'):
        X = [r for r in SET + PRO if r[2] == s]; out += f'<tr><td class="name">{s.capitalize()} events: we have</td>' + ''.join(f'<td>{n:,}</td>' for n in T.D['n'][s]) + f'<td>{sum(T.D["n"][s]):,}</td></tr><tr><td class="name">{s.capitalize()} events: new, agreed</td>' + ''.join(f'<td>{sum(r[3][i] for r in X if r in SET)}</td>' for i in range(5)) + f'<td>{sum(sum(r[3]) for r in X if r in SET)}</td></tr><tr><td class="name">{s.capitalize()} events: new, proposed</td>' + ''.join(f'<td>{sum(r[3][i] for r in X if r in PRO)}</td>' for i in range(5)) + f'<td>{sum(sum(r[3]) for r in X if r in PRO)}</td></tr>'
    return '<div class="scroll"><table><thead><tr><th class="name"></th>' + ''.join(f'<th>{i}★</th>' for i in range(1, 6)) + '<th>All</th></tr></thead><tbody>' + out + '</tbody></table></div>'
css = re.search(r'<style>(.*?)</style>', T.H, re.S).group(1) + 'tr.sum td{border-top:2px solid var(--ink);font-weight:600}th.one,td.one{text-align:left;white-space:nowrap}td.one{color:var(--dim)}td.name{min-width:240px}'
body = f'''<header><h1>Category events to write</h1><p>{tot(SET)} agreed and {tot(PRO)} proposed, {tot(SET + PRO)} together. Nothing is written yet.</p></header>
<section><h2>Agreed: {tot(SET)}</h2>{table(SET)}<p class="note">Buildings, favour and needs count only the events that are missing. Morale and Prestige buildings are left out. "A land in danger" is counted at 2★, 3★ and 4★, like the good week.</p></section>
<section><h2>One more, proposed: {tot(PRO)}</h2>{table(PRO)}</section>
<section><h2>All random events by star</h2>{allrow()}</section>'''
H = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event reward distribution</title><meta name="claude:search" content="The sets of new random events for a mercenary company game: one for each building, faction, land, enemy, skill and need, by star, settled and proposed."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>' + css + '</style></head><body>' + body + '</body></html>'
if __name__ == '__main__': open('raw/rewards/index.html', 'w').write(H); print('\nPAGE', tot(SET), tot(PRO), len(H)); print(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', body)))
