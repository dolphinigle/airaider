"""python3 mock/econ.py (from the experiment folder): three example companies whose week adds up -> mock/play/data.js.
Who can make and use what is v5's (E-0731 mock/v5-goods.json); the amounts are made up. First what every use wants, from the
finished goods down to the raw ones; then what can truly be made, from the raw ones up: a good that lacks one thing is made less."""
import json,glob,random
R='../../';V=json.load(open(glob.glob(R+'experiments/E-0731*/mock/v5-goods.json')[0]))['goods'];P=open(glob.glob(R+'experiments/E-0731*/raw/page/data.js')[0]).read()
B=json.JSONDecoder();G0,_=B.raw_decode(P,P.index('{'));ORDER=B.raw_decode(P,P.index('[',P.index('window.ORDER')))[0]
# (name, highest tier, goods still locked, goods made too little: share of what is wanted, seed)
EX=[('Week 3',1,None,{'milk':.5},3),
    ('Week 40',3,{'smokeleaf','pipeweed','sweet resin','runestones','incense','charms','holy water','figurines','fragrance','ink','books','games','bombs','acid','moonshine','wine','rugs','art'},{'coal':.4,'salt':.6,'flax':.7},8),
    ('Week 90',4,set(),{'coal':.7,'mana':.75,'hides':.7,'fruit':.8},5)]
START={'wood','stone','vegetables','milk','water','planks'}
rs=lambda g:V[g]['makers'][0][2]
def deep(g,seen=()):
    assert g not in seen,(g,seen); r=rs(g); return 1+max([deep(x,seen+(g,)) for q in r for x in q],default=0)
D={g:deep(g) for g in G0};out={}
for name,T,locked,few,seed in EX:
    rnd=random.Random(seed);cand=[g for g in G0 if (g in START if locked is None else V[g]['tier']<=T and g not in locked)];ok=set()
    for g in sorted(cand,key=D.get):
        if not rs(g) or any(all(x in ok for x in r) for r in rs(g)): ok.add(g)
    rec={g:next((r for r in rs(g) if all(x in ok for x in r)),[]) for g in ok};big={1:1,3:2,4:3}[T];want=dict.fromkeys(ok,0);plan={};st={};made={};S={}
    U={g:[dict(u) for u in G0[g]['U']] for g in G0}
    for g in U:
        for u in U[g]:
            late=u['t']>T;u['on']=u['n']=0;u['off']=int(g not in ok or late or (u['k']=='make' and u['g'] not in ok) or (locked is None and u['k'] in('tog','item')) or (T==3 and u['k']=='tog' and rnd.random()<.45));u['nb']=0
    for g in sorted(ok,key=lambda g:-D[g]):   # what is wanted, from the finished goods down
        for u in U[g]:
            if u['off'] or u['k'] in('item','make'): continue
            u['on']=int(u['k']!='tog' or rnd.random()<.75);u['n']=rnd.randint(2,4)*big+(u['k']!='tog')*big;want[g]+=u['n']*u['on']
        p=want[g] or (rnd.randint(2,5)*big if rnd.random()<.6 else 0);plan[g]=max(1 if p else 0,round(p*(few.get(g) or rnd.choice([1,1,1,1.15,1.3,.93]))))
        for x in rec[g]:
            n=max(1,round(plan[g]*.6)) if plan[g] else 0
            for u in U[x]:
                if u['k']=='make' and u['g']==g and not u['off']: u['n']=n;u['on']=int(n>0);want[x]+=n
    for g in sorted(ok,key=D.get):   # what is truly made, from the raw goods up
        if g in few: st[g]=rnd.choice([0,0,1])*rnd.randint(1,3)
        elif rnd.random()<.12: st[g]=rnd.randint(2,9)
        else: st[g]=rnd.choice([rnd.randint(8,40),rnd.randint(20,140)])*(1 if T<4 else 2)
        sh=min([S[x] for x in rec[g]],default=1);made[g]=int(plan[g]*sh+.5)
        if sh<1 and rnd.random()<.6: st[g]=rnd.choice([0,0,rnd.randint(1,4)])
        S[g]=1 if not want[g] else min(1,(st[g]+made[g])/want[g])
    O={}
    for g,x in G0.items():
        o={k:x[k] for k in('t','b','inp','bt','gold','f')};o.update(lock=int(g not in ok),st=st.get(g,0),made=made.get(g,0),plan=plan.get(g,0),use=want.get(g,0),rec=rec.get(g,[]),nb=0,U=U[g]);O[g]=o
    out[name]=O;n=lambda f:sum(1 for g in ok if f(O[g]))
    print(name,len(ok),'open; out',n(lambda o:o['st']==0 and o['made']<o['use']),'short',n(lambda o:0<o['st'] and o['st']+o['made']<o['use']),'falling',n(lambda o:o['made']<o['use'] and o['st']+o['made']>=o['use']),'growing',n(lambda o:o['made']>o['use']),'steady',n(lambda o:o['made']==o['use']>0),'idle',n(lambda o:o['made']==o['use']==0))
open('mock/play/data.js','w').write('window.EX='+json.dumps(out,separators=(',',':'),ensure_ascii=False)+';window.ORDER='+json.dumps(ORDER,ensure_ascii=False))
