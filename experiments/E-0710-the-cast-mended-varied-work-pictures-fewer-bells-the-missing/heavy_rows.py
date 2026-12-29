"""The Bear and Chubby men's rows get the final words for the belly (body-types.md, the designer, 29 December 2026): python3 -B heavy_rows.py [go]"""
import sys,json,glob,re,os,collections
GO=sys.argv[1:]==['go']; ME=os.path.dirname(os.path.abspath(__file__)); EX=os.path.dirname(ME); C=collections.Counter(); S=[]
Z=r'(?:big|huge|great|large|massive|full|heavy|thick|solid|sturdy|soft|soft-strong|soft-muscled|soft-edged|round|rounded|broad|wide|firm|strong|smooth|padded|deep|cushiony|generous|plush|plump|cosy|warm|doughy|bouncing|tender|pillowy|dumpling-round|bare)'
COL=r'(?:cream-scaled |rosy cream |rosy |cream |white |brown |olive )?'
B=re.compile(rf"(\ba )?((?:{Z},? )+)({COL})(?:belly|middle|tummy)\b(?! scales| hair)( over (?:solid|strong) muscle)?")
def bear(m): return ('a ' if m[1] else '')+'wide, firm, solid '+(m[3] or '')+'middle'
def chub(m): return ('a ' if m[1] else '')+'soft, gently rounded '+(m[3] or '')+'belly'
for f in sorted(glob.glob(f'{EX}/E-0564-*/tables/*-man/rows/*.json')+glob.glob(f'{EX}/E-0707-*/tables/*-man/rows/*.json')):
    raw=open(f).read(); q=json.loads(raw); hit=0
    for x in q:
        b=x.get('body')
        if b not in('bear','chubby'): continue
        v=x['bodyText']; C[b]+=1
        if 'gently rounded' in v or 'wide, firm, solid' in v: continue   # done before
        w=B.sub(bear if b=='bear' else chub,v)
        if b=='chubby': w=re.sub(r'(gently rounded (?:[\w -]+ )?belly) (?:that|made for|carried with|as warm as|like a? ?risen|like a rising|fed on)[^,;.]*',r'\1',w)
        if w!=v: x['bodyText']=w; hit=1; C[b+' changed']+=1; S.append((b,x['id'],w))
        if re.search(r'\b(big|huge|great|large|massive|enormous) (?:[\w-]+,? ){0,3}(belly|middle|tummy)\b',w): print('LEFT',b,x['id'],w[:200])
    if hit and GO: open(f,'w').write(json.dumps(q,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
print(dict(C),'written' if GO else 'dry')
if not GO:
    import random; random.seed(5); [print(b,i,'|',w[:230]) for b,i,w in random.sample([s for s in S if s[0]=='bear'],9)+random.sample([s for s in S if s[0]=='chubby'],16)]
