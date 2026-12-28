"""The pictures of the 20 new mature women on art.py's own passes: python3 -B mature_art.py splash | splashfix | concept | lines"""
import os,sys,json; os.environ['ROUND']='mature20'; H0=os.path.dirname(os.path.abspath(__file__))
PL=json.load(open(H0+'/mature20/plan.json')); json.dump([{'id':x['id'],'trade':'a mature woman of her own kind','becomes':x['becomes']} for x in PL],open(H0+'/mature20/trades.json','w'),indent=0,ensure_ascii=False)
import rows as RW
NW=json.load(open(H0+'/mature20/rows/new.json'))
for x in PL:
    m=next(i for i in RW.KEY if i.startswith(x['race']+'-woman/') and RW.R[RW.KEY[i]]['group']==x['group']); k=(RW.KEY[m][0],x['id']); RW.KEY[x['id']]=k; RW.R[k]=NW[x['id']]; RW.A[k]={}
src=open(H0+'/art.py').read(); exec(compile(src,H0+'/art.py','exec'),{'__name__':'__main__','__file__':H0+'/art.py'})
