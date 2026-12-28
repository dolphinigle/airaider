"""Fresh readers: python3 -B mature_read.py -> mature20/read.json (the 20 new women, whole, side by side) and body/read2.json (the mended ones)"""
import sys; sys.argv=['x','none']
from body_rows import *
RW_=J(ROOT+'/mature20/rows/new.json'); SP={i:x for f in glob.glob(ROOT+'/mature20/splash/*.json') for i,x in J(f).items()}; LN={}
for f in glob.glob(ROOT+'/mature20/lines/*.json'):
    q=J(f); LN.update(q if isinstance(q,dict) else {x['id']:x for x in q})
SYR='You check finished people of a medieval-fantasy mercenary-company game that players collect. You know nothing else. Everybody is a grown adult.'; OUT='One JSON object on ONE line for each fault: {"id": "...", "field": "...", "why": "under 25 words"}. If there is none, reply NONE.'
def m1(k):
    ids=[i for i in RW_ if ('/thrall-' in i)==k]; other=[f"{RW_[i]['name']}: {RW_[i]['clothes'][:120]}" for i in RW_ if i not in ids]
    return WR.objs(SYR,'\n'.join(json.dumps({'id':i,**{a:v for a,v in RW_[i].items() if a not in('group','poses','id')},'big picture':{a:SP[i].get(a) for a in('pose','place','out','kit','look','faces')},'small pictures':LN.get(i)},ensure_ascii=False) for i in ids)+'\n\nThe other women of the same round:\n'+'\n'.join(other)+'\n\nAll of them are mature women, late thirties to fifties, seasoned and beautiful. Name only real faults: her face does not show her age; row, big picture and small pictures contradict each other in clothes, hair, colours, gear or body; a pose that cannot be done or drawn; a thing that makes no sense for who she is; two women who would look alike side by side; broken English; a child, a rider, blood, a bell or a church. '+OUT,f'mature read {k}')
def m2(z):
    CG=changes(); 
    def aft(i): it=item(i); x=CG[i]; return {p:{**it[p],**(x.get(p) or {})} for p in('row','splash','sprites')}
    ids=z; return WR.objs(SYR,'\n'.join(json.dumps({'id':i,'body type':CH_[i]+': '+DEF[CH_[i]],**aft(i)},ensure_ascii=False) for i in ids)+'\n\nName only real faults: words that do not fit the body type; row, big picture and small pictures contradict each other in clothes, hair, colours, gear or body; broken English. '+OUT,'mended read')
Y=sorted({i for f in glob.glob(ME+'/change/[yz]*.json') for i in J(f)})
with cf.ThreadPoolExecutor(4) as ex: a=[ex.submit(m1,k) for k in(False,True)]; b=[ex.submit(m2,Y[n::2]) for n in range(2)]; A1=[x for f in a for x in f.result()]; B1=[x for f in b for x in f.result()]
json.dump(A1,open(ROOT+'/mature20/read.json','w'),indent=0,ensure_ascii=False); json.dump(B1,open(ME+'/read2.json','w'),indent=0,ensure_ascii=False)
print(len(LN),'have small-picture lines'); [print(x['id'],'|',x['field'],'|',x['why']) for x in A1+[{'id':'---','field':'','why':''}]+B1]
