# E-0553: how often each reward and penalty of the list (events.md) stands in the random events, by star -> raw/rewards/index.html
import json, collections
E = [json.loads(l) for l in open('table/final/four.jsonl')]; R = [e for e in E if e['slot'] == 'random']
UP = {'terror': 1}  # Terror up is good
GOOD = {('good','up'):'Goods gained',('gold','up'):'Gold gained',('morale','up'):'Morale up',('work','up'):'Somebody works more',('need','free'):'A need met free',('need','slower'):'A need used up slower',('xp',''):'XP',('bond','friends'):'Two become friends',('bond','lovers'):'Two become lovers',('recruit',''):'A recruit',('captive',''):'A captive',('relic',''):'An unknown relic',('lootbox',''):'A lootbox',('quest_pay','up'):'This week\'s quest pays more',('extra_quest',''):'An extra quest',('favour','up'):'Favour up',('output','up'):'A building makes more',('terror','up'):'Terror up',('skill_item',''):'A skill item',('potion',''):'A healing potion',('training','sooner'):'Captives trained sooner'}
BAD = {('good','down'):'Goods lost',('gold','down'):'Gold lost',('morale','down'):'Morale down',('work','down'):'Somebody works less',('need','faster'):'A need used up faster',('bond','rivals'):'Two become rivals',('quest_pay','down'):'This week\'s quest pays less',('quest_harder',''):'Blood Moon effect: stronger foes, higher pay',('favour','down'):'Favour down',('output','down'):'A building makes less',('terror','down'):'Terror down',('training','later'):'Captives trained later'}
def key(d): return (d['t'], (d.get('is') if d['t'] in ('need', 'bond') else d.get('by') if d['t'] not in ('extra_quest',) else '') or '')
N = collections.Counter((e['side'], e['star']) for e in R); C = collections.defaultdict(collections.Counter); odd = collections.Counter(); O = collections.Counter()
for e in R:
    K = {key(d) for d in e['does']}
    if ('quest_harder', '') in K: K.discard(('quest_pay', 'up'))
    for k in K:
        if k not in (GOOD if e['side'] == 'good' else BAD): odd[(e['side'], k, e['star'])] += 1; O[e['side'], e['star']] += 1
        else: C[e['side'], k][e['star']] += 1
GOOD[('land_pay','')] = "A land's good week"; BAD[('quests_weary','')] = 'Dread Fog effect: squad at half health, double pay'; BAD[('land_harder','')] = 'A land in danger'
# the target share of each star's good (bad) events, 1 to 5 stars (Claude's, inside the designer's limits, D-1103 point 3979: nothing over 25% at 1 star, 20% at 2, about 15% from 3 up; no friends or lovers alone from 3 up)
CAP = [25, 20, 15, 15, 15]
WANT = dict(good={'Goods gained':[20,14,12,10,8],'Gold gained':[12,12,12,15,14],'Somebody works more':[12,5,5,5,5],'A building makes more':[9,8,9,9,9],'A need met free':[9,5,5,5,6],'A need used up slower':[4,1,0,0,0],'Morale up':[12,2,2,1,1],'Terror up':[3,3,0,0,0],'Two become friends':[6,3,0,0,0],'Two become lovers':[1,4,0,0,0],'XP':[5,5,4,4,4],'Captives trained sooner':[1,1,0,0,0],'A recruit':[1,6,9,11,12],'A captive':[0,6,8,9,10],'An unknown relic':[0,4,9,11,12],'A lootbox':[0,4,6,7,8],'A healing potion':[1,3,4,4,3],'A skill item':[2,3,4,4,3],"This week's quest pays more":[1,4,5,2,0],'An extra quest':[0,3,3,0,0],'Favour up':[1,2,3,3,5],"A land's good week":[0,2,0,0,0]},
 bad={'Goods lost':[22,14,12,10,10],'Gold lost':[13,14,15,15,14],'Somebody works less':[22,13,12,13,14],'A building makes less':[12,13,15,15,15],'A need used up faster':[11,8,12,14,15],'Morale down':[8,3,2,1,1],'Two become rivals':[5,2,0,0,0],'Terror down':[3,2,1,1,0],'Captives trained later':[1,1,0,0,0],"This week's quest pays less":[2,9,10,6,2],'Favour down':[1,7,8,9,9],'Dread Fog effect: squad at half health, double pay':[0,6,6,8,10],'Blood Moon effect: stronger foes, higher pay':[0,5,5,8,10],'A land in danger':[0,3,2,0,0]})
print('on the other side of their event:', dict(odd))
W = {1: 50, 2: 25, 3: 12, 4: 6, 5: 3}; T = sum(W.values())
def rows(side, names):
    out = []
    for k, n in names.items():
        c = [C[side, k][s] for s in range(1, 6)]; out.append([n, c, sum(c), round(sum(W[s] / T * c[s-1] / N[side, s] for s in range(1, 6)) * 100, 1)])
    return sorted(out, key=lambda r: -r[2])
G = collections.defaultdict(lambda: [[0]*5, [0]*5])
for e in R:
    for d in e['does']:
        if d['t'] == 'good': G[d['is']][d['by'] == 'down'][e['star']-1] += 1
D = dict(good=rows('good', GOOD), bad=rows('bad', BAD), n={s: [N[s, i] for i in range(1, 6)] for s in ('good', 'bad')}, goods=sorted(([k, a, b, sum(a)+sum(b)] for k, (a, b) in G.items()), key=lambda r: -r[3]))
for s in ('good', 'bad'): print(s, D['n'][s]); [print(f'  {r[0]:28}', r[1], r[2], r[3]) for r in D[s]]
assert sum(N.values()) == len(R)
for s in WANT:
    assert {r[0] for r in D[s]} == set(WANT[s]), {r[0] for r in D[s]} ^ set(WANT[s])
    print(s, [sum(v[i] for v in WANT[s].values()) for i in range(5)]); assert all(sum(v[i] for v in WANT[s].values()) == 100 for i in range(5))
    D[s] = sorted(([n, c, tot, now, WANT[s][n], round(sum(W[k+1] / T * WANT[s][n][k] for k in range(5)), 1)] for n, c, tot, now in D[s]), key=lambda r: -r[5])
    print([(r[0], r[3], r[5]) for r in D[s]])
import os
FLOOR = [5, 5, 5, 3, 3]  # and never fewer than this, so that two games differ
if os.path.exists('table/conditions/need.json'):
    J = json.load(open('table/conditions/need.json')); D['add'] = {}
    for s in WANT:
        for r in D[s]: r.append([max(J[f'{s}|{r[0]}'][i][1], FLOOR[i], round(r[4][i] * D['n'][s][i] / 100)) if r[4][i] else 0 for i in range(5)])  # its share of the star's list; never under one whole game
        D['add'][s] = [sum(max(0, r[6][i] - r[1][i]) for r in D[s]) for i in range(5)]
    print('to add', D['add'], sum(map(sum, D['add'].values()))); print('short', [(s, r[0], i + 1, r[1][i], r[6][i]) for s in WANT for r in D[s] for i in range(5) if r[6][i] > r[1][i]])
H = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event reward distribution</title>
<meta name="claude:search" content="Tables of a proposed balance of event rewards and penalties at 1 to 5 stars for a game's random events, beside the share today and the number of events that exist and that are needed. Blue cells go up, pink cells go down. A last table counts each kind of goods.">
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#070f26);--ink:light-dark(#0b1f4b,#e9eefb);--dim:light-dark(#53618a,#a3b0d4);--line:light-dark(#d9def0,#22305c);--heat:light-dark(#3f6fe0,#4a78e6);--hot:#e0115f}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Red Hat Text",system-ui,sans-serif;overflow-x:clip}
header{background:#0b1f4b;color:#fff}header,section{padding:clamp(24px,4vw,48px) max(5vw,16px)}header>*,section>*{max-width:1100px;margin-inline:auto}
h1,h2{font-family:"Red Hat Display",system-ui,sans-serif;font-weight:700;line-height:1.08;margin-block:0 12px}h1{font-size:clamp(30px,5vw,46px)}h2{font-size:28px}p{margin-block:0 8px}header p,.note{max-width:70ch}.note{margin-inline:auto;max-width:1100px;color:var(--dim)}
section{padding-bottom:8px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th{font-weight:600;text-align:right;padding:8px 10px;border-bottom:2px solid var(--ink);vertical-align:bottom}th:first-child,td:first-child{text-align:left}
td{padding:6px 10px;text-align:right;border-bottom:1px solid var(--line)}td small{display:block;font-size:13px;opacity:.8;line-height:1.2}td.hot{background:var(--hot);color:#fff;font-weight:600}b.short{background:#e0115f;color:#fff;padding:1px 6px}small.short{display:inline-block;background:#e0115f;color:#fff;opacity:1;font-weight:600;padding:1px 6px;margin-top:2px}td.zero{color:var(--dim)}td.up,b.up{background:light-dark(#cfdcff,#1f3a86)}td.down,b.down{background:light-dark(#ffd0e0,#7a1140)}b.up,b.down{padding:1px 6px}.see{font-weight:600}
footer{padding:24px max(5vw,16px) 48px}@media(max-width:600px){table{font-size:13px}th,td{padding:6px 5px}.scroll table{min-width:640px}.scroll .name{position:sticky;left:0;width:30vw;background:var(--bg)}}
</style></head><body>
<header><h1>Fewer goods, more of everything else</h1><p>The proposed share of each reward among the good events of a star, and each penalty among the bad ones. Below it: the share now, then how many events we have and how many we need. Only random events count (__N__).</p></header>
<section><p class="note"><b class="up">Blue</b> goes up by 3 points or more, <b class="down">pink</b> goes down by 3 or more. <b class="short">has 1, needs 9</b> marks where we are short of events. <b>In play</b> weighs the stars by how often they come: 50, 25, 12, 6 and 3 weeks in 100.</p></section>
<section><h2>Good events</h2><div class="scroll"><table id="good"></table></div></section>
<section><h2>Bad events</h2><div class="scroll"><table id="bad"></table></div></section>
<section><p class="note"><b>Needs</b> is the reward\'s proposed share of all the good (or bad) events we have at that star, and never fewer than one whole game of 330 random events uses up without repeating. An event with two effects counts in both rows today, so the shares now can add up to a little more than 100%. __ODD__</p></section>
<section><h2>Which goods</h2><p class="note">Number of events that give or take each good.</p><div class="scroll"><table id="goods"></table></div></section>
<footer class="note">Not used by any random event: a building's Effectiveness, one good's use, wages. </footer>
<script>{const D=__D__,$=i=>document.getElementById(i),S=[1,2,3,4,5];
const pc=x=>x===0?'–':x<1?'<1%':Math.round(x)+'%';
const cell=(w,n,c,m)=>{const u=w-n;return w||c?`<td class="${u>=3?'up':u<=-3?'down':''}">${pc(w)}<small>now ${pc(n)}</small>${c===null?'':`<small class="${m>c?'short':''}">${w?`has ${c}, needs ${m}`:`has ${c}, unused`}</small>`}</td>`:'<td class="zero">–</td>'};
for(const k of['good','bad'])$(k).innerHTML='<thead><tr><th class="name">Effect</th>'+S.map(s=>`<th>${s}★</th>`).join('')+'<th>In play</th></tr></thead><tbody>'+
D[k].map(r=>`<tr><td class="name">${r[0]}</td>`+r[1].map((c,i)=>cell(r[4][i],100*c/D.n[k][i],c,r[6][i])).join('')+cell(r[5],r[3],null)+'</tr>').join('')+
'<tr><td class="name"><b>Events now</b></td>'+D.n[k].map(n=>`<td><b>${n}</b></td>`).join('')+'<td></td></tr><tr><td class="name"><b>Events to add</b></td>'+D.add[k].map(n=>`<td><b>${n}</b></td>`).join('')+'<td></td></tr></tbody>';
$('goods').innerHTML='<thead><tr><th class="name">Good</th>'+S.map(s=>`<th>${s}★</th>`).join('')+'<th>Given</th><th>Taken</th><th>All</th></tr></thead><tbody>'+D.goods.map(r=>`<tr><td class="name">${r[0]}</td>`+S.map((s,i)=>r[1][i]+r[2][i]).map(n=>n?`<td>${n}</td>`:'<td class="zero">–</td>').join('')+`<td>${r[1].reduce((a,b)=>a+b)}</td><td>${r[2].reduce((a,b)=>a+b)}</td><td class="see">${r[3]}</td></tr>`).join('')+'</tbody>'}</script></body></html>'''
o = sum(O.values()); H = H.replace('__N__', f'{len(R):,}').replace('__D__', json.dumps(D)).replace('__ODD__', '')
if __name__ == '__main__': open('raw/rewards/index.html', 'w').write(H)
g = sum(1 for e in R if any(d['t'] == 'good' for d in e['does'])); print('events with goods', g, round(100*g/len(R), 1), {s: round(100*sum(1 for e in R if e['star']==s and any(d['t']=='good' for d in e['does']))/sum(1 for e in R if e['star']==s)) for s in range(1, 6)})
