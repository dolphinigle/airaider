import sys,os; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
Q={'elf-man~melee-natural-or-beast-2':'Is the attacker in both pictures a real four-legged black dog, or a human (or man-like figure) crawling? Describe its body, head and legs. Is the padded partner whole?',
'wolfkin-woman~polearm-4':'Where is the ring: on a post, hanging on a rope, or floating? If there is a rope or post, is it whole, or does it end in the air? Is the pike whole or cut off by the picture edge or a cyan line?',
'southerner-woman~two-handed-graceful-4':'Which way does the kneeling or bowing dark figure face: towards the swordswoman or away from her? In both pictures? Does the scene make sense?',
'northerner-man~dual-wield-3':'Is any sword, hand or part of the man or the dummy cut off by the picture edge or a cyan line? Are both swords whole in both pictures?'}
def go(n):
    im=Image.open(f'raw/pics/sheet-{n}.png').convert('RGB'); a,b=im.size; f=f'raw/in/q-{n}.png'; im.crop((round(a*.53),round(b*.33),a,round(b*.67))).save(f); r=ask([f],'Two pictures of a game sprite at work, left and right, divided by a cyan line. '+Q[n]+' At most 70 words.'); os.remove(f); return n,r
with X(4) as ex:
    for n,r in ex.map(go,Q): print('##',n,'\n  ',' '.join(r.split()))
