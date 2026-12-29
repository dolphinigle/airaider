"""The designer, 29 December 2026: 'remvoe the "big round belly" and just change to "round belly"': every Beefy man's body words in the tables. python3 -B round_belly.py [go]"""
import sys,json,glob,re,os
GO=sys.argv[1:]==['go']; ME=os.path.dirname(os.path.abspath(__file__)); EX=os.path.dirname(ME); n=0; left=[]; seen=0; ex={}
PAT=re.compile(r'\b(?:big|huge|great|large|heavy|massive),? (?:(hard|firm),? )?round(?:ed)?,? (?:(hard|firm|red-orange|white|bare|olive|cream),? )?belly\b')
for f in sorted(glob.glob(f'{EX}/E-0564-*/tables/*-man/rows/*.json')+glob.glob(f'{EX}/E-0707-*/tables/*-man/rows/*.json')):
    raw=open(f).read(); q=json.loads(raw); hit=0
    for x in q:
        if x.get('body')!='musclegut': continue
        seen+=1; v=x['bodyText']; w=PAT.sub(lambda m:' '.join(z for z in(m[1] or (m[2] if m[2] in('hard','firm') else ''),'round',(m[2] if m[2] not in(None,'hard','firm') else ''),'belly') if z),v); w=re.sub(r'\ban? round belly',r'a round belly',w)
        if w!=v: x['bodyText']=w; hit=1; n+=1; ex.setdefault(PAT.search(v)[0],w[:110])
        if re.search(r'\b(big|huge|great|large|massive|enormous|vast) (?:\w+ ){0,2}(belly|gut|paunch)\b',w): left.append(x['id']+' | '+w[:170])
    if hit and GO: open(f,'w').write(json.dumps(q,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
print('Beefy',seen,'changed',n,'written' if GO else 'dry'); [print(a,'=>',b) for a,b in ex.items()]; print('still a big belly',len(left)); print(*left,sep='\n')
