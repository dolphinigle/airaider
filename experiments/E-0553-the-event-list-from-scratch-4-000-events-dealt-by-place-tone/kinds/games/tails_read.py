import json,os,re,subprocess,collections,sys
from concurrent.futures import ThreadPoolExecutor
L=json.load(open('list.json')); key=lambda n: re.sub('[^A-Za-z0-9]','_',n)
CAT='plain (smooth or evenly scaled, tapering, nothing on it), spikes (spikes, spines or raised plates along the top), crocodile (heavy bony ridges like a crocodile), fin (a fin along it or a fin or fan at the tip), tuft (fur, hair, feathers or a mane on it or at the tip), spade (spade, heart or arrow tip), club (heavy ball or club tip), blade (blade, horn or hook tip), element (flame, crystal, ice or glowing tip), short (short and fat), none (no tail visible)'
P='''Look at %s: a dragon character from the game %s. Look only at the tail, follow it from the hips to the tip. One JSON line, nothing else: {"tail":"the ONE word that fits its most striking feature: %s","also":"a second word from that list or empty","build":"thin, medium or thick","length":"short, medium or long","colour":"one word","scales":"scales on the skin of face, neck, chest, arms or legs, not counting tail and horns: none, few or many (or furred/scaled beast if the whole body is scaled)","say":"the tail in at most 15 words"}'''
def one(a):
    r,k=a; g,n,s,p=r; o=f'rd/{key(g)[:4]}-{key(n)}-{k}.txt'
    if not os.path.exists(o):
        q=p if k==0 else p[::-1] if k==1 else p
        t=subprocess.run(['claude','-p',P%(' and '.join(os.path.abspath(x) for x in q),g,CAT),'--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=150).stdout
        if '{' in t: open(o,'w').write(t)
    try: return json.loads(re.search(r'\{[^{}]*\}',open(o).read())[0])
    except Exception: return None
with ThreadPoolExecutor(9) as ex:
    A=list(ex.map(one,[(r,k) for r in L for k in(0,1)])); T={}
    for i,r in enumerate(L): T[i]=A[2*i:2*i+2]
    D=[i for i in T if not all(T[i]) or T[i][0]['tail']!=T[i][1]['tail']]
    for i,x in zip(D,ex.map(one,[(L[i],2) for i in D])): T[i].append(x)
R=[]
for i,r in enumerate(L):
    v=[x for x in T[i] if x]; c=collections.Counter(x['tail'].split(' ')[0] for x in v); R.append(dict(game=r[0],name=r[1],sex=r[2],votes=dict(c),tail=c.most_common(1)[0][0] if c else None,sure=bool(c) and c.most_common(1)[0][1]>1,reads=v))
json.dump(R,open('tails.json','w'),ensure_ascii=False,indent=1)
for x in R: print(x['game'][:4],x['sex'],x['name'],x['votes'],'|',' / '.join(f"{v['build']} {v['length']} {v['colour']}; {v['scales']}; {v['say']}" for v in x['reads'][:2])[:330])
