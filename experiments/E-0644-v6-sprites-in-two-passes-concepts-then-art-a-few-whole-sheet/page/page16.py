import json,glob,html,re,os,sys
from PIL import Image
B='/home/irvan/airaider/4/experiments/'; X=lambda n:glob.glob(f'{B}E-0{n}-*')[0]; sys.path.insert(0,X(628)); import sheet as S
sys.path.insert(0,X(644)); import two as T2
W='/mnt/work/airaider-splash/pages/pose5/'; E=X(644)+'/'; e=html.escape; J=lambda f:json.load(open(f)); CO={x['id']:x for x in J(E+'concept.json')}; AR=J(E+'art.json')
WHERE={'elf-woman/doctor-4':'Elf woman, mercenary. Work: the infirmary','easterner-man/two-handed-heavy-2':'Japanese man, mercenary. Work: the Pillory Hall','dragonkin-woman/ranged-unorthodox-4':'Dragonkin woman, mercenary. Work: the Watchtower','northerner-man/negotiation-3':'Nordic man, mercenary. Work: the trading house','wolfkin-man/thrall-artistry-4':'Wolfkin man, thrall. Work: music in the hall','orc-woman/thrall-crafting-2':'Orc woman, thrall. Work: the workshop'}
Q=lambda s:s.replace('/','--')
def img(s,i,alt,lazy=' loading="lazy"'):
    n=f'{Q(s)}-{i}.webp'; m=Image.open(W+'pub/s/'+n); m.save(W+'pub/n/'+n,quality=90,method=5) if not os.path.exists(W+'pub/n/'+n) or os.path.getmtime(W+'pub/n/'+n)<os.path.getmtime(W+'pub/s/'+n) else 0; return f'<img src="n/{n}" width="{m.width}" height="{m.height}" alt="{e(alt)}"{lazy}>'
def big(s):
    f=W+f'out/{Q(s)}.png'; o=f'n/sheet-{Q(s)}.webp'; m=Image.open(f).convert('RGB'); m.save(W+'pub/'+o,quality=86,method=5); return f'<img class="sheet" src="{o}" width="{m.width}" height="{m.height}" alt="The whole sheet of {e(S.unit(s)[0]["name"])}: fourteen pictures on magenta" loading="lazy">'
R=[[('Idle','idle','idle'),('Sad','sad','sad'),('Leisure','leisure','leisure'),('Rest','rest','rest'),('Talk','talk','talk')],[('Angry','angry','angry'),('Surprised','surprised','surprised'),('Celebrate','celebrate','celebrate'),('Work, start','work','a'),('Work, finish','','b')],[('Walk, right leg','walk','w0'),('Walk, left leg','','w1'),('Wind-up','blow','windup'),('Attack','','attack')]]
def samp(x):
    s=x['id']; r,_=S.unit(s); c=CO[s]; i=0; o=''
    for row in R:
        F=[]
        for n,k,a in row:
            t=T2.walk(x).split('\n')[int(a[1])] if a in('w0','w1') else x[a]; con=f'<q>{e(c[k])}</q>' if k in c else '<q class="no">same concept</q>'; F.append((Image.open(f'{W}pub/s/{Q(s)}-{i}.webp').width,f'<figure>{img(s,i,n+": "+t)}<figcaption><b>{n}</b>{con}<span>{e(t)}</span></figcaption></figure>')); i+=1
        o+=f'<div class="r s3" style="grid-template-columns:{" ".join(f"{max(w,190)}fr" for w,_ in F)}">'+''.join(h for _,h in F)+'</div>'
    return f'<section id="p-{Q(s)}"><h2>{e(r["name"])}<small>{WHERE[s]}</small></h2><p class="n">{e(r["twist"])}</p><h3>The whole sheet, as painted</h3>{big(s)}<h3>Each picture with its concept and its sentence</h3>{o}</section>'
AIM=[('Idle','Who they are at a glance. The picture players see most.'),('Sad','Low spirits in their own way, for events and lost quests.'),('Leisure','Their own pleasure in a free hour, with the thing they enjoy.'),('Rest','Worn out or asleep, with only what they carry or find on the road.'),('Talk','Mid-sentence to someone we do not see. Suits good news and bad.'),('Angry','How this person gets angry, loud or cold.'),('Surprised','Works as both hit and startled. Clothes torn, the sexier pose.'),('Celebrate','Their own kind of joy, not only after a win.'),('Work','Two pictures: one action at their workplace, started, then finished.'),('Wind-up and attack','Two pictures of one blow, weapon in the same hand. How they hit shows who they are.'),('Walk','Two pictures, one step each. Only what they carry and in which hand is theirs; the step and the turn of the body are the settled wording.')]
def ex(s,k,i,n):
    x=next(x for x in AR if x['id']==s); return f'<div class="flow"><div><b>Pass 1 writes the concept</b><q>{e(CO[s][k])}</q></div><div><b>Pass 2 writes the sentence</b><span>{e(x[k])}</span></div><div class="pic">{img(s,i,n,"")}</div></div>'
wc=lambda t:len(t.split())
OB=next(x for x in AR if x['id']=='orc-woman/thrall-crafting-2'); TB=''.join(f'<tr><td>{k.capitalize()}</td><td>{e(CO[OB["id"]][k])}</td></tr>' for k in ('idle','sad','leisure','rest','talk','angry','surprised','celebrate','work','walk','blow'))
HERS=[OB[k].strip().rstrip('.') for k in ('who','idle','sad','leisure','rest','talk','angry','surprised','torn','celebrate','a','b','windup','attack','carry')]
def mark(l):
    l=e(l)
    if l.startswith('Walking to the right'): return f'<p><mark>{l}</mark></p>'
    for t in HERS: l=l.replace(e(t),f'<mark>{e(t)}</mark>')
    return f'<p>{l}</p>'
PR=''.join(map(mark,open(E+'prompts/orc-woman--thrall-crafting-2.txt').read().strip().split('\n')))
plan=f'''<section><h2>Two passes: concept, then art</h2><p class="n">Still a good idea, mainly for variety. Across 5,482 characters, repeats are easier to spot in a few words, and a dull idea is cheap to swap before it is drawn.</p>
{ex('orc-woman/thrall-crafting-2','leisure',2,'Leisure')}{ex('elf-woman/doctor-4','angry',5,'Angry')}
</section><section><h2>What each pass delivers</h2><p class="steps"><b>Table of ideas</b> → <b>drawing prompts</b> → <b>sheets</b></p>
<h3>Pass 1 delivers eleven new columns in the unit table</h3><p class="n">One row per character, 5,482 rows, one short idea per column. No pictures yet. This is the row of the orc barrel maker, a thrall:</p>
<table><thead><tr><th>Column</th><th>Concept</th></tr></thead><tbody>{TB}</tbody></table>
<h3>Pass 2 delivers one finished drawing prompt per character</h3><p class="n">The AI turns each concept into a full sentence. A script puts the sentences into the fixed prompt: art style, layout, walk wording, magenta background. One prompt makes one whole sheet. This is her whole prompt; the coloured lines are the ones written for her:</p>
<div class="pr">{PR}</div><h3>The painter then makes the sheet</h3>{big('orc-woman/thrall-crafting-2')}
</section><section class="two"><div><h2>Pass 1: concept</h2><p class="n"><b>What</b> this person does.</p><ul class="l"><li><b>Writes:</b> eleven concepts, 3 to 8 words each. Work, the walk and the blow get one each.</li><li><b>Reads:</b> their table row, their splash and a few ideas dealt from the pool.</li><li><b>Many characters side by side,</b> so no two do the same thing.</li></ul></div><div><h2>Pass 2: art</h2><p class="n"><b>How</b> it looks.</p><ul class="l"><li><b>Writes:</b> fourteen lines, one a picture. Twelve are new sentences of 12 to 20 words: the whole body, the prop, the face. The two walk lines are the settled wording with their carry put in.</li><li><b>Also names:</b> what is torn, the weapon hand, and anyone else at work.</li><li><b>Reads:</b> the concepts, the table row and the splash.</li></ul></div></section>
<section><h2>The aim of each pose</h2><dl>{''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a,b in AIM)}</dl></section>
<section><h2>The exact instructions</h2><details><summary>What pass 1 is told</summary><pre>{e(open(E+'concept.md').read())}</pre></details><details><summary>What pass 2 is told</summary><pre>{e(open(E+'art.md').read())}</pre></details></section>'''
have=[x for x in AR if os.path.exists(W+f"out/{Q(x['id'])}.png")]
samples='<p class="n">Six new characters, four mercenaries and two thralls. Both passes were written fresh, then each sheet was drawn once. In quotes is the concept, under it the sentence the painter got.</p>'+''.join(map(samp,have))

LJ={x['id']:x for x in J(E+'art-lean.json')}; LN=['easterner-man/two-handed-heavy-2','dragonkin-woman/ranged-unorthodox-4','orc-woman/thrall-crafting-2']; KEY=['idle','sad','leisure','rest','talk','angry','surprised','celebrate','a','b','w','w','windup','attack']; NAME=[n for r in R for n,_,_ in r]
def lsheet(v,s):
    o=f'n/{v}-{Q(s)}.webp'; m=Image.open(W+f'out/{v}-{Q(s)}.png' if v else W+f'out/{Q(s)}.png').convert('RGB'); m.save(W+'pub/'+o,quality=86,method=5); return f'<img class="sheet" src="{o}" width="{m.width}" height="{m.height}" alt="Whole sheet" loading="lazy">'
wcp=lambda v,s:len(open(E+f'prompts/{v}{Q(s)}.txt').read().split())
def lean(s):
    a=next(x for x in AR if x['id']==s); l=LJ[s]; rows=''.join(f'<tr><td>{NAME[i]}</td><td>{e(a[k])}</td><td>{e(l[k])}</td></tr>' for i,k in enumerate(KEY) if k!='w')
    return f'<section><h2>{e(S.unit(s)[0]["name"])}</h2><h3>Before: {wcp("",s)} words</h3>{big(s)}<h3>A. Leaner sentences: {wcp("lean1-",s)} words</h3>{lsheet("lean1",s)}<h3>B. Leaner sentences and a trimmed fixed text: {wcp("lean2-",s)} words</h3>{lsheet("lean2",s)}<details><summary>The sentences, before and after</summary><table class="wide"><thead><tr><th>Picture</th><th>Before</th><th>Leaner</th></tr></thead><tbody>{rows}</tbody></table></details></section>'
LEANT='<p class="n">The same three characters and the same concepts, with fewer words for the painter.</p>'+''.join(map(lean,LN))
h=open('/mnt/work/airaider-splash/pages/pose4/base15.html').read()
for d in('few','fix'):   # superseded rounds: kept in E-0640's page/ copies
    a=h.index(f'<div id="{d}" hidden>'); b=h.index({'few':'<div id="fix" hidden>','fix':'<div id="all" hidden>'}[d]); h=h[:a]+h[b:]
h=h.replace('<div id="gd">','<div id="gd" hidden>',1).replace('<main>',f'<main><div id="plan">{plan}</div><div id="lean" hidden>{LEANT}</div><div id="new" hidden>{samples}</div>',1)
h=re.sub(r'<nav>.*?</nav>','<nav>'+''.join(f'<button data-t="{k}" aria-pressed="{"true" if k=="plan" else "false"}">{t}</button>' for k,t in(('plan','The plan'),('lean','Leaner words'),('new','Six new samples'),('all','The approved twelve'),('gd','Walk in Godot'),('idea','Idea pool'),('lay','The layout')))+'</nav>',h,count=1,flags=re.S)
h=re.sub(r'(<header><h1>.*?</h1>)<p>.*?</p>',r'\1<p>How the fourteen poses get written: the plan, and six new characters drawn as whole sheets.</p>',h,count=1,flags=re.S)
h=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="claude:search" content="How the fourteen sprite poses of each character in a fantasy mercenary game are written in two passes, concept then art, with the aim of each pose, six new sample characters as whole sheets, twelve earlier ones, and the pool of pose ideas.">',h,count=1)
h=h.replace('</style>','''.s3 span{color:var(--ink);font-size:16px}.flow b{color:var(--ink)}.sheet{display:block;width:100%;max-width:1240px;height:auto;margin:10px 0 6px;border-radius:8px}q{display:block;font-weight:700;font-size:17px;line-height:1.25;color:light-dark(#4b2fae,#c3b4ff);margin:2px 0 6px}q.no{quotes:none;color:var(--mute);font-weight:400;font-style:italic}
.steps{font-size:22px;margin:6px 0 0}table{border-collapse:collapse;font-size:18px;margin-top:8px;width:100%;max-width:760px}th,td{text-align:left;padding:8px 16px 8px 0;border-bottom:1px solid var(--rule);vertical-align:top}th{color:var(--mute);font-weight:600}td:first-child{font-weight:700;width:130px}.pr{max-width:90ch;border:1px solid var(--rule);border-radius:8px;padding:8px 20px;margin-top:8px}.pr p{margin:8px 0}table.wide{max-width:none}mark{background:none;color:light-dark(#4b2fae,#c3b4ff);font-weight:700}
.flow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 250px;gap:8px 32px;align-items:center;margin-top:18px}.flow b{display:block;color:var(--mute);font-size:16px}.flow q{font-size:26px}.flow span{font-size:20px;line-height:1.35}.pic img{display:block;max-width:100%;max-height:250px;width:auto;height:auto;margin:auto}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px 48px}.l{columns:auto;font-size:18px;margin:8px 0 0}.l li{margin-bottom:8px}dl{margin:10px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:0 48px}dl div{border-top:1px solid var(--rule);padding:10px 0}dt{font:700 19px 'Roboto Slab',serif}dd{margin:2px 0 0;font-size:18px}
@media(max-width:800px){.flow{grid-template-columns:1fr}.flow q{font-size:22px}}</style>''',1)
open(W+'pub/index.html','w').write(h); print(len(have),'samples',len(h)//1024,'KB',len(glob.glob(W+'pub/n/*')))
import base64   # the small pictures go inside the page, the six whole sheets stay files
h=re.sub(r'src="(n/(?!sheet-|lean)[^"]+)"',lambda m:'src="data:image/webp;base64,'+base64.b64encode(open(W+'pub/'+m[1],'rb').read()).decode()+'"',h); open(W+'pub/index.html','w').write(h); print(len(h)//1024,'KB',h.count('src="data:'),h.count('src="n/'))
