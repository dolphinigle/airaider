"""Slender men are bishounen: elves and humans (the designer, 2026-12-29: "slender should lean heavily towards elves and humans, not orcs or dragonkins or the furries. slender is like bishounen after all.").
  python3 -B slender_pick.py -> body/slender/<race>.json, then body/pick.json (pick-1.json = the round before)"""
import os; os.environ['ROUND']='body'
from rows import *
os.makedirs(ME+'/slender',exist_ok=True); OLD=J(ME+'/pick-1.json'); O={x['id']:x['to'] for x in OLD}; TH=lambda i:'/thrall-' in i; RC=lambda i:i.split('-man/')[0]
N={'slender':{'elf':(7,5),'easterner':(5,4),'westerner':(4,3),'southerner':(4,2),'northerner':(3,2)},'lean':{'westerner':(12,8),'northerner':(12,8),'southerner':(10,6),'easterner':(4,2),'elf':(2,2),'orc':(6,4),'dragonkin':(6,4),'wolfkin':(5,4),'catkin':(3,2)}}
assert [[sum(v[k] for v in N[b].values()) for k in(0,1)] for b in N]==[[23,16],[60,40]]   # Slender 4.8%, Beefy = Burly = Lean, Chubby 2%: 87/147/36 mercs, 62/107/26 thralls
SHOW={'musclegut':'Beefy','bear':'Burly','hunk':'Hunk'}; B=lambda i:R[KEY[i]]['body']
ln=lambda i:f"{i} | {SHOW[B(i)]} | {R[KEY[i]]['name']} | {R[KEY[i]]['archetypeFamily']} | {R[KEY[i]]['twist']} | FACE {R[KEY[i]]['face'][:230]} | {R[KEY[i]]['clothes'][:130]} | {R[KEY[i]]['kit'][:70]}"
SY='You recast the bodies of finished characters in a medieval-fantasy mercenary-company game that players collect and love. Who a person is stays: trade, fighting style, temper, clothes and gear. Only the body changes, so you find the men whom the new body suits as if they had always had it.'
LEAN='''THE BODY: LEAN. A thin, wiry grown man: narrow hips, long limbs, tight hard muscle, sinewy arms; quick, tough and attractive.'''
def one(z):
    b,r,k=z; f=f'{ME}/slender/{b}-{r}-{k}.json'
    if os.path.exists(f): return
    n=N[b][r][k]; L=[i for i in KEY if i.startswith(r+'-man/') and TH(i)==bool(k) and B(i)==('hunk' if b=='slender' else 'musclegut') and O.get(i)!='chubby']; old=[R[KEY[i]]['name'] for i in KEY if i.startswith(r+'-man/') and B(i)==b]
    TAIL='\n\nTHE MEN: id | body now | name | temper family | who he is | face | clothes | gear\n'+'\n'.join(ln(i) for i in L)+f'\n\nReply with exactly {n} JSON objects, each on ONE line: {{"id": "...", "why": "under 12 words"}}.'
    m=f'''THE BODY: SLENDER, the BISHOUNEN. A beautiful, graceful grown man: slim, long-legged, a narrow waist, smooth skin, fine features, elegant hands. The princely, dreamy, dangerous or melancholy beauty of Japanese games and anime.

Of the {len(L)} men below, choose the {n} who make the best bishounen. The face, hair, temper, clothes and trade already read as a beautiful, elegant man, and nothing else has to change: fine or youthful faces, long or lovely hair, flowing, fitted or refined clothes; swift blades, bows, magic, music, letters, healing, courts and secrets, charm, pride or sorrow. Leave the gruff, the old, the full-bearded, the homely, the clowns and the hard labourers in the bodies they have. Mix trades and tempers, and no two alike.
Bishounen of this people already there: {', '.join(old[:30]) or 'none'}.'''+TAIL if b=='slender' else LEAN+f'''\n\nOf the {len(L)} men below, choose the {n} it suits best, as if they had always been so: trades and fighting styles of speed, reach, endurance, climbing, hunting, sailing, scouting, fine or hungry work, and sharp, restless, dry or watchful tempers; faces without a double chin. Leave the man whose name, story or trade lives from his bulk, his strength or his belly. Mix trades and tempers, and no two alike.\nLean men of this people already there: {', '.join(old[:30]) or 'none'}.'''+TAIL
    def go():
        q=[json.loads(l) for l in P.ask(SY,m,effort='medium',writes=False)[0].split('\n') if l.strip().startswith('{')]; I=[x['id'] for x in q]; assert len(set(I))==len(I) and set(I)<=set(L),'ids'; assert len(I)>=n,len(I); return q[:n]
    json.dump(P.tries(go,f'{b} {r} {k}'),open(f,'w'),indent=0,ensure_ascii=False)
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one,[(b,r,k) for b in N for r in N[b] for k in(0,1)]))
S={x['id']:os.path.basename(f).split('-')[0] for f in sorted(glob.glob(ME+'/slender/*.json')) for x in J(f)}; assert len(S)==139
Z=[x for x in OLD if x['to']=='chubby']+[{'id':i,'to':b} for i,b in S.items()]; json.dump(Z,open(ME+'/pick.json','w'),indent=0,ensure_ascii=False)
print(len(Z),collections.Counter(('thrall' if TH(x['id']) else 'merc',B(x['id']),x['to']) for x in Z),'kept from before',sum(O.get(i)==b for i,b in S.items())); [print(b,i,R[KEY[i]]['name'],'|',R[KEY[i]]['twist'][:100]) for i,b in S.items() if b=='slender']
