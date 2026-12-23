import glob,json,sys,collections,os
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import llm
from concurrent.futures import ThreadPoolExecutor
S=os.path.dirname(os.path.abspath(__file__)); T=glob.glob(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/E-0564*/tables')[0]
K={'catkin-man':'orange tiger; white tiger; other tiger; lion; black panther; snow leopard; leopard or jaguar; lynx; puma or cheetah; house cat (then its colour in "colour"); plain cat (no kind told)','wolfkin-man':'wolf; dog breed; fox; other','catkin-woman':'tiger-patterned; leopard-patterned; lion; black; white; ginger; brown; grey; calico or patched; tabby; other','wolfkin-woman':'grey or silver; white; black; brown; red or russet; sand or gold; other'}
def job(a):
    g,i,R=a
    S1='You sort the character looks of a fantasy game by animal and fur colour.'
    U=f'For each look one JSON line and nothing else: {{"id":"...","kind":"...","colour":"..."}}. "kind" is one of: {K[g]}'+('' if g[0]=='d' else '; for a woman it is the colour or pattern of her EARS and tail' if 'woman' in g else '')+'. "colour" is the main '+('scale colour' if g=='dragonkin-man' else 'colour of her horns and tail' if g=='dragonkin-woman' else 'fur colour')+(' of the ears' if 'woman' in g and g[0]!='d' else '')+', one of: '+('black, grey or silver, white, red, orange or copper, gold or bronze, brown, green, blue, teal, purple, pink. Nothing else.\\n\\n' if g[0]=='d' else '')+('' if g[0]=='d' else 'black, dark grey, grey, silver, white, brown, red or russet, orange or ginger, gold or sand, cream, blue-grey, patched, striped, spotted, unusual (purple, green, pink).\n\n')+'\n'.join(f"{r['kind'][0]}-{r['id']} | {r['name']} | {r['face']} | {r['bodyText']}" for r in R)
    t,_=llm.ask(S1,U,effort='low',writes=False); return g,llm.lines(t)
K['dragonkin-man']='western dragon; eastern dragon; crocodile-like; lizard-like; T-rex; other'
K['dragonkin-woman']='any'
if len(sys.argv)>1: K={g:K[g] for g in sys.argv[1:]}
J=[]
for g in K:
    R=[r for f in sorted(glob.glob(f'{T}/{g}/rows/*.json')) for r in json.load(open(f))]; print(g,len(R),collections.Counter(r['kind'] for r in R)); J+=[(g,i,R[i:i+80]) for i in range(0,len(R),80)]
O=collections.defaultdict(list)
with ThreadPoolExecutor(6) as ex:
    for g,L in ex.map(job,J): O[g]+=L
A=json.load(open(S+'/now.json')) if os.path.exists(S+'/now.json') else {}; A.update(O); json.dump(A,open(S+'/now.json','w'))
for g in K: print(g,len(O[g]),'\n  kinds',collections.Counter(x['kind'].split(' (')[0] for x in O[g]).most_common(),'\n  colours',collections.Counter(x['colour'] for x in O[g]).most_common())
