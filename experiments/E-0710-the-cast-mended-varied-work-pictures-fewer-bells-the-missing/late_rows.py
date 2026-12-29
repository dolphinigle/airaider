"""The nine added men's rows in the tables (E-0564 person, E-0620 splash, E-0646 sprite lines), after late_add.py: each a copy of the man he is made from, with the words of body/late-fixes.md. Runs once. (The medic then lost his red armband and got plainer words by hand: "army medic" drew a red cross twice.)"""
import json,glob,re,os
g=lambda p:glob.glob('../'+p)[0]; M=json.load(open('body/late-add.json')); src=open('late_add.py').read(); F={}; exec(src[src.index('F={'):src.index('M={}')],F); F={k[0]:v for k,v in F['F'].items()}
F['easterner-man/animal-handling-1'].append(('a small trough and a small grown pig','a trough and a full-grown pig'))
SP={'southerner-man/thrall-spirit-4':[('small ochre-glowing ox spirit','big-horned ochre-glowing ox spirit'),('his little ox','his horned ox'),('little ox','horned ox')],'catkin-man/thrall-animal-handling-2':[('small goat beside','small horned goat beside'),('beside a small goat','beside a small horned goat'),('beside the small goat','beside the small horned goat')]}
def dump(o,f,raw): open(f,'w').write(json.dumps(o,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
def sub(o,R):
    s=json.dumps(o,ensure_ascii=False)
    for a,b in R: s=s.replace(a,b)
    return json.loads(s)
def add(f,old,new,R,more={}):
    raw=open(f).read(); q=json.loads(raw); assert new not in {y.get('id') for y in q},(f,new); n=next(k for k,y in enumerate(q) if y.get('id')==old); r={**sub(q[n],R),'id':new}; r.update({k:v for k,v in more.items() if k in r}); last=max(k for k,y in enumerate(q) if re.sub(r'-\d+$','',str(y.get('id')))==re.sub(r'-\d+$','',old)); q.insert(last+1,r); dump(q,f,raw); return r
add_={}
for new,i in M.items():
    t,k=i.split('/'); n=new.split('/')[1]; grp=re.sub(r'-\d+$','',k); r=add(g('E-0564-*')+f'/tables/{t}/rows/{grp}.json',k,n,F[i],{'bulge':'none'}); add_[t,grp]=1
    f=next(f for f in glob.glob(g('E-0620-*')+f"/{t}-{'thrall' if grp.startswith('thrall-') else 'merc'}/batches/*.json") if any(y.get('id')==k for y in json.load(open(f)))); s=add(f,k,n,F[i])
    f=g('E-0646-*')+f'/table/{t}.json'; a=add(f,k,n,F[i]+SP.get(i,[])); bad=[(w,x) for x in(r,s,a) for w in re.findall(r'bulge[^,.;"]*|genital[^,.;"]*|groin[^,.;"]*',json.dumps(x)) if w!='bulge']; print(new,'body',r.get('body'),'| bulge',r.get('bulge'),'| words left:',[b[0] for b in bad][:4])
print(add_)
