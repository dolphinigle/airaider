"""20 NEW mature women, nobody replaced (the designer: "just ADD a few instead of replacing. like add 20 spread across"; "mature women should be split, the percentage is for both merc/thrall"): 12 mercs, 8 thralls.
  python3 -B mature_new.py cast | rows     -> mature20/plan.json, mature20/rows/new.json"""
import os,sys; STEP=sys.argv[1]; os.environ['ROUND']='mature20'; HERE=os.path.dirname(os.path.abspath(__file__)); os.makedirs(HERE+'/mature20/rows',exist_ok=True)
import json
for f in('trades','cast','bells'):
    if not os.path.exists(f'{HERE}/mature20/{f}.json'): json.dump([],open(f'{HERE}/mature20/{f}.json','w'))
from rows import *
RACES=['northerner','westerner','easterner','southerner','elf','orc','dragonkin','catkin','wolfkin']; W=[i for i in KEY if '-woman/' in i]; g=lambda i:R[KEY[i]]['group']
MG=sorted({g(i) for i in W if '/thrall-' not in i}); TG=sorted({g(i) for i in W if '/thrall-' in i and any(g(i)==f"thrall-{x}" for x in MG)}); fam=collections.Counter(R[KEY[i]]['archetypeFamily'] for i in W)
LOOK='A mature woman: late thirties to fifties, seasoned and still beautiful. Her FACE shows it at the first glance: fine lines at the eyes and mouth, perhaps grey or silver in the hair. Any figure: slim, curvy, strong, full.'
if STEP=='cast':
    old=[i for i,v in J(ROOT+'/mature.json').items() if v>=2]
    m='WHAT IS MISSING: '+LOOK+'\n\nPLACES: 12 mercenaries, at least one from every people ('+', '.join(RACES)+'), and 8 thralls (captives of the company, proud people with an old life behind them) from 8 different peoples.\nMercenary groups (a fighting style or a work skill): '+', '.join(MG)+'\nThrall groups: '+', '.join(TG)+'\nTemper families of the women, with how many have each: '+', '.join(f'{a} {n}' for a,n in fam.most_common())+'\n\nWOMEN WRITTEN AS SEASONED ALREADY; the new ones are clearly other people:\n'+'\n'.join(f"{i} | {R[KEY[i]]['name']} | {R[KEY[i]]['twist']}" for i in old)+'''\n\nInvent the 20. Players should fall for each of them: the older woman who has seen it all, commands, teases, protects, seduces with a glance, or terrifies. Mix them: about half fight, half work; hard and soft, grand and humble, cool and warm; five or six different figures, at least two of them slim and two strong; hair never always grey: silver streaks, a white lock, a steel braid, dark hair with grey temples, or colour kept and only the lines show. 20 different groups. No mothers with children, no nuns, no bells, nobody rides.
Reply with one JSON object per woman on ONE line: {"kind": "merc|thrall", "race": "...", "group": "...", "heritage": "for the four human peoples only", "family": "...", "becomes": "who she is, one plain warm sentence of 12 to 22 words", "figure": "3 to 8 words", "age shows in": "3 to 10 words", "outfit": "8 to 15 words", "colours": "three"}.'''
    def go():
        q=[json.loads(l) for l in P.ask('You cast a medieval-fantasy mercenary-company game: hundreds of finished, attractive, clearly different people that players collect and love.',m,effort='medium',writes=False)[0].split('\n') if l.strip().startswith('{')]
        M_=[x for x in q if x['kind']=='merc']; T_=[x for x in q if x['kind']=='thrall']; assert (len(M_),len(T_))==(12,8),(len(M_),len(T_)); assert {x['race'] for x in M_}==set(RACES) and len({x['race'] for x in T_})==8; assert all(x['group'] in MG for x in M_) and all(x['group'] in TG for x in T_),[x['group'] for x in q]; assert len({x['group'].replace('thrall-','') for x in q})>=18; return q
    q=P.tries(go,'cast mature')
    for x in q:
        t=x['race']+'-woman'; n=max(int(i.rsplit('-',1)[1]) for i in KEY if i.startswith(t+'/') and g(i)==x['group']); x['id']=f"{t}/{x['group']}-{n+1}"; assert x['id'] not in KEY
    json.dump(q,open(ME+'/plan.json','w'),indent=0,ensure_ascii=False); [print(x['id'],'|',x['family'],'|',x['becomes'],'|',x['figure'],'|',x['age shows in'],'|',x['outfit'],'|',x['colours']) for x in q]
if STEP=='rows':
    PL=J(ME+'/plan.json'); f=ME+'/rows/new.json'; keep={}; why={}
    mate=lambda x:[i for i in KEY if i.startswith(x['race']+'-woman/') and g(i)==x['group']]
    SYS=system('thrall').split('\n\nTHIS JOB.')[0]+'''\n\nTHIS JOB. 20 new people for the table, all grown women with the body "mature". '''+LOOK+''' "face" says those signs of age plainly and lovingly, with everything else that makes her beautiful; "bodyText" says her figure and that it is a mature woman's. "plan" is who she is: keep it. The rows of her own group stand beside it: match their fields and style exactly and be somebody else than any of them. First sketch all twenty in a few words and read the sketches side by side: no two outfits, silhouettes, colours, hair or names alike. No bell, bee, puppet, grave or juggling. Nobody rides; nothing bleeds; no church, chapel or cross; no leather in a restraint; no writing that must be read.'''
    FK={x['id']:[k for k in R[KEY[mate(x)[0]]] if k not in('kind','group','job','id','poses','lowerGarment')] for x in PL}
    def bad(i,x,p):
        b=[k for k in FK[i] if k not in x]
        if b: return ['missing '+', '.join(b)]
        n=lambda s:len(str(s).split()); t=' '.join(str(v) for v in x.values())
        if x['body']!='mature': b.append('body is "mature"')
        if not re.search(r'\blines?\b|crow.s f|crease',x['face']): b.append('face: say the lines')
        if BELL.search(t): b.append('a bell')
        if not 28<=n(x['clothes'])<=85: b.append(f'clothes {n(x["clothes"])} words, 35 to 70')
        if not 6<=n(x['kit'])<=32: b.append('kit 8 to 25 words')
        if not 10<=n(x['twist'])<=30: b.append('twist 12 to 25 words')
        if len(x['palette'])!=3 or not all(re.fullmatch(r'#[0-9a-fA-F]{6}',c[1]) for c in x['palette']): b.append('palette: three [name, "#rrggbb"]')
        if (p['kind']=='thrall')!=x['name'].endswith('thrall'): b.append('only a thrall\'s name ends with thrall')
        if p['kind']=='thrall' and 'leather' in x['restraint']: b.append('no leather in the restraint')
        if not isinstance(x['heightCm'],int): b.append('heightCm is a number')
        if x['name'].lower() in {R[k]['name'].lower() for k in R}: b.append('that name is taken')
        return b
    def one(k):
        L=[x for x in PL if x['kind']==k]; ids=[x['id'] for x in L]
        base='\n\n'.join('PLAN '+json.dumps(x,ensure_ascii=False)+'\nTHE GROUP SHE JOINS\n'+'\n'.join(json.dumps({a:v for a,v in R[KEY[i]].items() if a not in('group','poses')},ensure_ascii=False) for i in mate(x)[:3]) for x in L)+'\n\nThe other kind, written by somebody else at the same time; stay clear of them:\n'+'\n'.join(f"- {x['becomes']} {x['outfit']}" for x in PL if x['kind']!=k)+f'\n\nReply with one JSON object per PLAN, in this order, each on ONE line, with "id" (whole, as in the plan) and exactly these fields: '+' // '.join(f"{x['id']}: {', '.join(FK[x['id']])}" for x in L)
        def take(m,n):
            for x in P.lastjson(P.ask(SYS,m,effort='medium',writes=False)[0],n):
                i=x.get('id'); 
                if i not in ids: continue
                b=bad(i,x,next(p for p in L if p['id']==i))
                if b: why[i]=(b,x)
                else: keep[i]={**{a:R[KEY[mate(next(p for p in L if p['id']==i))[0]]][a] for a in('kind','group','job')},**{a:x[a] for a in FK[i]},'id':i.split('/')[1]}; why.pop(i,None)
            assert sum(i in keep or i in why for i in ids)>=len(ids)-1
        P.tries(lambda:take(base,len(L)),'mature rows '+k)
        for _ in range(3):
            z={i:v for i,v in why.items() if i in ids}
            if not z: break
            P.tries(lambda:take(base+'\n\nANSWERED ALREADY; only these broke a rule:\n'+'\n'.join(f'- {json.dumps(x,ensure_ascii=False)} RULE: {"; ".join(b)}' for b,x in z.values())+f'\n\nReply only with these {len(z)}, whole and mended.',len(z)),'mature mend')
    with cf.ThreadPoolExecutor(2) as ex: list(ex.map(one,('merc','thrall')))
    print('LEFT',{i:b for i,(b,x) in why.items()}); json.dump(keep,open(f,'w'),indent=0,ensure_ascii=False); [print(i,'|',x['name'],'|',x['twist'],'|',x['face'][:170],'|',x['bodyText'][:120]) for i,x in keep.items()]
