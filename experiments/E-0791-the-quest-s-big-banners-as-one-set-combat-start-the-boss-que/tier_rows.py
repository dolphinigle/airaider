"""E-0791 tier_rows.py <calm.json>: the banner for a new Prestige tier (D-1103 points 4641, 4644) as one row "new-tier" of titles.json and a plate for each tier, "new-tier/<tier>", in plates.json,
from the accepted page's numbers (tier-banner.html). Time 0 is when the cloth begins to fall (the page's .5 s). The words' calm place is measured on each plate. -> assets v6/quest-ui"""
import json, shutil, sys
from PIL import Image
A='/mnt/work/airaider/assets/v6/quest-ui/'; D='/mnt/work/airaider/airaider-data/tier-page/'; X,Y,WIDE=800,364,740; C=json.load(open(sys.argv[1])); j=lambda v:json.dumps(v,ensure_ascii=False)
def put(f,key,text):
    s=open(f).read().rstrip(); assert f'"{key}"' not in s and s.endswith('}'),key; s=s[:-1].rstrip()+',\n  '+j(key)+': '+text+'\n}\n'; json.loads(s); open(f,'w').write(s)
OPENS=.92; HORNS=[1.22,1.62]
def burst(x,at):
    return {'picture':'tier-burst','x':x,'y':Y-84,'wide':260,'from':at,'until':round(at+1.3,2),'starts':{'size':.05},'moves':[{'what':'size','by':.95,'at':at,'lasts':.32,'how':'back'},{'what':'size','by':.14,'at':round(at+.32,2),'lasts':.98},{'what':'turn','by':.25,'at':at,'lasts':1.3,'how':'even'},{'what':'clear','by':-1,'at':round(at+.87,2),'lasts':.43,'how':'even'}]}
def herald(n,x,px,side,at):
    w=Image.open(D+f'h{n}.webp').width*.33
    return {'picture':f'herald-{n}','x':round(x+(.5-px)*w,1),'y':Y+22,'wide':round(w,1),'isOnFoot':True,'pivot':[px,1],'from':at,'starts':{'y':200,'clear':0},
     'moves':[{'what':'y','by':-200,'at':at,'lasts':.32,'how':'back'},{'what':'clear','by':1,'at':at,'lasts':.32,'how':'even'}]+[m for h in HORNS for m in ({'what':'turn','by':.07*side,'at':h,'lasts':.34,'how':'pulse'},{'what':'size','by':.05,'at':h,'lasts':.34,'how':'pulse'})],
     'waves':[{'what':'turn','by':.018,'speed':2.4,'phase':side},{'what':'y','by':HOP,'speed':2.6,'phase':side,'beat':'hops','from':round(at+.32,2)}]}
HOP=json.load(open(A+'titles.json')); HOP=next((-5 if w['by']<0 else 5) for r in HOP.values() for p in r['pieces'] for w in p.get('waves') or [] if w.get('beat')=='hops')
row={'strip':{'y':Y,'wide':WIDE,'at':OPENS},'sounds':[{'sound':'f-horn','at':HORNS[0],'loud':1},{'sound':'f-horn-2','at':HORNS[1],'loud':1},{'sound':'s-cheer','at':1.5,'loud':.9}],
 'pieces':[burst(455,1.1),burst(1145,1.22),burst(455,2.6),burst(1145,2.8),herald(1,X-308,.68,-1,1.06),herald(2,X+308,.32,1,1.14)]}
put(A+'titles.json','new-tier','{\n'+',\n'.join(f'    "{k}": [\n'+',\n'.join('      '+j(x) for x in r)+'\n    ]' if k in('sounds','pieces') else f'    "{k}": {j(r)}' for k,r in row.items())+'\n  }')
for k,c in C.items():
    im=Image.open(f'cut/plate-tier-{k}-1.webp').convert('RGBA'); im.thumbnail((1400,1400),Image.LANCZOS); im.save(f'{A}titles/plate-tier-{k}.webp',quality=92)
    put(A+'plates.json','new-tier/'+k,j({'picture':'plate-tier-'+k,'wide':WIDE,'ink':'#2a1710' if c['light']>110 else '#fff0d2','calm':{'wide':min(.62,c['wide']),'top':c['top'],'low':c['low']}}))
for a,b in (('h1','herald-1'),('h2','herald-2'),('burst','tier-burst')): shutil.copy(f'{D}{a}.webp',f'{A}titles/{b}.webp')
print(j(row['pieces'][4]))
