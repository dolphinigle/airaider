"""Women's bodies from old to new when the mature ones become `mature`: python3 -B mature_mix.py -> raw/mature-pick.json"""
import json,glob,os,re,collections,sys; sys.argv=['x','none','0','1']
src=open('mature.py').read().split("if sys.argv[1]=='plan'")[0]; H=os.getcwd(); exec(src.replace("os.path.dirname(os.path.abspath(__file__))","os.getcwd()"))
O=set(R)
for f in glob.glob(W7+'/tables/*/rows/*.json'):
    t=f.split('/')[-3]; q=json.load(open(f))
    for x in (q if isinstance(q,list) else [q]): R.setdefault(t+'/'+x['id'],x)
print('rows',len(R),'of them E-0707',len(R)-len(O)); drawn7=lambda i:os.path.exists(f'{W7}/raw/pics/{nm(i)}.png') or splash(i) is not None
AGE=re.compile(r"\b(forties|thirties|laugh lines|smile lines|fine lines|faint lines|crow.s feet|greying|middle-aged|(silver|grey|steel)-streaked|threaded (with )?(grey|silver)|(grey|silver) (streaks?|temples)|streaked (with )?(grey|silver))\b",re.I)
txt=lambda x:' '.join(str(x.get(k,'')) for k in('name','twist','face','bodyText','expression'))
look=lambda i:(re.findall(r'YOUNG|GROWN|MATURE',open(f'{H}/raw/mature/{nm(i)}.txt').read()) or ['?'])[-1] if os.path.exists(f'{H}/raw/mature/{nm(i)}.txt') else '-'
pick={}
for k,men in(('merc',0),('thrall',0)):
    q=[i for i in R if ('/thrall-' in i)==(k=='thrall')]; w=[i for i in q if '-woman/' in i]; m=[i for i in q if '-man/' in i]; mm=sum(R[i].get('body')=='mature' for i in m); n=round(len(w)*mm/len(m))
    c=[i for i in w if cand(R[i])]; age=[i for i in c if AGE.search(txt(R[i]))]; mat=[i for i in c if i not in age and re.search(r'\bmature\b',txt(R[i]),re.I)]
    print(f'\n## {k}: women {len(w)}, men {len(m)}, mature men {mm} = {100*mm/len(m):.1f}% -> women {n}; age written {len(age)}, only the word mature {len(mat)}, looks mature {sum(look(i)=="MATURE" for i in c)}; not drawn yet among candidates {sum(not drawn7(i) for i in c)}')
    S=sorted(c,key=lambda i:(look(i)!='MATURE',i not in age,i not in mat,{'GROWN':0,'-':0,'YOUNG':1}.get(look(i),1)))
    for lab,s in(('written age only',[i for i in S if look(i)=='MATURE' or i in age]),('same share as men',S[:n]),('everyone described mature',[i for i in S if look(i)=='MATURE' or i in age or i in mat])):
        a=collections.Counter(R[i].get('body') for i in w); b=a-collections.Counter(R[i].get('body') for i in s); print(f'{lab}: mature {len(s)} ({100*len(s)/len(w):.1f}%) | '+', '.join(f'{B} {a[B]} ({100*a[B]/len(w):.1f}%) -> {b[B]} ({100*b[B]/len(w):.1f}%)' for B in('curvy','slender','voluptuous','athletic','thick')),'| redraw',sum(look(i)!='MATURE' and drawn7(i) for i in s),'undrawn',sum(not drawn7(i) for i in s),'| races',dict(collections.Counter(i.split('-')[0] for i in s)))
        if lab=='same share as men': pick[k]=s
json.dump(pick,open('raw/mature-pick.json','w'))
A=[i for i in R if '-woman/' in i and (look(i)=='MATURE' or AGE.search(txt(R[i])))]; json.dump(sorted(A),open('raw/mature-age.json','w')); sh=lambda i:os.path.exists(f'{H}/raw/pics/sheet-{nm(i)}.png') or os.path.exists(f'/mnt/work/airaider-splash/pages/pose10/out/{nm(i)}.png')
for k in('merc','thrall'):
    s=[i for i in A if ('/thrall-' in i)==(k=='thrall')]; r=[i for i in s if look(i)!='MATURE' and drawn7(i)]; print('\n#',k,len(s),'splash redraws',len(r),'with a sheet in this run',sum(map(sh,r)))
    for i in s: g=AGE.search(txt(R[i])); print(i,'|',R[i]['name'],'|',look(i),'|',re.sub(r'\s+',' ',txt(R[i])[max(0,g.start()-45):g.end()+30]) if g else 'by the picture')
