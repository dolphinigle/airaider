"""The sprite lines of the redrawn heavy men: Burly and Chubby bellies in the final words, young animals grown: ROUND=x python3 -B sprite_heavy.py [go]"""
import sys,re,json,os,contextlib,io,glob,collections
ME=os.path.dirname(os.path.abspath(__file__)); GO='go' in sys.argv; sys.argv=['x']; sys.path.insert(0,ME)
with contextlib.redirect_stdout(io.StringIO()):
    from work_all import R,A
os.chdir(ME)
Y={'southerner-man/melee-natural-or-beast-2':[(r'a sleepy buffalo calf','a sleepy small grown buffalo cow'),(r'small calf bell','small cattle bell'),(r'the buffalo calf','the small buffalo cow'),(r'his patient calf','his patient small buffalo cow'),(r'the calf','the small buffalo cow'),(r'^Calf','Small grown buffalo cow')],
'southerner-man/two-handed-heavy-2':[(r'the kid goat on his shoulder','the grown horned goat beside him')],'catkin-man/holy-4':[('small saint statue','small lion-headed statue')],'catkin-man/melee-natural-or-beast-2':[('a duckling','a small grown duck')],
'catkin-man/negotiation-2':[('a small lamb','a small grown sheep')],'catkin-man/thrall-animal-handling-1':[("a small lamb's","a small grown sheep's")],'northerner-man/draconic-4':[('the small young green dragon','the small green dragon'),('the young dragon','the small dragon')],
'northerner-man/thrall-ranged-4':[('a leaping kitten','a leaping grown cat'),('a kitten','a small grown cat'),('the kitten','the cat')],'dragonkin-man/draconic-3':[('like a kitten','like a treasure')]}
Z=r'(?:(?:big|huge|great|large|massive|heavy|enormous|vast|broad),? )'
def bel(v,b,f):
    if f=='who':
        w='a wide, firm, solid middle' if b=='bear' else 'a gently rounded belly'
        v=re.sub(rf'\ba {Z}(?:[a-z]+,? ){{0,3}}(?:belly|middle|gut)\b',w,v); v=re.sub(rf'\b{Z}(?:[a-z]+,? ){{0,3}}(?:belly|gut)\b',w,v); v=re.sub(r'\b(big|heavy|strong) and (a (?:wide|gently))',r'\1, with \2',v); v=re.sub(r'\bbig-bellied\b','burly' if b=='bear' else 'chubby',v); return v
    return re.sub(rf'\b{Z}((?:[a-z]+,? ){{0,2}}belly)\b',r'\1',v)
C=collections.defaultdict(dict)
for k in A:
    b=R[k]['body']
    if '-man/' not in k[1]: continue
    for f,v in A[k].items():
        if not isinstance(v,str): continue
        w=bel(v,b,f) if b in('bear','chubby') else v
        for a,c in Y.get(k[1],[]): w=re.sub(a,c,w)
        if w!=v: C[k[0],k[1]][f]=w
n=[(i,f,x) for (s,i),d in C.items() for f,x in d.items()]; print(len(n),'lines',len(C),'men'); import random; random.seed(4)
for i,f,x in [z for z in n if z[0] in Y][:25]+random.sample([z for z in n if z[0] not in Y],min(14,len(n))): print(i,f,'|',x[:170])
if GO:
    EX=os.path.dirname(ME); zf=glob.glob(EX+'/E-0646-*/mended.json')[0]; mf=glob.glob(EX+'/E-0707-*/sprites/mend.json')[0]; Zz=json.load(open(zf)); m=json.load(open(mf))
    for (s,i),d in C.items(): (Zz['art'] if s=='O' else m).setdefault(i,{}).update(d)
    json.dump({k:dict(sorted(v.items())) for k,v in Zz.items()},open(zf,'w'),indent=0,ensure_ascii=False); json.dump(m,open(mf,'w'),indent=1,ensure_ascii=False); print('written')
