"""Four sheets of the new bodies broke a rule (kitten, ankle bells, dried blood, badges that came out as crosses): the words changed wherever these four stand. python3 -B four_fix.py go"""
import json,glob,os,shutil,sys
GO=sys.argv[1:]==['go']; EX=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H=os.path.dirname(os.path.abspath(__file__))
R={'wolfkin-man/leadership-5':[('a kitten peeking','a big grey cat peeking')],
'westerner-man/blood-4':[('with tiny gold bells','with tiny gold beads'),('shaking the bells on his lifted ankle and listening','admiring the gold beads on his lifted ankle')],
'orc-man/thrall-survival-5':[('dried-blood-brown hide boots','dark-brown hide boots'),('dried-blood brown','dark brown'),('in a timber skinning shed hung with stretched hides','outside a timber trapper\'s shed, by neat stacks of clean pale furs'),('dark swamp-green skin, a greasy','smooth unmarked dark swamp-green skin, a greasy'),('a heavy iron snare trap with toothed jaws','a clean grey iron snare trap with toothed jaws')],
'northerner-man/lore-1':[('lion, tower and sword badges','lion and tower badges'),('lions, towers and swords','lions and towers')]}
def sub(o,L,c):
    if isinstance(o,dict): return {k:sub(v,L,c) for k,v in o.items()}
    if isinstance(o,list): return [sub(v,L,c) for v in o]
    if isinstance(o,str):
        for a,b in L:
            if a in o: o=o.replace(a,b); c.append(a)
    return o
def dump(o,f,raw): GO and open(f,'w').write(json.dumps(o,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
for i,L in R.items():
    t,r=i.split('/'); fs=[f for p in(f'E-0564-*/tables/{t}/rows/*.json',f'E-0707-*/tables/{t}/rows/*.json',f'E-0620-*/{t}-*/batches/*.json',f'E-0707-*/splash/tables/{t}.json',f'E-0646-*/table/{t}.json') for f in glob.glob(f'{EX}/{p}')]
    for f in fs:
        raw=open(f).read(); q=json.loads(raw); c=[]; q=[sub(x,L,c) if x.get('id')==r else x for x in q]
        if c: dump(q,f,raw); print(i,f[len(EX)+1:][:7],os.path.basename(f),c)
    for f in glob.glob(f'{EX}/E-0646-*/mended.json')+glob.glob(H+'/body/change/*.json')+[H+'/art-concepts.json']:
        raw=open(f).read(); q=json.loads(raw); c=[]
        if isinstance(q,list):
            q=[sub(x,L,c) if x['id']==i.replace('/','~') else x for x in q]
            if c: dump(q,f,raw); print(i,'art-concepts',c)
            continue
        for d in ([q['art'],q['concept']] if 'art' in q else [q]):
            if i in d: d[i]=sub(d[i],L,c)
        if c: dump(q,f,raw); print(i,os.path.basename(f),c)
