"""Several tries at once for who keeps coming out too young: python3 -B cands.py prompts | take ID cN
prompts: for each in cands.json {ID: {"who": .., cN: {"heads": .., "face": .., "end": ..}}} writes prompts/sheet-ID@cN.txt -> raw/cands.txt (ids), to draw with draw.sh; ages.py and panel.py take ID@cN; take: that try becomes the sheet, the old one goes to raw/pics/out"""
import json,os,sys; A=sys.argv[1:]; sys.argv=sys.argv[:1]; import sprites as S; H=S.ME; D=json.load(open(H+'/cands.json')); X=S.art()
if A[0]=='prompts':
    L=[]
    for n,d in D.items():
        i=n.replace('~','/')
        for c,v in d.items():
            if c[0]!='c' or not c[1:].isdigit(): continue
            x={**X[i],**{k:w for k,w in {**d,**v}.items() if k in S.T.F or k in('who','torn')}}; t=S.text(x); a='2.5 heads tall, expressive mature faces, broad compact torsos'; assert t.count(a)==1; t=t.replace(a,f"{v['heads']} heads tall, {v['face']}, long legs"); k='In every picture the face, the size'; assert t.count(k)==1; t=t.replace(k,v['end']+' '+k)
            open(f'{H}/prompts/sheet-{n}@{c}.txt','w').write(t); L.append(f'{n}@{c}')
    open(H+'/raw/cands.txt','w').write('\n'.join(L)+'\n'); print(*L)
if A[0]=='take':
    n,c=A[1:]; p=f'{H}/raw/pics/sheet-{n}.png'; k=1
    while os.path.exists(f'{H}/raw/pics/out/sheet-{n}-try{k}.png'): k+=1
    if os.path.exists(p): os.replace(p,f'{H}/raw/pics/out/sheet-{n}-try{k}.png')
    os.replace(f'{H}/raw/pics/sheet-{n}@{c}.png',p); os.utime(p); os.replace(f'{H}/prompts/sheet-{n}@{c}.txt',f'{H}/prompts/sheet-{n}.txt'); d=D[n]; m=json.load(open(H+'/sprites/mend.json')); m.setdefault(n.replace('~','/'),{}).update({k:w for k,w in {**d,**d[c]}.items() if k in S.T.F or k in('who','torn')}); json.dump(m,open(H+'/sprites/mend.json','w'),indent=1,ensure_ascii=False); print('taken',n,c)
