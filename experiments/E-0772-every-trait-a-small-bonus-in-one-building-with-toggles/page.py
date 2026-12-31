"""python3 -B page.py: traits.py + stats.json -> page/index.html (after sim.py)"""
import json, os, html, collections
from traits import *
H=os.path.dirname(os.path.abspath(__file__)); S=json.load(open(H+'/stats.json')); e=html.escape; pc=lambda x:f'{x*100:.0f}%' if x>=.1 or x==0 else f'{x*100:.1f}%'
CH=('Personality',); by=collections.defaultdict(list); [by[t[2]].append(t) for t in T]
top=max(v['any'] for v in S['b'].values()); K=[len(by[b]) for b in B]; lo=min(S['b'],key=lambda b:S['b'][b]['any']); hi=max(S['b'],key=lambda b:S['b'][b]['any'])
def row(b):
    n,l,w,sk=B[b]; v=S['b'][b]
    chips=''.join(f'<span class="{"c" if t[0] in CH else "o"}">{e(t[1].split(",")[0])}</span>' for t in sorted(by[b],key=lambda t:t[0] not in CH))
    return f'<div class=r><div><b>{e(n)}</b><small>{e(w)}, {"the skill they teach" if sk=="any" else e(sk)+" ("+ATTR[sk]+")"}</small></div><div class=ch>{chips}</div><div class=bar title="workers with a bonus"><i style="width:{v["any"]/top*56:.1f}%"></i><em>{pc(v["any"])}</em></div></div>'
rows=''.join(f'<h3>{c}</h3>'+''.join(row(b) for b in ks.split()) for c,ks in CAT)
share=lambda g_,t:S['have'].get(f'{g_}|{t.split(",")[0]}',0)
groups=''
note={'Background':'Everybody has exactly one. Today a background does nothing.','Personality':'Everybody has one to three. One that raises an attribute always helps in a building that uses that attribute. The 24 stand in 24 different buildings.'}
for g_ in dict.fromkeys(t[0] for t in T):
    X=[t for t in T if t[0]==g_]; now=any(t[4] for t in X)
    groups+=f'<h3>{g_} ({len(X)})</h3><p>{note[g_]}</p><table class=stack><thead><tr><th>Trait<th>+10% work in<th>Why{"<th>What it does today" if now else ""}<th>People who have it</thead><tbody>'+''.join(f'<tr><td><b>{e(t[1])}</b><td>{e(B[t[2]][0])}<td>{e(t[3])}{"<td>"+e(t[4]) if now else ""}<td>{pc(share(*t[:2]))}' for t in X)+'</table>'
A=S['all']
# the balance tab: read from docs/design/balance.md's generated blocks, so it is always today's table
MD=open(H+'/../../docs/design/balance.md').read()
def block(k): return [[c.strip() for c in l.strip().strip('|').split('|')] for l in MD.split(f'<!-- balance:{k}:start -->')[1].split(f'<!-- balance:{k}:end -->')[0].split('\n') if l.startswith('|') and not l.startswith('|---')]
key=block('key-table'); eff=[x for x in block('effectiveness') if len(x)==8 and x[0] in('6','11','16','21') and x[2].endswith('%') and '+' in x[7]]; assert len(eff)==4 and len(key)==22
num=lambda x:int(x.rstrip('%'))
def erow(l,t,*p): return f'<tr><td><b>{l}</b><td><b>{t}%</b>'+''.join(f'<td>{x}' for x in p)
EF=[[1,1,0,0,0,0,1]]+[[int(x[0])]+[num(c) for c in x[1:7]] for x in eff]
for x in EF: assert x[1]==sum(x[2:]), x
NEW={1:(1,0,0,0,0,1),6:(12,10,0,0,0,2),11:(53,20,25,5,0,3),16:(119,30,70,15,0,4),21:(250,30,135,40,40,5)} # the designer, 2026-12-31: "put as 1, 2, 3, 4, 5%. the 5% take from gold level. gold level should also donate 5% to relic"
for l,v in NEW.items(): assert v[0]==sum(v[1:]), l
mk=lambda a,b:str(a) if a==b else f'<mark>{a}</mark>'
def prop(x): v=NEW[x[0]]; return erow(x[0],mk(v[0],x[1]),*[mk(p,q) for p,q in zip(v[1:],x[2:]+[None])])
GN=[200,400,600,800,1000,2000,4000,8000]; GP=[300,600,900,1200,2000,4000,8000,16000]
pr=lambda k,g,f:f'{g:,}'+(f' + {20*(k-f)} Prestige' if k>f else '')
gold=''.join(f'<tr><td><b>{k}</b><td>{pr(k,a,5)}<td><b>{pr(k,b,4)}</b>' for k,(a,b) in enumerate(zip(GN,GP),1))
TR=json.load(open(H+'/trial.json')); K0,D0=TR['now']; K1,D1=TR['new']
def show(c):
    try: return f'{float(c):.0f}' if float(c)>=100 else f'{float(c):.2f}'.rstrip('0').rstrip('.')
    except ValueError: return c
def ch(a,b): a,b=show(a),show(b); return a if a==b else f'<s>{a}</s> <mark>{b}</mark>'
PICK=[('Efficiency',0,2),('Work a merc',0,3),('Company work',1,2),('Morale to reach the level',1,7),('Progress a week',1,15),('Price of a purchase (gold)',1,18),('Weeks at the level',1,20),('Week reached',1,21)]
moved=''.join('<tr class="'+('m' if a[0] in('1','6','11','16','21') else '')+f'"><td class=name>{a[0]}'+''.join('<td>'+ch((a,c)[t][k],(b,d)[t][k]) for _,t,k in PICK) for a,b,c,d in zip(K0,K1,D0,D1))
OLD={1:(0,0,0,0,0,0),6:(10,10,0,0,0,0),11:(50,20,25,5,0,0),16:(115,30,70,15,0,0),21:(250,30,135,35,50,0)}
assert all(list(x[1:])==list(NEW[x[0]]) for x in EF), EF # balance.md says the same
new=''.join('<tr><td><b>'+str(l)+'</b>'+''.join('<td>'+ch(str(a),str(b)) for a,b in zip(OLD[l],NEW[l])) for l in NEW)
def cell(c):
    try: return f'{float(c):g}' if len(c)<7 else f'{float(c):.1f}'
    except ValueError: return e(c)
heads=['Level','Tier','Efficiency','Work a merc','Manpower','Producers (Morale workers)','Prestige staff','Squad','Free','Morale share','Morale needs met','Prestige share','Purchases a week','Weekly quest']; assert len(heads)==len(key[0])
core=''.join('<tr class="'+('m' if x[0] in('1','6','11','16','21') else '')+'">'+''.join(f'<td{" class=name" if i==0 else ""}>{cell(c.split("=")[-1].strip()) if i==10 else cell(c)}' for i,c in enumerate(x)) for x in key[1:])
doc=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Trait bonuses</title>
<meta name="claude:search" content="Design page for the game Fort Misfits: each background and personality trait gives +10% work in one building. A second tab has the efficiency table and the core balancing table by level. A bar list of 32 buildings with the traits that help there, then tables of all {len(T)} traits with the building and the reason. White page with a mustard yellow title band.">
<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Merriweather:wght@700;900&family=Source+Sans+3:wght@400;600;700&display=swap">
<style>:root{{color-scheme:light dark;--bg:light-dark(#fff,#17150f);--ink:light-dark(#1c1a17,#f1ede2);--soft:light-dark(#5d574c,#b9b1a0);--line:light-dark(#ddd6c8,#3a352a);--f:light-dark(#f2b632,#d99f1e);--a:light-dark(#1f4e79,#7fb2e0);--t:light-dark(#fbe7b5,#4a3a12)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 'Source Sans 3',system-ui,sans-serif;overflow-x:clip}}
header,main{{padding:clamp(24px,4vw,48px) max(5vw,16px)}}header{{background:var(--f);color:#1c1a17}}header>*,main>*{{max-width:1180px;margin-inline:auto}}
h1,h2,h3{{font-family:Merriweather,Georgia,serif;line-height:1.12;text-wrap:balance}}h1{{font-size:clamp(32px,5vw,50px);margin-block:0 14px;font-weight:900}}h2{{font-size:29px;margin-block:52px 10px}}h3{{font-size:19px;margin-block:30px 6px}}p{{margin-block:0 12px}}header p,main>p{{}}p>span.w{{display:block;max-width:70ch}}
.k{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:24px}}.k b{{display:block;font:900 36px/1.1 Merriweather,Georgia,serif}}
.r{{display:grid;grid-template-columns:200px minmax(0,1fr) 220px;gap:16px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}}.r small{{display:block;color:var(--soft);font-size:14px}}
.ch{{display:flex;flex-wrap:wrap;gap:6px}}.ch span{{padding:2px 9px;border-radius:5px;font-size:15px;border:1px solid var(--line)}}.ch .c,.key .c{{background:var(--t);border-color:transparent}}.key span{{padding:1px 8px;border-radius:5px;border:1px solid var(--line)}}
.bar{{display:flex;align-items:center;gap:8px}}.bar i{{height:16px;background:var(--a);flex:none}}.bar em{{font-style:normal;font-weight:600}}
nav{{display:flex;gap:4px;border-bottom:1px solid var(--line);padding-inline:max(5vw,16px)}}nav a{{padding:13px 16px;color:var(--ink);text-decoration:none;font-weight:600;border-bottom:4px solid transparent}}nav a.on{{border-color:var(--f)}}[hidden]{{display:none!important}}.scroll{{overflow-x:auto}}s{{color:var(--soft)}}mark{{background:var(--f);color:#1c1a17;padding:0 5px;border-radius:3px}}
table{{width:100%;border-collapse:collapse}}th{{text-align:start;font-size:14px;color:var(--soft);font-weight:600}}th,td{{padding:7px 14px 7px 0;border-bottom:1px solid var(--line);vertical-align:top}}td:nth-child(1){{width:21%}}td:nth-child(2){{width:18%}}td:last-child{{width:11%}}.n td,.n th,.n td:nth-child(n){{width:auto;font-variant-numeric:tabular-nums}}.n:not(.core){{max-width:760px}}.core{{font-size:15px;min-width:1120px}}.core .m td{{background:var(--t);font-weight:600}}.core td:first-child,.core th:first-child{{padding-left:8px}}
@media(max-width:700px){{.k{{grid-template-columns:repeat(2,minmax(0,1fr))}}.r{{grid-template-columns:minmax(0,1fr) 120px}}.r .ch{{grid-row:2;grid-column:1/-1}}}}
@media(max-width:600px){{.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}}.stack td,.stack td:nth-child(n){{display:flow-root;width:auto;border:0;padding:3px 0;padding-inline-start:9em}}.stack td::before{{content:attr(data-l);float:inline-start;width:8.5em;margin-inline-start:-9em;color:var(--soft)}}}}
</style></head><body>
<header><h1>Every trait helps in one building</h1><p>A trait gives its owner +10% on their own work in one building that fits it. A Quiet merc works better in the Reading Room. Several fitting traits add up. It works for mercs and thralls alike.</p>
<div class=k><div><b>{len(T)}</b>traits with a bonus</div><div><b>32 of 32</b>buildings covered, by {min(K)} to {max(K)} each</div><div><b>{S["somewhere"]*100:.0f}%</b>of people have a bonus in a building they have the skill for</div><div><b>+{A["avg"]:.1f}%</b>work on average, if you never look at it</div></div></header>
<nav><a href=#traits>Traits</a><a href=#efficiency>Efficiency tables</a></nav>
<main id=t-traits><h2>The buildings with toggles, and who works better there</h2>
<p class=key><span class=c>Filled</span> is their personality. <span>Outlined</span> is their background, what they were before. The bar shows how many of the people who have the skill for the building also have a bonus there.</p>
{rows}
<p style="margin-top:18px">The Thrall Exercise Yard is the 33rd building with toggles. I left it out, as you did for the relics.</p>
<h2>What it does to the balance</h2>
<table class=stack><thead><tr><th>Who works there<th>Extra work<th>How to read it</thead><tbody>
<tr><td><b>Anybody with the skill</b><td>+{A["avg"]:.1f}%<td>{A["any"]*100:.0f} in 100 have a bonus. {A["two"]*100:.1f} in 100 have +20% or more.
<tr><td><b>The best fitting of three</b><td>+{A["best3"]:.1f}%<td>You have three people with the skill and pick by trait.
<tr><td><b>In production buildings</b><td>+{S["prod"]["avg"]:.1f}%<td>Gatherers and workshops: {S["prod"]["any"]*100:.0f} in 100 have a bonus. +{S["prod"]["best3"]:.1f}% with the best of three.
<tr><td><b>In all other buildings</b><td>+{S["rest"]["avg"]:.1f}%<td>{S["rest"]["any"]*100:.0f} in 100 have a bonus. +{S["rest"]["best3"]:.1f}% with the best of three.
<tr><td><b>For comparison</b><td>+12%<td>A relic with a 2★ bonus for that building.</table>
<p style="margin-top:14px">Least often: {e(B[lo][0])}, {pc(S["b"][lo]["any"])}. Most often: {e(B[hi][0])}, {pc(S["b"][hi]["any"])}. Counted on {S["n"]:,} people rolled by v6’s rules. A person has {S["perPerson"]:.1f} of these traits on average.</p>
<h2>All traits</h2>{groups}
<h3>No bonus</h3><table class=stack><thead><tr><th>Trait<th>Which<th>Why not</thead><tbody>{"".join(f"<tr><td><b>{e(a)}</b><td>{e(b)}<td>{e(c)}" for a,b,c in NONE)}</table>
</main><main id=t-efficiency hidden>
<h2>The efficiency table</h2><p>What a typical production building should have at the end of each tier, and what it is made of. All numbers are percentage points. Old number crossed out, new one marked. A Prestige building at level 21 has 25 from gold levels and 15 from its own bonus.</p>
<div class=scroll><table class=n><thead><tr><th>Level<th>Target<th>Tier steps<th>Toggles<th>Relics<th>Gold levels<th>Traits</thead><tbody>{new}</table></div>
<h2>Gold level prices</h2><p>For each building. Only gatherers and workshops pay the Prestige. After level 8 the gold keeps doubling and the Prestige grows by 20.</p>
<div class=scroll><table class=n><thead><tr><th>Gold level<th>Before<th>Now</thead><tbody>{gold}</table></div>
<h2>What moved in the core balancing table</h2><p>Worked out again on paper with the new numbers and prices. Old number crossed out, new one marked.</p>
<div class=scroll><table class="n core"><thead><tr><th>Level{"".join("<th>"+h for h,_,_ in PICK)}</thead><tbody>{moved}</table></div>
<h2>The core balancing table</h2><p>One row a level. The coloured rows are the end of a tier; their efficiency is the target above.</p>
<div class=scroll><table class="n core"><thead><tr>{"".join(f"<th>{h}" for h in heads)}</thead><tbody>{core}</table></div>
</main><script>{{const go=()=>{{const v=location.hash==='#efficiency'?'efficiency':'traits';for(const t of ['traits','efficiency']){{document.getElementById('t-'+t).hidden=t!==v;document.querySelector('nav a[href="#'+t+'"]').classList.toggle('on',t===v)}}}};addEventListener('hashchange',go);go();for(const c of document.querySelectorAll('.stack td')){{const t=c.closest('table');c.dataset.l=t.rows[0].cells[c.cellIndex].textContent}}}}</script></body></html>'''
os.makedirs(H+'/page',exist_ok=True); open(H+'/page/index.html','w').write(doc); print(len(doc))
