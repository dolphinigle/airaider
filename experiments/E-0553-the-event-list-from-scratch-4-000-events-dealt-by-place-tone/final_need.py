# E-0553, D-1103 points 3984 to 3988: python3 final_need.py [page] -> what has to be written, by effect and star -> table/conditions/to-write.json, and the page raw/rewards/index.html ("Event reward distribution")
# How many: as many events as the weights take away (goods over 25%, gold over 15% at 4 and 5 stars), by star and side. First one event a building and star, one a faction and star; the rest to the scarcest effects.
import collections, html, json, os, re, sys
os.environ.setdefault('EVD', 'table/run/')
import reward_table as T, fill as F, weights as W
G = ('good', 'bad'); OUT = {'good': 'A building makes more', 'bad': 'A building makes less'}; FAV = {'good': 'Favour up', 'bad': 'Favour down'}; h = html.escape
CUT = {'good': [('Goods gained', .25), ('Gold gained', .15)], 'bad': [('Goods lost', .25), ('Gold lost', .15)]}
NO = {'Goods gained', 'Goods lost', 'Gold gained', 'Gold lost', 'Morale up', 'Morale down', 'Two become friends', 'Two become lovers', 'Two become rivals', 'Terror up', 'Somebody works less'}  # enough of these
C = {s: {r[0]: r[1] for r in T.D[s]} for s in G}; N = T.D['n']
lost = {s: [[max(0, C[s][x][i] - c * N[s][i]) if x.startswith('Goods') or i >= 3 else 0 for x, c in CUT[s]] for i in range(5)] for s in G}; target = {s: [round(sum(l)) for l in lost[s]] for s in G}
add = {s: {x: [0] * 5 for x in C[s]} for s in G}
for k, x, st, by in F.missing(): s = 'good' if by == 'up' else 'bad'; add[s][(OUT if k == 'output' else FAV)[s]][st-1] += 1
first = {s: [sum(add[s][x][i] for x in add[s]) for i in range(5)] for s in G}
WANT1 = {'bad': {'A building makes less': 12, 'A need used up faster': 6, "This week's quest pays less": 6, 'Favour down': 4, 'Captives trained later': 2, 'Terror down': 2}}  # 1 star has no Dread Fog, Blood Moon or land in danger
for s in G:
    for i in range(5):
        w = {x: v[i] for x, v in T.WANT[s].items() if v[i] and x not in NO}; w = WANT1[s] if i == 0 and s in WANT1 else w
        while sum(add[s][x][i] for x in add[s]) < target[s][i]:
            o = [x for x in w if x != OUT[s] or C[s][x][i] + add[s][x][i] < 2 * 25]; add[s][min(o, key=lambda x: (C[s][x][i] + add[s][x][i]) / w[x])][i] += 1
write = {s: [sum(add[s][x][i] for x in add[s]) for i in range(5)] for s in G}
def after(s, i):  # the shares with the new events in and the weights on
    n = {x: C[s][x][i] + add[s][x][i] for x in C[s]}; tot = N[s][i] + write[s][i]; caps = W.CAPS(i + 1); w = dict.fromkeys(n, 1.0)
    for _ in range(300):
        S = tot - sum((1 - w[x]) * n[x] for x in caps if x in n)
        for x in caps:
            if n.get(x): w[x] = min(1, caps[x] / (1 - caps[x]) * (S - w[x] * n[x]) / n[x])
    S = tot - sum((1 - w[x]) * n[x] for x in caps if x in n); return {x: 100 * w[x] * n[x] / S for x in n}, {x: w[x] for x in caps if n.get(x) and w[x] < .98}
def page():
    css = re.search(r'<style>(.*?)</style>', T.H, re.S).group(1) + '.new{display:inline-block;background:#e0115f;color:#fff;font-weight:600;padding:1px 7px}tr.sum td{border-top:2px solid var(--ink);font-weight:600}.dim{color:var(--dim)}'
    def lostrow(s):
        out = ''
        for i in range(5):
            g, a = lost[s][i]; x, y = CUT[s][0][0], CUT[s][1][0]; p = lambda q: 100 * C[s][q][i] / N[s][i]; t = f'{p(x):.0f}% → {min(25, p(x)):.0f}%'; u = f'{p(y):.0f}% → 15%' if a else '–'
            out += f'<tr><td class="name">{s.capitalize()} {i+1}★</td><td>{N[s][i]:,}</td><td>{t}</td><td>{u}</td><td>{target[s][i]}</td><td>{first[s][i]}</td><td><b>{write[s][i]}</b></td></tr>'
        return out
    def tab(s):
        A = [after(s, i)[0] for i in range(5)]; R = ''
        for x in sorted(C[s], key=lambda x: (-sum(add[s][x]), -sum(C[s][x]))):
            R += f'<tr><td class="name">{h(x)}</td>' + ''.join((f'<td>{C[s][x][i]}' + (f' <span class="new">+{add[s][x][i]}</span>' if add[s][x][i] else '') + f'<small>{"&lt;1" if A[i][x] < .5 else round(A[i][x])}%</small></td>') if C[s][x][i] + add[s][x][i] else '<td class="zero">–</td>' for i in range(5)) + f'<td><b>{sum(add[s][x]) or "–"}</b></td></tr>'
        return '<div class="scroll"><table><thead><tr><th class="name">Effect</th>' + ''.join(f'<th>{i}★</th>' for i in range(1, 6)) + '<th>To write</th></tr></thead><tbody>' + R + '<tr class="sum"><td class="name">To write</td>' + ''.join(f'<td>{n}</td>' for n in write[s]) + f'<td>{sum(write[s])}</td></tr></tbody></table></div>'
    tot = sum(map(sum, write.values()))
    body = f'<header><h1>{tot} events to write</h1><p>Goods come up less often now, so other events take their place: for every goods or gold event that the lower weight takes away, one new event is written. Only random events count. Nothing is written yet.</p></header><section><h2>How many are lost</h2><div class="scroll"><table><thead><tr><th class="name">Events</th><th>We have</th><th>Goods</th><th>Gold</th><th>Lost</th><th>One a building and a faction</th><th>To write</th></tr></thead><tbody>{lostrow("good")}{lostrow("bad")}</tbody></table></div><p class="note">Lost is the share that goes away, times the events we have. Where one event for each building and each faction needs more than that, the bigger number counts.</p></section><section><p class="note">In the tables below: the events we have, <span class="new">+new ones</span>, and the share of the star\'s good or bad events afterwards. An event with two effects counts in both rows.</p></section><section><h2>Good events</h2>{tab("good")}</section><section><h2>Bad events</h2>{tab("bad")}</section>'
    H = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event reward distribution</title><meta name="claude:search" content="How many new random events a game needs for each reward and penalty at 1 to 5 stars, beside the events it has and the share of each afterwards.">' + '<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>' + css + '</style></head><body>' + body + '</body></html>'
    open('raw/rewards/index.html', 'w').write(H); print('page', len(H))
if __name__ == '__main__':
    json.dump(add, open('table/conditions/to-write.json', 'w'), indent=0); print('\nNEED')
    for s in G:
        print(s, 'have', N[s], 'lost', [[round(v, 1) for v in l] for l in lost[s]], 'target', target[s], 'first', first[s], 'write', write[s], sum(write[s])); A = [after(s, i) for i in range(5)]; print('   weights', [{x: round(v, 2) for x, v in a[1].items()} for a in A])
        for x in sorted(C[s], key=lambda x: -sum(add[s][x])): print(f'  {x[:30]:30}', ' '.join(f'{C[s][x][i]:4}+{add[s][x][i]:<3}{A[i][0][x]:3.0f}%' for i in range(5)), '|', sum(add[s][x]))
    if sys.argv[1:] == ['page']: page()
