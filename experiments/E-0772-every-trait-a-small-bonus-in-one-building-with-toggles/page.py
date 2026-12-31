"""python3 -B page.py: traits.py + stats.json -> page/index.html (after sim.py)"""
import json, os, html, collections
from traits import *
H=os.path.dirname(os.path.abspath(__file__)); S=json.load(open(H+'/stats.json')); e=html.escape; pc=lambda x:f'{x*100:.0f}%' if x>=.1 or x==0 else f'{x*100:.1f}%'
CH=('Personality','Mood','Mark'); by=collections.defaultdict(list); [by[t[2]].append(t) for t in T]
top=max(v['any'] for v in S['b'].values()); K=[len(by[b]) for b in B]; lo=min(S['b'],key=lambda b:S['b'][b]['any']); hi=max(S['b'],key=lambda b:S['b'][b]['any'])
def row(b):
    n,l,w,sk=B[b]; v=S['b'][b]
    chips=''.join(f'<span class="{"c" if t[0] in CH else "o"}">{e(t[1].split(",")[0])}</span>' for t in sorted(by[b],key=lambda t:t[0] not in CH))
    return f'<div class=r><div><b>{e(n)}</b><small>{e(w)}, {"the skill they teach" if sk=="any" else e(sk)+" ("+ATTR[sk]+")"}</small></div><div class=ch>{chips}</div><div class=bar title="workers with a bonus"><i style="width:{v["any"]/top*56:.1f}%"></i><em>{pc(v["any"])}</em></div></div>'
rows=''.join(f'<h3>{c}</h3>'+''.join(row(b) for b in ks.split()) for c,ks in CAT)
share=lambda g_,t:S['have'].get(f'{g_}|{t.split(",")[0]}',0)
groups=''
note={'Background':'Everybody has exactly one. Today a background does nothing.','Personality':'Everybody has one to three. One that raises an attribute always helps in a building that uses that attribute. The 24 stand in 24 different buildings.','Mood':'Three people in ten have one.','Mark':'Two people in five have one.'}
for g_ in dict.fromkeys(t[0] for t in T):
    X=[t for t in T if t[0]==g_]; now=any(t[4] for t in X)
    groups+=f'<h3>{g_} ({len(X)})</h3><p>{note[g_]}</p><table class=stack><thead><tr><th>Trait<th>+10% work in<th>Why{"<th>What it does today" if now else ""}<th>People who have it</thead><tbody>'+''.join(f'<tr><td><b>{e(t[1])}</b><td>{e(B[t[2]][0])}<td>{e(t[3])}{"<td>"+e(t[4]) if now else ""}<td>{pc(share(*t[:2]))}' for t in X)+'</table>'
A=S['all']
doc=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Trait bonuses</title>
<meta name="claude:search" content="Design proposal for the game Fort Misfits: every character trait gives +10% work in one building. A bar list of 32 buildings with the traits that help there, then tables of all {len(T)} traits with the building and the reason. White page with a mustard yellow title band.">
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
table{{width:100%;border-collapse:collapse}}th{{text-align:start;font-size:14px;color:var(--soft);font-weight:600}}th,td{{padding:7px 14px 7px 0;border-bottom:1px solid var(--line);vertical-align:top}}td:nth-child(1){{width:21%}}td:nth-child(2){{width:18%}}td:last-child{{width:11%}}
@media(max-width:700px){{.k{{grid-template-columns:repeat(2,minmax(0,1fr))}}.r{{grid-template-columns:minmax(0,1fr) 120px}}.r .ch{{grid-row:2;grid-column:1/-1}}}}
@media(max-width:600px){{.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}}.stack td,.stack td:nth-child(n){{display:flow-root;width:auto;border:0;padding:3px 0;padding-inline-start:9em}}.stack td::before{{content:attr(data-l);float:inline-start;width:8.5em;margin-inline-start:-9em;color:var(--soft)}}}}
</style></head><body>
<header><h1>Every trait helps in one building</h1><p>First suggestion: a trait gives its owner +10% on their own work in one building that fits it. A Quiet merc works better in the Reading Room. Several fitting traits add up. It works for mercs and thralls alike.</p>
<div class=k><div><b>{len(T)}</b>traits with a bonus</div><div><b>32 of 32</b>buildings covered, by {min(K)} to {max(K)} traits each</div><div><b>{S["somewhere"]*100:.0f}%</b>of people have a bonus in a building they have the skill for</div><div><b>+{A["avg"]:.1f}%</b>work on average, if you never look at it</div></div></header>
<main><h2>The buildings with toggles, and who works better there</h2>
<p class=key><span class=c>Filled</span> is who they are: personality, mood, mark. <span>Outlined</span> is their background, what they were before. The bar shows how many of the people who have the skill for the building also have a bonus there.</p>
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
</main><script>{{for(const c of document.querySelectorAll('.stack td')){{const t=c.closest('table');c.dataset.l=t.rows[0].cells[c.cellIndex].textContent}}}}</script></body></html>'''
os.makedirs(H+'/page',exist_ok=True); open(H+'/page/index.html','w').write(doc); print(len(doc))
