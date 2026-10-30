# E-0027 paper-test engine: the rulebook + seeded dice. Claude plays by writing plan.py week by week.
import random, sys
from plan import PLAN, SEED
TASTES=['Trophies','Plants','Books','Music','Weapons','Gems','Furs','Maps','Candles','Bones','Colors','Sea']
RAR=['common','uncommon','rare','epic']; RSELL=[8,20,50,150]; RCOMF=[1,2,3,4]; RPRES=[1,3,6,12]
UNIV=['Farming','Woodcutting','Mining','Survival']; TRAINED=['Cooking','Doctor']
FOES={'bandits':{},'beasts':{'fire':1.5},'undead':{'physical':0.5,'holy':1.5},'spirits':{'physical':0.5,'fire':1.3}}
NAMES=iter('Dagny Osric Wren Hale Mira Tobin Saskia Ulf Petra Garrick Nell Ivo Yara Bram Lise Coll Edda Fenn'.split())
CNAMES=iter('Old_Pell Grub Sallow Twitch Moss Brindle Knot Hask Rook Pip Ferret Clod'.split())
def cap_star(s): return 1 if s==0 else (99 if s>=5 else max(5,int(1+4*s)))
def wage(l): return 2 if l<=5 else 4 if l<=10 else 8 if l<=15 else 12
class Merc:
    def __init__(s,name,star,dtype,taste,skills,bio=''):
        s.name,s.star,s.dtype,s.taste,s.bio=name,star,dtype,taste,bio
        s.lvl,s.xp=1,0; s.sk={k:[1,v,0] for k,v in skills.items()}
        s.hurt=0; s.room=None; s.unhappy=0; s.story=[]
    def skl(s,k): return s.sk.get(k,[1,0,0])[0] if s.sk.get(k,[0,0])[1]>0 else 0
    def power(s,foe=None):
        p=(4+2*s.lvl)*(0.75+0.25*s.star)*(0.5 if s.hurt==1 else 0 if s.hurt>=2 else 1)
        if s.unhappy: p*=0.75
        return p*(FOES[foe].get(s.dtype,1.0) if foe else 1)
class G: pass
g=G(); g.gold=40; g.food=12; g.wood=10; g.stone=0; g.iron=0; g.relics=[]; g.captives=[]; g.tickets=0
g.mercs=[Merc('Brann',2,'physical','Trophies',{'Farming':1,'Woodcutting':2.5,'Mining':2,'Survival':1.5},'ex-pit fighter, keeps the teeth of everything he kills'),
         Merc('Ilse',2,'physical','Plants',{'Farming':3,'Woodcutting':1,'Mining':0.5,'Survival':2.5,'Doctor':1.5},'archer, grew up on a herb farm that burned'),
         Merc('Corvin',2,'fire','Books',{'Farming':0.5,'Woodcutting':0.5,'Mining':1,'Survival':1,'Cooking':2},'expelled apprentice, reads at meals')]
g.b={'Woodcutter':{'lvl':1,'up':[],'relics':[]},'Notice Board':{'lvl':1,'up':[],'relics':[]}}
g.research=[]; g.ticks=None; g.hungry=0; g.log=[]
RES={'Kitchen':(4,None),'Gardens':(4,None),'Trophy Hall':(3,None),'Masonry':(6,None),"Scout's Table":(6,None),
     'Medicine':(6,None),'Trade Post':(8,None),"Recruiter's Office":(4,None),'Tavern':(10,'Kitchen'),'Mining':(10,'Masonry'),'Fine Rooms':(12,'Masonry')}
UNL={'Kitchen':'Kitchen','Gardens':'Gardens','Trophy Hall':'Trophy Hall','Masonry':'Quarry',"Scout's Table":"Scout's Table",
     'Medicine':'Infirmary','Trade Post':'Trade Post','Tavern':'Tavern','Mining':'Mine'}
BLD={'Farm':(20,{'wood':8},1,None),'Hearth':(15,{'wood':6},1,None),'Kitchen':(40,{'wood':12},3,'Kitchen'),'Gardens':(30,{'wood':8},3,'Gardens'),
     'Trophy Hall':(25,{'wood':10},2,'Trophy Hall'),'Quarry':(40,{'wood':6},1,'Masonry'),'Mine':(60,{'stone':10},2,'Mining'),
     "Scout's Table":(30,{'wood':8},2,"Scout's Table"),'Infirmary':(30,{'wood':10},2,'Medicine'),'Tavern':(50,{'wood':10,'stone':6},4,'Tavern'),
     'Trade Post':(40,{'wood':12},2,'Trade Post')}
# custom upgrade trees: name -> (building, gold, mats, prestige, needs-upgrade)
UPG={'Farm:Rows':('Farm',15,{'wood':6},0,None),'Farm:Rows2':('Farm',25,{'wood':8},0,'Farm:Rows'),'Farm:Irrigation':('Farm',30,{'stone':4},1,'Farm:Rows'),
     'Farm:Scarecrow':('Farm',10,{'wood':4},1,None),
     'Woodcutter:Saw Pit':('Woodcutter',20,{'wood':4},0,None),'Woodcutter:Third Axe':('Woodcutter',20,{'wood':6},0,None),
     'Kitchen:Pantry':('Kitchen',20,{'wood':6},0,None),'Kitchen:Ovens':('Kitchen',30,{'stone':6},1,'Kitchen:Pantry'),
     'Gardens:Fountain':('Gardens',40,{'stone':10},3,None),'Gardens:Gardener2':('Gardens',20,{'wood':6},1,None),
     'Trophy Hall:Pedestals':('Trophy Hall',30,{'stone':8},1,None),'Quarry:Second Face':('Quarry',30,{'wood':8},0,None),
     'Hearth:Chimney':('Hearth',20,{'stone':4},1,None),'Infirmary:Beds':('Infirmary',20,{'wood':6},1,None)}
SLOTS={'Farm':1,'Woodcutter':2,'Quarry':1,'Mine':1,'Kitchen':1,'Gardens':1,'Infirmary':1,"Scout's Table":0,'Trophy Hall':0,'Tavern':1,'Trade Post':0,'Hearth':0}
JOBB={'farm':'Farm','wood':'Woodcutter','quarry':'Quarry','mine':'Mine','cook':'Kitchen','garden':'Gardens','doctor':'Infirmary','tavern':'Tavern','forage':None,'rest':None}
def P(*a): g.log.append(' '.join(str(x) for x in a))
def has(b): return b in g.b
def slots(b):
    n=SLOTS.get(b,0); u=g.b[b]['up']
    n+= ('Farm:Rows' in u)+('Farm:Rows2' in u)+('Woodcutter:Third Axe' in u)+('Quarry:Second Face' in u)+('Gardens:Gardener2' in u)+('Infirmary:Beds' in u)
    return n
def prestige():
    p=0
    for k,v in g.b.items():
        p+= BLD[k][2] if k in BLD else 1
        p+= sum(max(1,UPG[u][3]) for u in v['up'])
        if k in ('Trophy Hall','Gardens','Farm'): p+=sum(RPRES[r['rar']] for r in v['relics'])
    p+= sum(1+ (m.room['lvl']-1)+len(m.room['relics']) for m in g.mercs if m.room)
    return p
def eff():
    short=max(0,sum(RES[r][0] for r in g.research)-prestige()); e={}
    for r in reversed(g.research):
        c=RES[r][0]; cut=min(short,c); e[r]=1-cut/c; short-=cut
    return e
def beff(b):
    for r,u in UNL.items():
        if u==b and r in g.research: return eff()[r]
    return 1.0
def ladder(rng,floor=1.0):
    stop={1:.5,1.5:.6,2:.7,2.5:.52,3:.7,3.5:.75,4:.8,4.5:.85,5:1}; s=floor
    while rng.random()>stop[s]: s+=0.5
    return s
def rel_roll(rng,bump=0):
    r=rng.random(); i=0 if r<.6 else 1 if r<.88 else 2 if r<.98 else 3
    i=min(3,i+bump); kinds=['Charm','Idol','Tome','Lute','Blade','Gem','Pelt','Map','Candle','Skull','Banner','Shell']
    t=rng.randrange(12); return {'name':f"{RAR[i].title()} {kinds[t]}",'rar':i,'trait':TASTES[t]}
def recruit(rng):
    s=ladder(rng,1.5 if "Recruiter's Office" in g.research else 1.0)
    sk={k:max(0.5,min(5,round(rng.uniform(0,s+1)*2)/2)) for k in UNIV}
    for k in TRAINED:
        if rng.random()<.3: sk[k]=max(0.5,round(rng.uniform(0.5,s+1)*2)/2)
    return Merc(next(NAMES),s,rng.choice(['physical','physical','fire','holy']),rng.choice(TASTES),sk)
def comfort(m,detail=False):
    e=eff(); c={'food':0,'shared':0,'room':0}
    c['food']= (2 if m.name in g.cooked else 1) if not g.hungry else 0
    if has('Hearth') and g.hearth_lit: c['shared']+=1
    if has('Gardens') and g.gardener: c['shared']+=1*e.get('Gardens',1)+(1 if 'Gardens:Fountain' in g.b['Gardens']['up'] else 0)
    if has('Tavern') and g.tavern_open: c['shared']+=2*e.get('Tavern',1)
    if m.name in g.ot: c['shared']-=1
    if m.room:
        c['room']+=2+(m.room['lvl']-1)
        for r in m.room['relics']: c['room']+=RCOMF[r['rar']]+(1 if r['trait']==m.taste else 0)
        if m.room.get('servant'): c['room']+=2
    tot=round(sum(c.values()),1)
    return (tot,c) if detail else tot
def board(w):
    rng=random.Random(f"{SEED}-board-{w}"); top=max(m.lvl for m in g.mercs)
    q=[]
    for i,d in enumerate([max(1,1+top//4-1),1+top//4,2+top//4]):
        kinds=['gold','relic','relic','stone','iron','ticket','captive','food']
        if g.ticks: kinds=g.ticks
        k=rng.choice(kinds) if i<2 or not g.ticks else rng.choice(kinds)
        if i==0 and w%4==0: k='captive'
        q.append({'d':d,'foe':rng.choice(list(FOES)),'kind':k,'check':rng.choice(['Survival','Mining','Doctor','Survival','Woodcutting']),'n':2+d,'seed':f"{SEED}-q-{w}-{i}"})
    return q
def run_quest(w,q,squad,elite,retreat):
    rng=random.Random(q['seed']); sq=[m for m in g.mercs if m.name in squad and m.hurt<2]
    P(f"  WATCH: {', '.join(m.name for m in sq)} walk in. {q['foe']}, diff {q['d']}, {q['n']} events, pays {q['kind']}.")
    loot={'gold':0,'drops':[]}; bonus=0; done=True; cleared=0
    evs=['fight']*(q['n']-1)+['check']; rng.shuffle(evs); evs.insert(len(evs)-1,'branch') if q['d']>=2 else None; evs.append('loot') if rng.random()<.5 else None
    for i,ev in enumerate(evs):
        if sum(m.hurt>0 for m in sq)>=retreat and ev=='fight':
            P(f"  RETREAT pressed ({sum(m.hurt>0 for m in sq)} hurt). Keeps loot + share of reward."); done=False; break
        if ev=='branch':
            P(f"  BRANCH: {'elite' if elite else 'normal'} path chosen."); bonus+= 1 if elite else 0; continue
        if ev=='loot':
            gld=rng.randint(3,8)*q['d']; loot['gold']+=gld; P(f"  loot: a stash, +{gld}g"); continue
        if ev=='check':
            bon=lambda m:m.skl(q['check'])+int(2*m.sk.get(q['check'],[0,0])[1]); best=max(sq,key=bon); dc=6+2*q['d']; r=rng.randint(1,20); tot=r+bon(best)
            if tot>=dc:
                loot['gold']+=5*q['d']; P(f"  check {q['check']} DC{dc}: {best.name} rolls {r}+{bon(best)}={tot} PASS (+{5*q['d']}g)") if True else None
                if tot-dc<=1: best.story.append(f"w{w} scraped a {q['check']} check by a hair")
            else:
                loot['penalty']=loot.get('penalty',0)+1; P(f"  check {q['check']} DC{dc}: {best.name} rolls {r}+{bon(best)}={tot} FAIL, reward cut 25%")
            continue
        cleared+=1
        last= i==len(evs)-1 or all(e!='fight' for e in evs[i+1:])
        F=14*q['d']**1.3*rng.uniform(.85,1.15)*(1.3 if last else 1)*(1.4 if bonus and last else 1)
        S=sum(m.power(q['foe']) for m in sq)*rng.uniform(.85,1.15); mgn=S/F
        if mgn>=1.4: P(f"  fight{' (boss)' if last else ''}: {S:.0f} vs {F:.0f}, clean win")
        elif mgn>=1.0:
            if rng.random()<(1.4-mgn)/.4:
                v=rng.choice([m for m in sq if m.hurt<2]); v.hurt+=1; P(f"  fight{' (boss)' if last else ''}: {S:.0f} vs {F:.0f}, won, {v.name} {'hurt' if v.hurt==1 else 'WOUNDED'}")
            else: P(f"  fight{' (boss)' if last else ''}: {S:.0f} vs {F:.0f}, won")
        elif mgn>=0.75:
            vs=rng.sample([m for m in sq if m.hurt<2],min(2 if rng.random()<.5 else 1,len([m for m in sq if m.hurt<2])))
            for v in vs: v.hurt+=1; v.story.append(f"w{w} won by a hair vs {q['foe']}")
            P(f"  fight{' (boss)' if last else ''}: {S:.0f} vs {F:.0f}, WON BY A HAIR, hurt: {', '.join(v.name+('(WOUNDED)' if v.hurt>=2 else '') for v in vs)}")
        else:
            vs=rng.sample(sq,min(2,len(sq)))
            for v in vs: v.hurt+=1
            P(f"  fight: {S:.0f} vs {F:.0f}, LOST, forced retreat; hurt {', '.join(v.name for v in vs)}"); done=False; cleared-=1; break
    nf=sum(e=='fight' for e in evs); share=1.0 if done else cleared/nf
    if share>0:
        share*=max(0.25,1-0.25*loot.get('penalty',0))
        gold=round((20*q['d']+rng.randint(0,10))*share); loot['gold']+=gold; n=max(0,round((q['d']//2+1+bonus)*share)) if done else int((q['d']//2+1)*share+0.5)
        for _ in range(n):
            k=q['kind']
            if k=='gold': loot['gold']+=15*q['d']
            elif k=='relic': loot['drops'].append(('relic',rel_roll(rng,bonus)))
            elif k in('stone','iron','food'): loot['drops'].append((k,rng.randint(6,10)*(1 if k!='iron' else 0.6)*q['d']))
            elif k=='ticket': loot['drops'].append(('ticket',1))
            elif k=='captive': st=ladder(rng); loot['drops'].append(('captive',{'name':next(CNAMES),'star':st,'skill':rng.choice(UNIV),'sell':int(15*st*st),'job':None}))
        for m in sq: gain=3*q['d']; m.xp+=gain
    for m in sq:
        if not done: m.xp+=q['d']
    P(f"  REWARD PAGE: {'COMPLETE' if done else f'RETREATED ({share:.0%} of reward)'} +{loot['gold']}g " + ', '.join(f"{k}:{v['name'] if isinstance(v,dict) else round(v)}" for k,v in loot['drops']))
    g.gold+=loot['gold']
    for k,v in loot['drops']:
        if k=='relic': g.relics.append(v)
        elif k=='captive': g.captives.append(v)
        elif k=='ticket': g.tickets+=1
        else: setattr(g,k,getattr(g,k)+round(v))
def week(w,pl):
    P(f"\n=== WEEK {w} === gold {g.gold} food {g.food} wood {g.wood} stone {g.stone} iron {g.iron} | Prestige {prestige()} held / {sum(RES[r][0] for r in g.research)} spent")
    q=g.boards[w][pl['quest']] if pl.get('quest') is not None else None
    if q: run_quest(w,q,pl['squad'],pl.get('elite',False),pl.get('retreat',2))
    # base report
    jobs=pl.get('jobs',{}); used={}; rep=[]; e=eff(); g.cooked=set(); g.gardener=False
    workers=[m for m in g.mercs if not (q and m.name in pl['squad'])]
    for m in workers:
        j=jobs.get(m.name,'idle')
        if m.hurt>=2: j='wounded'
        if j=='idle': rep.append(f"{m.name} IDLE"); continue
        b=JOBB.get(j); 
        if b and (not has(b) or used.get(b,0)>=slots(b)): rep.append(f"{m.name}: no slot at {b}, IDLE"); continue
        if b: used[b]=used.get(b,0)+1
        ot=j.endswith('+ot'); j=j.replace('+ot','')
        if ot: g.ot.add(m.name)
        do_job(m,j,rep,e,True,1.5 if ot else 1)
    for c in g.captives:
        j=c['job']
        if not j or j=='servant': continue
        b=JOBB.get(j)
        if b and (not has(b) or used.get(b,0)>=slots(b)): rep.append(f"{c['name']}(captive): no slot, idle"); continue
        if b: used[b]=used.get(b,0)+1
        do_job(c,j,rep,e,False)
    # upkeep
    eaters=len(g.mercs)+len(g.captives); 
    if has('Tavern') and g.food>=eaters+len(g.mercs)//2: g.tavern_open=True; g.food-=len(g.mercs)//2
    else: g.tavern_open=False
    g.hungry= g.food<eaters; g.food=max(0,g.food-eaters)
    g.hearth_lit= has('Hearth') and g.wood>=1; g.wood-= 1 if g.hearth_lit else 0
    if has('Kitchen') and g.cooked and g.wood>=1: g.wood-=1
    elif has('Kitchen'): g.cooked=set()
    wg=sum(wage(m.lvl) for m in g.mercs); g.gold-=wg
    P('  BASE REPORT: '+'; '.join(rep)+f" | ate {eaters} food, wages {wg}g{' | HUNGRY' if g.hungry else ''}{'' if not has('Hearth') or g.hearth_lit else ' | HEARTH OUT'}")
    # healing, levels, comfort
    for m in list(g.mercs):
        if m.hurt==1 and not (q and m.name in pl['squad']): m.hurt=0
        elif m.hurt>=2 and not (q and m.name in pl['squad']) and m.name not in g.treated:
            rng=random.Random(f"{SEED}-wound-{w}-{m.name}")
            r=rng.random()
            if r<.1: P(f"  ** {m.name} died of untreated wounds."); g.mercs.remove(m); continue
            elif r<.35: m.hurt=1; P(f"  {m.name} pulls through untreated (now hurt)")
        cap=2+comfort(m)
        while m.xp>=2*m.lvl and m.lvl<min(cap,20): m.xp-=2*m.lvl; m.lvl+=1; P(f"  {m.name} -> Lv {m.lvl}")
        if m.lvl>cap: m.unhappy+=1
        else: m.unhappy=0
        if m.unhappy>=4: P(f"  ** {m.name} LEFT (unhappy 4 weeks)"); g.mercs.remove(m)
    for a in pl.get('after',[]): act(w,a)
    st=[]
    for m in g.mercs:
        t,c=comfort(m,True)
        st.append(f"{m.name} {m.star}* Lv{m.lvl}(xp{m.xp}) cap{2+t:g} C[f{c['food']} s{c['shared']:g} r{c['room']:g}]{' hurt' if m.hurt==1 else ' WOUNDED' if m.hurt>=2 else ''}{' UNHAPPY'+str(m.unhappy) if m.unhappy else ''}")
    P('  ROSTER: '+' | '.join(st))
    if g.captives: P('  CAPTIVES: '+', '.join(f"{c['name']} {c['star']}* {c['skill']} [{c['job']}]" for c in g.captives))
    if g.relics: P('  VAULT: '+', '.join(f"{r['name']}({r['trait']})" for r in g.relics))
    P(f"  END: gold {g.gold} food {g.food} wood {g.wood} stone {g.stone} iron {g.iron} tickets {g.tickets} | Prestige {prestige()} / spent {sum(RES[r][0] for r in g.research)} eff {dict((k,round(v,2)) for k,v in eff().items() if v<1)}")
g.treated=set(); g.ot=set()
def do_job(m,j,rep,e,merc,otm=1):
    sk=lambda k: (m.skl(k) if merc else (1+2*m['star'] if m['skill']==k else 1))
    nm=m.name if merc else m['name']+'(c)'; f=otm*(0.5 if merc and m.hurt==1 else 1)*(0.75 if merc and m.unhappy else 1)
    if j=='farm':
        mult=(1.3 if 'Farm:Irrigation' in g.b['Farm']['up'] else 1)*(1.1 if 'Farm:Scarecrow' in g.b['Farm']['up'] else 1)
        n=round((2+sk('Farming')/2)*mult*f); g.food+=n; rep.append(f"{nm} farms {n} food"); k='Farming'
    elif j=='forage': n=round((1+sk('Survival')/3)*f); g.food+=n; rep.append(f"{nm} forages {n} food"); k='Survival'
    elif j=='wood': n=round((3+sk('Woodcutting')/2)*(1.25 if 'Woodcutter:Saw Pit' in g.b['Woodcutter']['up'] else 1)*f); g.wood+=n; rep.append(f"{nm} cuts {n} wood"); k='Woodcutting'
    elif j=='quarry': n=round((1+sk('Mining')/2)*e.get('Masonry',1)*f); g.stone+=n; rep.append(f"{nm} quarries {n} stone"); k='Mining'
    elif j=='mine': n=round((0.5+sk('Mining')/3)*e.get('Mining',1)*f); g.iron+=n; rep.append(f"{nm} mines {n} iron"); k='Mining'
    elif j=='cook':
        n=round((3+sk('Cooking')+(3 if 'Kitchen:Pantry' in g.b['Kitchen']['up'] else 0))*e.get('Kitchen',1))
        g.cooked=set(x.name for x in sorted(g.mercs,key=lambda x:-x.lvl)[:n]); rep.append(f"{nm} cooks for {len(g.cooked)}"); k='Cooking'
    elif j=='garden': g.gardener=True; rep.append(f"{nm} tends the gardens"); k='Farming'
    elif j=='doctor':
        k='Doctor'; pats=[x for x in g.mercs if x.hurt>=2][:slots('Infirmary')]
        for p in pats:
            rng=random.Random(f"{SEED}-op-{p.name}-{len(p.story)}-{g.gold}"); r=rng.randint(1,20); t=r+sk('Doctor')*2+4*e.get('Medicine',1)
            g.treated.add(p.name)
            if r==1: P(f"  ** OPERATION: {nm} on {p.name}: natural 1. {p.name} dies on the table."); g.mercs.remove(p)
            elif t>=14: p.hurt=1; p.story.append(f"saved by {nm}'s operation ({r}+{t-r} vs 14)"); rep.append(f"{nm} operates on {p.name}: {r}+{t-r} SAVED")
            else: rep.append(f"{nm} operates on {p.name}: {r}+{t-r} fails, still wounded")
        if not pats: rep.append(f"{nm} doctors (no patients)")
    elif j=='rest': rep.append(f"{nm} rests"); k=None
    else: rep.append(f"{nm} ?{j}"); k=None
    if merc:
        m.xp+=1
        if k and k in m.sk and m.sk[k][1]>0:
            s=m.sk[k]; s[2]+=1; capn=min(m.lvl,cap_star(s[1]))
            if s[2]>=s[0] and s[0]<capn: s[2]=0; s[0]+=1
def pay(gold,mats):
    if any(getattr(g,k)<v for k,v in mats.items()): return False
    g.gold-=gold
    for k,v in mats.items(): setattr(g,k,getattr(g,k)-v)
    return True
def act(w,a):
    v,_,arg=a.partition(' ')
    if v=='build':
        gc,mats,_,req=BLD[arg]
        if req and req not in g.research: P(f"  !! {arg} needs research {req}"); return
        if pay(gc,mats): g.b[arg]={'lvl':1,'up':[],'relics':[]}; P(f"  built {arg}")
        else: P(f"  !! can't afford {arg}")
    elif v=='upgrade':
        b,gc,mats,_,need=UPG[arg]
        if need and need not in g.b[b]['up']: P(f"  !! {arg} needs {need}"); return
        if pay(gc,mats): g.b[b]['up'].append(arg); P(f"  upgraded {arg}")
        else: P(f"  !! can't afford {arg}")
    elif v=='research':
        c,need=RES[arg]
        if need and need not in g.research: P(f"  !! {arg} needs {need}"); return
        if sum(RES[r][0] for r in g.research)+c<=prestige(): g.research.append(arg); P(f"  researched {arg}")
        else: P(f"  !! not enough Prestige for {arg}")
    elif v=='unlearn': g.research.remove(arg); P(f"  unlearned {arg}")
    elif v=='room':
        m=next(x for x in g.mercs if x.name==arg)
        if m.room is None:
            if pay(30,{'wood':10}): m.room={'lvl':1,'relics':[],'servant':None}; P(f"  room built for {arg}")
            else: P("  !! can't afford room")
        else:
            if m.room['lvl']==1 and 'Fine Rooms' in g.research and pay(30,{'stone':8}): m.room['lvl']=2; P(f"  {arg}'s room -> lvl2")
            elif m.room['lvl']==2 and pay(50,{'iron':4}): m.room['lvl']=3; P(f"  {arg}'s room -> lvl3")
            else: P("  !! can't upgrade room")
    elif v=='place':   # place <relic name> > <merc or building>
        rn,_,dst=arg.partition(' > '); r=find_relic(rn)
        if dst in g.b: g.b[dst]['relics'].append(r)
        else: next(x for x in g.mercs if x.name==dst).room['relics'].append(r)
        P(f"  placed {rn} in {dst}")
    elif v=='labor':   # labor wood 6 : day laborers, 3g a wood / 5g a stone / 3g a food, max 10 a week
        k,n=arg.split(); n=min(int(n),10); c={'wood':3,'stone':5,'food':3}[k]*n; g.gold-=c; setattr(g,k,getattr(g,k)+n); P(f"  hired day labor: +{n} {k} for {c}g")
    elif v=='preview':
        sv=g.research[:]; print('PREVIEW', arg)
    elif v=='move':
        rn,_,dst=arg.partition(' > ')
        for src in [b['relics'] for b in g.b.values()]+[m.room['relics'] for m in g.mercs if m.room]:
            r=next((x for x in src if x['name']==rn),None)
            if r: src.remove(r); g.relics.append(r); break
        before=eff(); act(w,f"place {rn} > {dst}"); cut={k:round(v,2) for k,v in eff().items() if v<before.get(k,1)}
        if cut: P(f"  (preview shown before the move: research loses efficiency {cut})")
    elif v=='sell':
        r=find_relic(arg,False)
        if r: g.relics.remove(r); g.gold+=RSELL[r['rar']]; P(f"  sold {arg} +{RSELL[r['rar']]}g"); return
        c=next(x for x in g.captives if x['name']==arg); g.captives.remove(c); g.gold+=c['sell']; P(f"  sold captive {arg} +{c['sell']}g")
    elif v=='captive':  # captive Name job | servant:Merc
        n,_,j=arg.partition(' '); c=next(x for x in g.captives if x['name']==n)
        if j.startswith('servant:'):
            c['job']='servant'; next(x for x in g.mercs if x.name==j[8:]).room['servant']=n
        else: c['job']=j
        P(f"  captive {n} -> {j}")
    elif v=='pull':
        if g.tickets<1: P("  !! no ticket"); return
        rng=random.Random(f"{SEED}-pull-{w}-{g.tickets}"); g.tickets-=1; m=recruit(rng); g.pending=m
        P(f"  PULL: {m.name} {m.star}* {m.dtype}, likes {m.taste}, skills {', '.join(f'{k} {s[1]:g}*' for k,s in m.sk.items())}")
    elif v=='hire': g.mercs.append(g.pending); P(f"  hired {g.pending.name}")
    elif v=='dismiss': P(f"  dismissed {g.pending.name}")
    elif v=='fire': m=next(x for x in g.mercs if x.name==arg); g.mercs.remove(m); P(f"  dismissed {arg} from the roster")
    elif v=='tick' and "Scout's Table" not in g.b: P("  !! needs a Scout's Table")
    elif v=='tick': g.ticks=arg.split(','); P(f"  ticks: {g.ticks}")
    elif v=='trade': a2,_,b2=arg.partition('>'); n=int(a2.split(':')[1]); setattr(g,a2.split(':')[0],getattr(g,a2.split(':')[0])-n); setattr(g,b2,getattr(g,b2)+n//2); P(f"  traded {a2} for {n//2} {b2}")
    elif v=='treat': g.treated.add(arg)
    else: P(f"  ?? {a}")
def find_relic(n,remove=True):
    r=next((x for x in g.relics if x['name']==n),None)
    if r and remove: g.relics.remove(r)
    return r
g.boards={}; g.cooked=set(); g.gardener=False; g.hearth_lit=False; g.tavern_open=False; g.pending=None
last=max(PLAN) if PLAN else 0
for w in range(1,last+2):
    g.boards[w]=board(w); g.treated=set(); g.ot=set()
    if w<=last: week(w,PLAN[w])
show=int(sys.argv[1]) if len(sys.argv)>1 else 6
out='\n'.join(g.log).split('\n=== WEEK ')
print(('\n=== WEEK '.join(['']+out[-show:])) if show else '\n'.join(g.log))
print(f"\n--- BOARD week {last+1} ---")
for i,q in enumerate(g.boards[last+1]): print(f"  [{i}] diff {q['d']} {q['foe']}, {q['n']} events, check {q['check']}, pays {q['kind']}")
print('  research open:', [r for r,(c,n) in RES.items() if r not in g.research and (not n or n in g.research)], 'costs', {r:c for r,(c,n) in RES.items() if r not in g.research})
print('  mercs:', '; '.join(f"{m.name} {m.dtype} {m.taste} {' '.join(f'{k[:4]}{s[0]}/{s[1]:g}*' for k,s in m.sk.items())}" for m in g.mercs))
