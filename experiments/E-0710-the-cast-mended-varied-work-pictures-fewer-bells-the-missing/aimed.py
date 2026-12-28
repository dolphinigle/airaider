import sys,os,json,re,collections; sys.argv=['x']
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from work_all import R,A,trade,drawn
ST=lambda i:re.sub(r'^thrall-|-\d+$','',re.sub(r'-\d+$','',i.split('/')[1]))
RANGED={'bow','crossbow','throwing','firearm','ranged-unorthodox'}
G=collections.Counter(); L=collections.defaultdict(list)
for k in A:
    i=k[1]; s=ST(i); t=trade(k); x=A[k]; ab=x['a']+' '+x['b']; G[t]+=1
    tg=re.search(r'\b(dumm(?:y|ies)|targets?|pumpkin|melon|scarecrow|bullseye|straw (?:man|men|figure|witch|wolf|bear|foe|demon|knight|raider)|stump|stake|apple|bottles?|jugs?|cans?|pots?|ball|ring|hoop|cups?)\b',ab)
    sh=re.search(r'\b(sho[ot]\w*|fires?|bolts?|arrows?|aims?|aimed|throws?|hurls?|flings?|flicks?|darts?|looses?|muzzle|trigger|sling\w*|whips?|spits?|blasts?|beam|flame\w*|fireball|lightning|spark\w*|icicle\w*|shards?)\b',ab)
    if s in RANGED: L['ranged '+t+(' target' if tg and sh else ' no target')].append(k)
    elif tg and sh and t in('mage','priest','marksman'): L['magic/other '+t+' target'].append(k)
for n,v in sorted(L.items()): print(n,len(v),'drawn',sum(drawn(k) or os.path.exists(f"{H}/raw/pics/sheet-{k[1].replace('/','~')}.png") for k in v))
json.dump({n:[k[1] for k in v] for n,v in L.items()},open(H+'/raw/aimed.json','w'))
for n in L:
    if 'magic' in n: [print('  ',k[1],A[k]['a'],'/',A[k]['b']) for k in L[n][:12]]
