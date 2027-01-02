"""achievement_row.py: the achievement's toast (D-1103 points 4630, 4631) as a row of titles.json and plates.json, from the accepted page's numbers (achievement.html), with its pictures and sounds -> assets v6/quest-ui. Stage 1600 wide, the plate's middle at 800, 285 as the quests'; the toast is the whole of it at .74, its middle put at y 256.  python3 achievement_row.py"""
import json, shutil, re
from PIL import Image
A='/mnt/work/airaider/assets/v6/quest-ui/'; D='/mnt/work/airaider/airaider-data/toast-page/'; X,Y=800,285
def person(n,x,at,ph): return {'picture':f'party:{n}','x':X+x,'y':Y+12,'most':[9999,190],'scale':.38,'isOnFoot':True,'pivot':[.5,1],'from':at,'starts':{'y':200},'moves':[{'what':'y','by':-200,'at':at,'lasts':.3,'how':'back'}],'waves':[{'what':'y','by':12,'speed':5.4,'phase':ph,'beat':'hops','from':round(at+.3,2)},{'what':'turn','by':.05,'speed':2.7,'phase':ph}]}
def burst(n,x,y,w,at): return {'picture':n,'x':X+x,'y':Y+y,'wide':w,'from':at,'until':round(at+1.25,2),'starts':{'size':.05},'moves':[{'what':'size','by':.95,'at':at,'lasts':.3,'how':'back'},{'what':'size','by':.16,'at':round(at+.3,2),'lasts':.95},{'what':'turn','by':.2,'at':at,'lasts':1.2,'how':'even'},{'what':'clear','by':-1,'at':round(at+.85,2),'lasts':.4,'how':'even'}]}
T=json.load(open(A+'titles.json')); P=json.load(open(A+'plates.json'))
row={'lasts':5.6,'fades':5.05,'strip':{'y':Y,'wide':823},
 'sounds':[{'sound':'achievement-bell','at':.05,'loud':.9},{'sound':'achievement-horn','at':.3,'loud':.8},{'sound':'s-cheer','at':.45}]+[{'sound':'achievement-firework','at':a,'loud':l} for a,l in ((.52,.8),(.87,.6),(1.47,.5),(2.72,.7),(3.07,.5),(3.72,.4))],
 'deals':{'party':{'take':4,'of':T['quest-complete']['deals']['party']['of']}},
 'pieces':[burst('achievement-2',-400,-120,215,.5),burst('achievement-3',405,-125,215,.85),burst('achievement-3',-215,-195,150,1.45),burst('achievement-2',210,-190,160,1.75),burst('achievement-2',-400,-120,215,2.7),burst('achievement-3',405,-125,215,3.05),burst('achievement-2',-215,-195,150,3.7),burst('achievement-3',210,-190,160,3.95),
  person(2,-305,.24,2.6),person(3,305,.3,3.9),person(0,-186,.14,0),person(1,186,.2,1.3),
  {'picture':'achievement-1','x':X,'y':Y-16,'wide':None,'isOnFoot':True,'pivot':[.5,1],'from':.36,'starts':{'y':270},'moves':[{'what':'y','by':-270,'at':.36,'lasts':.38,'how':'back'}],'waves':[{'what':'y','by':13,'speed':5.4,'phase':.6,'beat':'hops','from':.8},{'what':'turn','by':.045,'speed':5.4,'phase':.6,'from':.8}]}],
 'throws':[{'pictures':['achievement-5'],'x':X,'y':Y-210,'first':.8,'each':.13,'many':27,'lasts':1.1,'wide':38,'out':34,'more':22,'up':120,'falls':330,'turns':4}]}
cup=Image.open(D+'a-1.webp'); row['pieces'][-1]['wide']=round(232*cup.width/cup.height)
for n in (1,2,3,5): shutil.copy(f'{D}a-{n}.webp',f'{A}titles/achievement-{n}.webp')
shutil.copy(D+'plate-achievement.webp',A+'titles/plate-achievement.webp')
for a,b in (('open-bell','bell'),('horn','horn'),('fire','firework')): shutil.copy(f'{D}{a}.ogg',f'{A}titles/sound/achievement-{b}.ogg')
def add(f,key,text):   # as one more row at the end, nothing else in the file is touched
    s=open(f).read().rstrip(); assert f'"{key}"' not in s and s.endswith('}'); s=s[:-1].rstrip()+',\n  '+json.dumps(key)+': '+text+'\n}\n'; json.loads(s); open(f,'w').write(s)
j=lambda v:json.dumps(v,ensure_ascii=False)
def pretty(r):
    L=[]
    for k,v in r.items():
        if k in('sounds','pieces','throws'): L.append(f'    "{k}": [\n'+',\n'.join('      '+j(x) for x in v)+'\n    ]')
        else: L.append(f'    "{k}": {j(v)}')
    return '{\n'+',\n'.join(L)+'\n  }'
add(A+'titles.json','achievement',pretty(row)); add(A+'plates.json','achievement',j({'picture':'plate-achievement','wide':823,'ink':'#fff0d2','calm':{'wide':.62,'top':.219,'low':.798}}))
print('ok',len(json.load(open(A+'titles.json'))),len(json.load(open(A+'plates.json'))))
