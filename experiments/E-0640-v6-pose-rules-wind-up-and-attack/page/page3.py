import re
s=open('/mnt/work/airaider-splash/pages/pose4/page.py').read()
a=s.index('def fix(x):'); b=s.index('have=[x for x in L')
s=s[:a]+'''JOB={'dragonkin-man/polearm-1':'now at the Pillory Hall','catkin-man/two-handed-heavy-3':'now at the Pillory Hall','northerner-woman/elemental-2':'now at the Mage Tower','catkin-man/bow-2':'now at the Watchtower','westerner-woman/holy-3':'now at the Shrine','westerner-woman/thrall-melee-2':'now at the Colosseum'}
def fix(x):
    u=x['id'].replace('/','--'); r,_=S.unit(x['id']); G=lambda p,i:Image.open(f'{W}pub/s/{p}{u}-{i}.webp')
    def cell(p,t):
        if not os.path.exists(f'{W}pub/s/{p}{u}-11.webp'): return ''
        M=[G(p,10),G(p,11)]; w=max(m.width for m in M); h=max(m.height for m in M); D=[b64(m) for m in M]
        return f'<div class="v"><h3>{t}</h3><div class="q"><div class="loop" role="img" aria-label="{e(t)}, playing" style="aspect-ratio:{w}/{h};width:{w}px">'+''.join(f'<i style="background-image:url({D[i]});background-size:{M[i].width/w*100:.1f}% auto"></i>' for i in(0,1))+'</div>'+''.join(f'<img src="{D[i]}" width="{M[i].width}" height="{M[i].height}" alt="{e(t)}, step {i+1}">' for i in(0,1))+'</div></div>'
    o='<div class="vs">'+cell('leg-','Legs swapped, no shade')+cell('knee-','Knee up, no shade')+cell('full-','Last round, with shade')+'</div>'; p='knee-'
    T=[('Work, start',x['a'],8),('Work, finish',x['b'],9),('Wind-up',x['windup'],12),('Attack',x['attack'],13)]; I=[G(p,i) for _,_,i in T]
    o+=f'<div class="r" style="grid-template-columns:{" ".join(f"{max(m.width,190)}fr" for m in I)}">'+''.join(f'<figure><img src="{b64(m)}" width="{m.width}" height="{m.height}" alt="{e(n+": "+t)}"><figcaption><b>{n}</b>{e(t)}</figcaption></figure>' for m,(n,t,_) in zip(I,T))+'</div>'
    return f'<section><h2>{e(r["name"])}<small>{J[x["id"]]}{", "+JOB[x["id"]] if x["id"] in JOB else ""}</small></h2>{o}</section>'
'''+s[b:]
s=s.replace("body=''.join(map(sec,have)); fixed","R1=json.load(open(X(640)+'/poses-round1.json')); body=''.join(map(sec,R1)); fixed")
s=s.replace('Walk and blows, fixed</button>','Walk and workplaces</button>'); i=s.index('<p class="n">'); j=s.index('</p>',i); s=s[:i]+'<p class="n">The walk drawn two ways, with no shade asked for: the legs swapped, and the knee raised. Under it, the fighters at their workplaces. The walk here is only the two pictures swapping.'+s[j:]
s=s.replace('.big{{width','.vs{{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:4px 26px}}.q{{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:end;border-bottom:3px solid var(--rule)}}.q>*{{max-width:100%;height:auto;margin:auto auto 0}}.big{{width',1)
s=s.replace("ex='dragonkin-man--polearm-1'; ex=ex if os.path.exists(W+f'out/{ex}.png') else 'orc-man--doctor-2'","ex='dragonkin-man--polearm-1'").replace("W+f'out/{ex}.png'","W+f'out/knee-{ex}.png'").replace("in/template.png","in/template-knee.png").replace("/prompts/{ex}.txt","/prompts-walk/knee-{ex}.txt")
open('/mnt/work/airaider-splash/pages/pose4/page3b.py','w').write(s)
