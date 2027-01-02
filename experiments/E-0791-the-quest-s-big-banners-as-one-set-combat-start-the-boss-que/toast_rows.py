"""E-0791 toast_rows.py <kinds.json>: the recruit's and the captive's toast (D-1103 point 4638) from the accepted page's own numbers (small-banners.html, window.__K) as rows of titles.json and plates.json,
with pictures and sounds -> assets v6/quest-ui. Stage 1600 wide, the plate's middle at 800, 285; shown whole at .74 with its middle at y 256, as the achievement. party:0 of the recruit is the recruit; captive:0 is the captive's own people and gender."""
import json, shutil, sys
from PIL import Image
A='/mnt/work/airaider/assets/v6/quest-ui/'; D='/mnt/work/airaider/airaider-data/toast-page/'; X,Y=800,285; K=json.load(open(sys.argv[1]))
T=json.load(open(A+'titles.json')); j=lambda v:json.dumps(v,ensure_ascii=False)
GROUPS='orc-man elf-woman westerner-man catkin-woman wolfkin-man southerner-woman orc-woman elf-man westerner-woman catkin-man wolfkin-woman southerner-man dragonkin-man dragonkin-woman northerner-man northerner-woman easterner-man easterner-woman'.split()
NAME={'r-mugs':'recruit-1','r-burst':'recruit-2','r-contract':'recruit-3','r-pennant':'recruit-4','r-leaf':'recruit-5','c-cage':'captive-1','c-keys':'captive-2','c-shackles':'captive-3','c-burst':'captive-4','c-link':'captive-5','q1':'party:0','q2':'party:1','q3':'party:2','who':'captive:0'}
LOUD={'r-merry':'recruit-tune','r-stamp':'recruit-stamp','r-clink':'recruit-mugs','c-thump':'captive-thump','c-slam':'captive-slam','c-chain':'captive-chain','c-keys':'captive-keys','c-lock':'captive-lock','cheer':'s-cheer'}
def piece(p):
    w,h=Image.open(D+('k1' if p['pic']=='who' else p['pic'])+'.webp').size; n=NAME[p['pic']]; q={'picture':n}; px,py=p.get('pivot',[.5,.5]); tall=p.get('tall') or p['wide']*h/w; wide=p.get('wide') or p['tall']*w/h; foot=bool(p.get('foot')) or py==1; turned=p.get('isTurnedRound')
    q['x']=round(X+p['x']+(.5-px)*wide*(-1 if turned else 1),1); q['y']=round(Y+p['y']+(0 if foot else (.5-py)*tall),1)
    if ':' in n: q.update(most=[9999,tall],scale=9 if n=='captive:0' else .46 if tall>200 else .38)
    else: q['wide']=round(wide,1)
    if foot: q['isOnFoot']=True
    if 'pivot' in p: q['pivot']=p['pivot']
    if turned: q['isTurnedRound']=True
    q['from']=p['from']
    for k in ('until','starts','moves','waves'):
        if p.get(k) is not None: q[k]=json.loads(json.dumps(p[k]),parse_float=lambda f:round(float(f),3))
    return q
def put(f,key,text):   # its own row at the end, nothing else in the file is touched
    s=open(f).read().rstrip(); assert f'"{key}"' not in s and s.endswith('}'),key; s=s[:-1].rstrip()+',\n  '+j(key)+': '+text+'\n}\n'; json.loads(s); open(f,'w').write(s)
for key,title,ink in (('recruit','new-recruit','#fff0d2'),('captive','new-captive','#fff0d2')):
    v=K[key]; row={'lasts':v['lasts'],'fades':v['fades'],'strip':{'y':Y,'wide':823},'sounds':[{'sound':LOUD[n],'at':a,'loud':l} for n,a,l in v['sounds']],
     'deals':{'party':{'take':3,'of':T['quest-complete']['deals']['party']['of']}} if key=='recruit' else {'captive':{'take':1,'of':[{'picture':f'captives-{i}','group':g} for i,g in enumerate(GROUPS,1)]}},
     'pieces':[piece(p) for p in v['pieces']],'throws':[{**{k:x for k,x in t.items() if k not in('pic','x','y')},'pictures':[NAME[t['pic']]],'x':X+t['x'],'y':Y+t['y']} for t in v['throws']]}
    put(A+'titles.json',title,'{\n'+',\n'.join(f'    "{k}": [\n'+',\n'.join('      '+j(x) for x in r)+'\n    ]' if k in('sounds','pieces','throws') else f'    "{k}": {j(r)}' for k,r in row.items())+'\n  }')
    put(A+'plates.json',title,j({'picture':'plate-'+title,'wide':823,'ink':ink,'calm':{'wide':.62,'top':.219,'low':.798}})); shutil.copy(f'{D}plate-{key}.webp',f'{A}titles/plate-{title}.webp')
for a,b in NAME.items():
    if ':' not in b: shutil.copy(f'{D}{a}.webp',f'{A}titles/{b}.webp')
for i in range(1,19):
    im=Image.open(f'cut/captives-{i}.webp').convert('RGBA'); im.save(f'{A}titles/captives-{i}.webp',quality=92)
for a,b in LOUD.items():
    if a!='cheer': shutil.copy(f'{D}{a}.ogg',f'{A}titles/sound/{b}.ogg')
T=json.load(open(A+'titles.json')); print([ (k,len(T[k]['pieces'])) for k in('new-recruit','new-captive')]); [print(j(p)) for p in T['new-recruit']['pieces'][:2]+T['new-captive']['pieces'][1:5]]
