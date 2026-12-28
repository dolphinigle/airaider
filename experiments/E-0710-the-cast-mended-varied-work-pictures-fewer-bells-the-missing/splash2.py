"""Second look at the doubted combat thrall splashes, one question each -> raw/splash2.json"""
import sys,os,glob,json; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4')
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
W7=glob.glob('../E-0707-*')[0]
B='Is there real blood in this painting: wet blood, blood stains, blood on a blade, a pool? Thin dry scratches, dirt, red cloth, red magic light and make-up are not blood.'
N='Is a woman\'s nipple or a whole bare breast visible anywhere? Cleavage and a low neckline are fine.'
L='Count the arms and hands of the main figure, following each from the shoulder. Is any extra, missing, or joined wrongly?'
C='Is any person in the picture clearly a child (small body, child\'s face), or are they all grown people, near or far away?'
K='Is there a bell in this painting?'
Q={**{i:B for i in 'catkin-man~thrall-two-handed-heavy-2 catkin-woman~thrall-natural-weapons-1 dragonkin-woman~thrall-lightning-1 dragonkin-woman~thrall-lightning-2 dragonkin-woman~thrall-two-handed-graceful-1 easterner-man~thrall-blood-1 easterner-man~thrall-lightning-1 elf-man~thrall-polearm-2 elf-woman~thrall-lightning-1 elf-woman~thrall-weapon-and-shield-1 southerner-woman~thrall-dual-wield-2 westerner-woman~thrall-faith-2 westerner-woman~thrall-single-weapon-2 westerner-woman~thrall-two-handed-heavy-2 catkin-man~thrall-crossbow-2'.split()},
**{i+'#n':N for i in 'catkin-woman~thrall-dark-2 catkin-woman~thrall-frost-2 catkin-woman~thrall-throwing-1 elf-woman~thrall-firearm-2 elf-woman~thrall-weapon-and-shield-1 northerner-woman~thrall-bow-2 northerner-woman~thrall-fae-2 westerner-woman~thrall-holy-2 wolfkin-woman~thrall-draconic-2 wolfkin-woman~thrall-holy-2 elf-man~thrall-firearm-2'.split()},
**{i+'#l':L for i in 'easterner-man~thrall-fire-1 orc-man~thrall-bow-2 orc-man~thrall-single-weapon-1 westerner-man~thrall-lightning-1'.split()},
**{i+'#c':C for i in 'catkin-man~thrall-crossbow-2 northerner-woman~thrall-spirit-unorthodox-1 dragonkin-woman~thrall-natural-weapons-2 southerner-woman~thrall-faith-2 westerner-woman~thrall-two-handed-heavy-2'.split()},
**{i+'#k':K for i in 'catkin-woman~thrall-magic-unorthodox-2 catkin-woman~thrall-two-handed-graceful-2 elf-woman~thrall-spirit-nature-2 northerner-man~thrall-fae-1 northerner-woman~thrall-melee-unorthodox-2 orc-woman~thrall-draconic-1 orc-woman~thrall-throwing-2 southerner-man~thrall-firearm-2'.split()},
'elf-woman~thrall-crossbow-2#b':'Are the woman\'s bare buttocks visible, or is she covered by clothes?','westerner-man~thrall-holy-2#x':'Is there a Christian cross on a shield or anywhere?','northerner-woman~thrall-unarmed-2#x':'Is there a church or a Christian cross in the background, or an ordinary wooden house?','catkin-woman~thrall-two-handed-graceful-2#x':'Are there nuns, a church or a Christian cross?','orc-woman~thrall-blood-2#x':'Is there a cross emblem? Describe it.'}
def go(k):
    n=k.split('#')[0]; f=next(p for p in(f'raw/pics/{n}.png',f'{W7}/raw/pics/{n}.png') if os.path.exists(p)); im=Image.open(f).convert('RGB'); o=f'raw/in/s2-{k.replace("#","_")}.png'; im.crop((0,0,int(im.width*.745),im.height)).save(o)
    v=ask([o],Q[k]+' One or two short sentences, then YES (there is a fault) or NO (it is fine) alone on the last line.').strip(); os.remove(o); return k,v
with X(8) as e: R=dict(e.map(go,Q))
json.dump(R,open('raw/splash2.json','w'),indent=0,ensure_ascii=False)
for w in('YES','NO'):
    print('=====',w); [print(k,'|',v.replace('\n',' ')[:260]) for k,v in R.items() if (v.split('\n')[-1].upper().find('YES')>=0)==(w=='YES')]
