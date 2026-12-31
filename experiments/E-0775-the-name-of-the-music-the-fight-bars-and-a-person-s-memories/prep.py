"""Pictures for the page: the accepted screens and small crops of them (no new art). Run in the experiment's folder."""
from PIL import Image
import shutil
S='../../docs/img/concept-art/'; O='raw/page/i/'
for a,b in [('screens/fort-7-goods-bar','fort'),('screens/fort-8-goods-bar-late','fort-late'),('screens/midquest-1-fight','fight'),('character-guide/01-story','silvan')]:
    shutil.copy(S+a+'.jpg',O+b+'.jpg')
f=Image.open(S+'screens/fort-7-goods-bar.jpg'); q=Image.open(S+'screens/quest-1-selection.jpg'); s=Image.open(S+'character-guide/01-story.jpg')
C={'rusk':(f,(241,822,331,896)),'nia':(f,(352,822,436,896)),'hesk':(f,(456,822,540,896)),'mira':(f,(784,822,868,896)),'vosk':(f,(241,968,331,1026)),
 'crypt':(q,(462,203,716,352)),'snow':(q,(852,203,1138,352)),'cloak':(q,(1112,518,1194,592)),'me':(s,(360,0,620,170))}
for n,(im,box) in C.items(): im.crop(box).save(O+n+'.webp',quality=92)
p=s.crop((900,720,1160,840)).resize((1,1)); print('paper',p.getpixel((0,0)), s.getpixel((1700,600)), s.getpixel((1000,730)))
s=Image.open('../../docs/img/concept-art/character-guide/02-voice.jpg').crop((886,21,921,58)).save(O+'ic-story.webp',quality=95)
# icons of the set E-0670, one a kind of memory
import json
from pathlib import Path
K=Path(__import__('glob').glob('../E-0670-*')[0]); W=json.load(open(K/'where.json'))
I={'tab':'Menus and layers / Memories','join':'Paper and events / Someone joins','won':'Map / Place won','lost':'Quest and route / Fails the quest','raid':'Paper and events / Fort attacked','hurt':'What a unit is or does / Hurt','healed':'What a unit is or does / Healed','friends':'Bonds / Friends','rivals':'Bonds / Rivals','love':'Bonds / Lovers','wedding':'Paper and events / Wedding','learn':'What a unit is or does / Studying','star':'Prizes and items / Raise a star','award':'Paper and events / Milestone','epithet':'Menus and layers / Goals','good':'Paper and events / Goods arrive','relic':'Menus and layers / Items','story':'Paper and events / Story','loan':'What a unit is or does / On loan','capture':'Company numbers / Captives held','leave':'Paper and events / Someone leaves','quests':'Menus and layers / Quests','all':'Menus and layers / Chronicle'}
for n,k in I.items():
    im=Image.open(K/'raw/cut'/(W[k]+'.webp')).convert('RGBA'); im.thumbnail((112,112)); im.save(O+'k-'+n+'.webp',quality=90)
Image.open(S+'quest/crypt/crypt-8-boss.jpg').resize((480,270)).save(O+'crypt-big.webp',quality=88)
# the third try: real event pictures and their stories, real quest places, the season strips of the year's page
import glob,re
EV='/mnt/work/airaider/airaider-events/pics/'; T=glob.glob('../E-0553-*')[0]+'/table/final/four.jsonl'
WANT={'Steps to the Bathtub','Duel at the Pass','Grandmother Is Worried','The Old Gang Came Over','He Did Not See the Steps','Half of the Curse','His Old Horse Is Back','The Old Man in Chains','The Sheriff Knew Him','Pilgrims in the Rain'}
RAID={'e0053','e1052','e1318','e2003','e5359','e3822'}; st={}
def pic(src,dst,w=720): im=Image.open(src).convert('RGB'); im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(O+dst+'.webp',quality=84)
ep=0
for l in open(T):
    r=json.loads(l)
    for c in r['cards']:
        p=EV+f"{r['id']}-{c['v']}.webp"
        if not Path(p).exists(): continue
        if c['title'] in WANT or (r['id'] in RAID and c['v']==1):
            pic(p,'ev-'+r['id']); st[r['id']]=dict(t=c['title'],s=r['star'],x=re.sub(r'\{(.*?)\}',lambda m:'Silvan' if m[1]=='A' else m[1],c['text']))
        if r['cat']=='Epithets' and c['who'].startswith('{A} a man') and ep<8: ep+=1; print('EPITHET',r['id'],c['v'],r.get('thing'),r['general'][:80],'|',c['title'])
json.dump(st,open('raw/page/i/stories.json','w'),ensure_ascii=False)
Q={'q057-r2':'tribute','q257-r1':'gambling','q325-r1':'treasure','q282-r1':'valley','q299-r1':'doctor','q191-r1':'grove'}; R=glob.glob('../E-0676-*')[0]+'/raw/pics/'
for a,b in Q.items(): pic(R+a+'.webp','pl-'+b)
pic(S+'quest/crypt/crypt-8-boss.jpg','pl-crypt'); pic(S+'quest/snow-wastes/snow-wastes-6-fight-melee.jpg','pl-snow'); pic(S+'quest/robbers-woods/robbers-woods-4-fight-melee.jpg','pl-woods')
Y=glob.glob('../E-0722-*')[0]+'/raw/year/i/'
for n in range(4):
    for c in 'lr': shutil.copy(Y+f'b-{n}{c}.webp',O+f'b-{n}{c}.webp')
for n,k in {'arm':'Injuries / Arm','leg':'Injuries / Leg','chest':'Injuries / Chest','roguery':'Skills and attributes / Roguery','ranged':'Skills and attributes / Ranged','lore':'Skills and attributes / Lore','lace':'Goods / Lace','velvet':'Goods / Velvet','opium':'Goods / Opium','wine':'Goods / Wine'}.items():
    if k not in W: print('no icon',k); continue
    im=Image.open(K/'raw/cut'/(W[k]+'.webp')).convert('RGBA'); im.thumbnail((190,190)); im.save(O+'k-'+n+'.webp',quality=90)
pic(EV+'e5482-1.webp','ev-hair'); pic(EV+'e5480-1.webp','ev-army')
# sharp faces from the finished unit art, whole, on a 3:2 ground
U={'liswen':'elf-woman/bow-1','hesk':'orc-man/two-handed-heavy-1','rusk':'northerner-man/survival-1','maren':'easterner-woman/holy-1','odo':'westerner-man/leadership-1','me':'wolfkin-man/roguery-4'}
for n,u in U.items():
    im=Image.open('/mnt/work/airaider/airaider-splash-v6/keyed/'+u+'.webp').convert('RGBA'); f=im.crop((953,6,1246,306)); f=f.crop(f.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
    g=Image.new('RGBA',(480,320),(214,190,146,255)); r=min(312/f.height,470/f.width); f=f.resize((round(f.width*r),round(f.height*r)),Image.LANCZOS); g.alpha_composite(f,((480-f.width)//2,320-f.height)); g.convert('RGB').save(O+n+'.webp',quality=90); print(n,im.size,f.size)
# faces with a clear ground, so the card's wash shows; the older wedding event stands in for the new ones
for n,u in U.items():
    im=Image.open('/mnt/work/airaider/airaider-splash-v6/keyed/'+u+'.webp').convert('RGBA'); f=im.crop((953,6,1246,306)); f=f.crop(f.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()); f.save(O+'f-'+n+'.webp',quality=92)
for v in (3,4):
    if Path(EV+f'n0134-{v}.webp').exists(): pic(EV+f'n0134-{v}.webp',f'ev-n0134-{v}')
