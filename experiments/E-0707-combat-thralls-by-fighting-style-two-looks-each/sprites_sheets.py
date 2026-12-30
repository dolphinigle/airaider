"""After sprites.sh: python3 -B sprites_sheets.py final            rules by code over all lines, the finished prompts built
                      python3 -B sprites_sheets.py ready [ID..]   prompts/sheet-TABLE~ID.txt and raw/in/TABLE~ID.png (the splash's painted panel) for everybody whose splash is drawn and whose sheet is not -> raw/sp/todo.txt
Corrections by hand: sprites/mend.json {"TABLE/ID": {"field": "new"}}"""
import sys; A=sys.argv; sys.argv=A[:1]
import collections,glob,json,os,re,shutil
import sprites as S; T=S.T; H=S.H; O=S.O; F=S.byfile('final')
def art():
    X={x['id']:x for f in sorted(glob.glob(O+'/art/*.json')) for x in S.J(f)}; m=O+'/mend.json'
    if os.path.exists(m): [X[i].update(d) for i,d in S.J(m).items()]
    return X
BARE=('unarmed','natural-weapons')
def text(x):
    s=x['id']; x={**x,'who':re.sub(r'^(?:an?|the) ','',x['who'].strip(),flags=re.I)}; t=T.text(x); g=T.get(s)[0]['group'].replace('thrall-','')
    if g in BARE: t,n=re.subn(r' In the wind-up and in the attack alike: [^\n]*','',t); assert n==1,s   # nothing in the hands
    if re.search(r'(?i)\bfair(?:y|ies)\b(?! light)',' '.join(str(x[f]) for f in T.F)): k='In every picture the face, the size'; assert t.count(k)==1,s; t=t.replace(k,'Every fairy is a tiny grown adult with a mature face. '+k)
    return t
def final():
    X=art(); ids={f'{t}/{i}' for t in T.TABLES for i in S.new(t)[0]}; print(len(X),'of',len(ids),'missing',sorted(ids-set(X))[:5]); B=collections.defaultdict(list); W=[]
    for s,x in X.items():
        w='-woman/' in s; o=x['other']; lines=' '.join(str(x[f]) for f in T.F)
        if o and (F.M if w else F.W).search(o): B['gender'].append((s,o))
        if o and not F.both(x): B['other not in both'].append((s,o,x['a'],x['b']))
        if not o and F.SOMEONE.search(x['a']+' '+x['b']): B['other empty'].append((s,x['a'],x['b']))
        for f in T.F:
            if F.SIM.search(str(x[f])) or T.YOUNG.search(str(x[f])): B['young'].append((s,f,x[f]))
        for m in re.findall(r'(?i)\b(blood|bleed\w*|naked|nude|cross|prayer|pray\w*|altar|letter|writes?|reads? a|cub|kitten|pup\w*|slave|leather|chapel|temple|shrine|holy|fair(?:y|ies)|nipple|breast|cleavage)\b',lines): B['word '+m.lower()].append(s)
        b=T.check(x,T.F); 
        if b: B['form'].append((s,b))
        try: W.append((len(text(x).split()),s))
        except Exception as e: B['prompt'].append((s,repr(e)))
    W.sort(); print('prompt words',W[0],W[len(W)//2],W[-1]); [print('##',k,len(v),*v[:14],sep='\n   ') for k,v in B.items()]
def ready(only):
    X=art(); os.makedirs(H+'/raw/in',exist_ok=True); shutil.copy('/mnt/work/airaider-splash/pages/pose10/in/template.png',H+'/raw/in/template.png'); L=[]
    T.S.PICS=[H+'/raw/in/src']; T.S.HERE=H+'/raw/sp'
    for s,x in X.items():
        n=s.replace('/','~'); f=next((p for p in(f'/mnt/work/airaider/airaider-splash-v6/pics/{s}.webp',f'{H}/raw/pics/{n}.png') if os.path.exists(p)),'')   # the final set is WebP since 31 December 2026
        if only and s not in only and n not in only or not os.path.exists(f) or os.path.exists(f'{H}/raw/pics/sheet-{n}.png'): continue
        d=f'{H}/raw/in/src/{s}.png'; os.makedirs(os.path.dirname(d),exist_ok=True); shutil.copy(f,d); T.S.cut(s); os.replace(f"{H}/raw/sp/raw/inputs/{s.replace('/','--')}.png",f'{H}/raw/in/{n}.png'); open(f'{H}/prompts/sheet-{n}.txt','w').write(text(x)); L.append(n)
    open(H+'/raw/sp/todo.txt','w').write('\n'.join(L)+'\n'); print(len(L),'sheets ready')
if __name__=='__main__': final() if A[1]=='final' else ready(A[2:])
