# E-0553: how often each reward and penalty of the list (events.md) stands in the random events, by star -> raw/rewards/index.html
import json, collections
E = [json.loads(l) for l in open('table/final/four.jsonl')]; R = [e for e in E if e['slot'] == 'random']
UP = {'terror': 1}  # Terror up is good
GOOD = {('good','up'):'Goods gained',('gold','up'):'Gold gained',('morale','up'):'Morale up',('work','up'):'Somebody works more',('need','free'):'A need met free',('need','slower'):'A need used up slower',('xp',''):'XP',('bond','friends'):'Two become friends',('bond','lovers'):'Two become lovers',('recruit',''):'A recruit',('captive',''):'A captive',('relic',''):'An unknown relic',('lootbox',''):'A lootbox',('quest_pay','up'):'This week\'s quest pays more',('extra_quest',''):'An extra quest',('favour','up'):'Favour up',('output','up'):'A building makes more',('terror','up'):'Terror up',('skill_item',''):'A skill item',('potion',''):'A healing potion',('training','sooner'):'Captives trained sooner'}
BAD = {('good','down'):'Goods lost',('gold','down'):'Gold lost',('morale','down'):'Morale down',('work','down'):'Somebody works less',('need','faster'):'A need used up faster',('bond','rivals'):'Two become rivals',('quest_pay','down'):'This week\'s quest pays less',('quest_harder',''):'Stronger foes, higher pay',('favour','down'):'Favour down',('output','down'):'A building makes less',('terror','down'):'Terror down',('training','later'):'Captives trained later'}
def key(d): return (d['t'], (d.get('is') if d['t'] in ('need', 'bond') else d.get('by') if d['t'] not in ('extra_quest',) else '') or '')
N = collections.Counter((e['side'], e['star']) for e in R); C = collections.defaultdict(collections.Counter); odd = collections.Counter(); O = collections.Counter()
for e in R:
    K = {key(d) for d in e['does']}
    if ('quest_harder', '') in K: K.discard(('quest_pay', 'up'))
    for k in K:
        if k not in (GOOD if e['side'] == 'good' else BAD): odd[(e['side'], k, e['star'])] += 1; O[e['side'], e['star']] += 1
        else: C[e['side'], k][e['star']] += 1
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
H = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event reward distribution</title>
<meta name="claude:search" content="Tables of how often each event reward and penalty is used at 1 to 5 stars in the random events of a game. Cells show the share of that star's good or bad events, shaded by size, with the number of events beneath. A last table counts each kind of goods.">
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#070f26);--ink:light-dark(#0b1f4b,#e9eefb);--dim:light-dark(#53618a,#a3b0d4);--line:light-dark(#d9def0,#22305c);--heat:light-dark(#3f6fe0,#4a78e6);--hot:#e0115f}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Red Hat Text",system-ui,sans-serif;overflow-x:clip}
header{background:#0b1f4b;color:#fff}header,section{padding:clamp(24px,4vw,48px) max(5vw,16px)}header>*,section>*{max-width:1100px;margin-inline:auto}
h1,h2{font-family:"Red Hat Display",system-ui,sans-serif;font-weight:700;line-height:1.08;margin-block:0 12px}h1{font-size:clamp(30px,5vw,46px)}h2{font-size:28px}p{margin-block:0 8px}header p,.note{max-width:70ch}.note{margin-inline:auto;max-width:1100px;color:var(--dim)}
section{padding-bottom:8px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th{font-weight:600;text-align:right;padding:8px 10px;border-bottom:2px solid var(--ink);vertical-align:bottom}th:first-child,td:first-child{text-align:left}
td{padding:6px 10px;text-align:right;border-bottom:1px solid var(--line)}td small{display:block;font-size:13px;opacity:.8;line-height:1.2}td.hot{background:var(--hot);color:#fff;font-weight:600}td.zero{color:var(--dim)}.see{font-weight:600}
footer{padding:24px max(5vw,16px) 48px}@media(max-width:600px){table{font-size:13px}th,td{padding:6px 5px}.scroll .name{position:sticky;left:0;width:34vw;background:var(--bg)}}
</style></head><body>
<header><h1>Goods make up almost half of all event rewards</h1><p>__N__ random events, by star. Each cell is the share of that star's good (or bad) events that have the effect, with the number of events below it. Pink is 40% or more.</p></header>
<section><h2>Good events</h2><div class="scroll"><table id="good"></table></div></section>
<section><h2>Bad events</h2><div class="scroll"><table id="bad"></table></div></section>
<section><p class="note"><b>In play</b> is how often a player would meet it among good (or bad) events, since 1★ events come far more often than 5★. It assumes that every event's trigger fits equally often. An event with two effects counts in both rows, so columns can add up to more than 100%. __ODD__</p></section>
<section><h2>Which goods</h2><p class="note">Number of events that give or take each good.</p><div class="scroll"><table id="goods"></table></div></section>
<footer class="note">Not used by any random event: a building's Effectiveness, one good's use, wages. Blood Moon, Dread Fog and the two land effects are on the list, but their events are not in yet.</footer>
<script>{const D=__D__,$=i=>document.getElementById(i),S=[1,2,3,4,5];
const pc=x=>x===0?'–':x<1?'<1%':Math.round(x)+'%';
for(const k of['good','bad'])$(k).innerHTML='<thead><tr><th class="name">Effect</th>'+S.map(s=>`<th>${s}★</th>`).join('')+'<th>All</th><th>In play</th></tr></thead><tbody>'+
D[k].map(r=>`<tr><td class="name">${r[0]}</td>`+r[1].map((c,i)=>{const p=100*c/D.n[k][i];return c?`<td class="${p>=40?'hot':''}" ${p<40?`style="background:color-mix(in srgb,var(--heat) ${Math.min(60,p*1.6).toFixed(0)}%,transparent)"`:''}>${pc(p)}<small>${c}</small></td>`:'<td class="zero">–</td>'}).join('')+`<td>${r[2]}</td><td class="see">${pc(r[3])}</td></tr>`).join('')+
'<tr><td class="name"><b>Events</b></td>'+D.n[k].map(n=>`<td><b>${n}</b></td>`).join('')+`<td><b>${D.n[k].reduce((a,b)=>a+b)}</b></td><td></td></tr></tbody>`;
$('goods').innerHTML='<thead><tr><th class="name">Good</th>'+S.map(s=>`<th>${s}★</th>`).join('')+'<th>Given</th><th>Taken</th><th>All</th></tr></thead><tbody>'+D.goods.map(r=>`<tr><td class="name">${r[0]}</td>`+S.map((s,i)=>r[1][i]+r[2][i]).map(n=>n?`<td>${n}</td>`:'<td class="zero">–</td>').join('')+`<td>${r[1].reduce((a,b)=>a+b)}</td><td>${r[2].reduce((a,b)=>a+b)}</td><td class="see">${r[3]}</td></tr>`).join('')+'</tbody>'}</script></body></html>'''
o = sum(O.values()); H = H.replace('__N__', f'{len(R):,}').replace('__D__', json.dumps(D)).replace('__ODD__', f'{o} side effects that go against their event (a bad event that also gives something, or the other way round) are left out.' if o else '')
open('raw/rewards/index.html', 'w').write(H)
g = sum(1 for e in R if any(d['t'] == 'good' for d in e['does'])); print('events with goods', g, round(100*g/len(R), 1), {s: round(100*sum(1 for e in R if e['star']==s and any(d['t']=='good' for d in e['does']))/sum(1 for e in R if e['star']==s)) for s in range(1, 6)})
