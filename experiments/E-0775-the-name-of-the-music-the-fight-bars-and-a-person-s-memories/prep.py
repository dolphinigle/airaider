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
