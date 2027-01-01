"""After the sheets (unit-art.md section 8, "The effects of a sprite"):
  python3 -B after.py people      the 325 into the sprite pass's list (E-0737 raw/people.json), as E-0758 new10.py does it; only ours, and only whose sheet is drawn
  SLOTS=8 python3 -u -B after.py seen     the second look at the effects (E-0744 merclook.py), ours alone, into files of their own (raw/bulk/cast-seen/7630.json ..: its main would count the whole cast anew); goes on after a stop
  python3 -B after.py lines       the lines redraw.py changed, into E-0646's and E-0707's tables
  python3 -B after.py names       their sheet names, for add.sh and the others"""
import sys,os,json; c=sys.argv[1]; sys.argv=sys.argv[:1]; import sprites as S; J=S.J; X=S.X; N=[s.replace('/','--',1) for s in sorted(S.OURS) if os.path.exists(f"{S.ME}/raw/pics/sheet-{s.replace('/','~')}.png")]      # whose sheet is drawn
if c=='names': print(*N)
if c=='people':
    f=X(737)+'/raw/people.json'; L=J(f); n=len(L); A=S.art(); wait=[]
    for s in sorted(S.OURS):
        p=os.path.realpath(f"{S.ME}/raw/pics/sheet-{s.replace('/','~')}.png")
        if not os.path.exists(p): wait.append(s); continue
        r=S.T.get(s)[0]; q=A[s]; L[s]=dict(name=r['name'],kit=r['kit'],heightCm=float(r['heightCm']),art={k:q[k] for k in ('idle','sad','leisure','rest','surprised','angry','talk','celebrate','a','b','windup','attack','carry','other') if q.get(k)},sheet=p,old=False)
    json.dump(L,open(f+'.new','w')); os.replace(f+'.new',f); print(n,'->',len(L),'people; no sheet yet:',len(wait),wait[:5])
if c=='lines':     # what redraw.json changed in a line goes into the finished tables too (E-0646 mercs, E-0707 thralls)
    import glob; from broken_out import put; A=S.art(); D=J(S.ME+'/redraw.json'); k=0; B={n.replace('~','/'):{f:v for f,v in d.items() if f in S.T.F or f in('who','torn')} for n,d in D.items()}
    F=[(f,lambda y,f=f:os.path.basename(f)[:-5]+'/'+y['id'],lambda y:y['art']) for f in glob.glob(X(646)+'/table/*.json')]+[(f,lambda y:y['id'],lambda y:y) for f in (X(646)+'/art/new/E-0763.json',X(707)+'/sprites/art/E-0763.json')]
    for f,i,a in F:
        r=open(f).read(); q=json.loads(r); n=0
        for y in q:
            for x,v in B.get(i(y),{}).items():
                if a(y).get(x)!=v: assert x in a(y),(i(y),x); a(y)[x]=v; n+=1
        if n: put(f,q,r); k+=n; print(os.path.relpath(f,S.ME+'/..'),n)
    print(k,'lines changed')
if c=='seen':
    sys.path.insert(0,X(744)); sys.argv=['x']; import merclook as M, time
    for i in range(0,len(N),60):
        k=7630+i//60; L=N[i:i+60]
        if os.path.exists(f'{M.OUT}/{k}.json'): continue
        for t in range(5):
            try: print(time.strftime('%H:%M'),k,dict(M.chunk(k,L)),flush=True); break
            except Exception as e: print('AGAIN',k,repr(e)[:200],flush=True); time.sleep(60)
    print('END',flush=True)
