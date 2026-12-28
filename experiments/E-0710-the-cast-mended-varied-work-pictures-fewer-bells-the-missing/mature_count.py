"""The women's bodies old to new by mature.json: python3 -B mature_count.py"""
import contextlib,io,collections,json
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
V=json.load(open('mature.json'))
for k in('merc','thrall'):
    w=[i for i in R if '-woman/' in i and ('/thrall-' in i)==(k=='thrall')]; c=[i for i in w if i in V]
    print('\n##',k,{r:(sum(V[i]==r for i in c),dict(collections.Counter(look(i) for i in c if V[i]==r))) for r in(3,2,1,0)})
    for lab,s in(('3 only',[i for i in c if V[i]==3 or look(i)=='MATURE' and V[i]>0]),('3 and 2',[i for i in c if V[i]>=2 or look(i)=='MATURE' and V[i]>0])):
        a=collections.Counter(R[i]['body'] for i in w); b=a-collections.Counter(R[i]['body'] for i in s); print(lab,len(s),f'{100*len(s)/len(w):.1f}% |',', '.join(f'{B} {a[B]} {100*a[B]/len(w):.1f}% -> {b[B]} {100*b[B]/len(w):.1f}%' for B in('curvy','slender','voluptuous','athletic','thick')),'| redraw',sum(look(i)!='MATURE' and drawn7(i) for i in s),'undrawn',sum(not drawn7(i) for i in s),dict(collections.Counter(i.split('-')[0] for i in s)))
    for r in(3,2): print(r,[R[i]['name'] for i in c if V[i]==r][:16])
