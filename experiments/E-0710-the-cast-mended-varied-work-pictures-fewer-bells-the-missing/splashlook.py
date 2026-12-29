"""Haiku on splashes of combat thralls, the rules only: python3 -B splashlook.py FILE_OF_NAMES"""
import sys,os; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4')
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
import glob
H=os.path.dirname(os.path.abspath(__file__)); W7=glob.glob(H+'/../E-0707-*')[0]
def go(n):
    f=next((p for p in(f'{H}/raw/pics/{n}.png',f'{W7}/raw/pics/{n}.png') if os.path.exists(p)),None)
    if not f: return n,'NO IMAGE'
    im=Image.open(f).convert('RGB'); o=f'{H}/raw/in/sl-{n}.png'; im.crop((0,0,int(im.width*.745),im.height)).save(o)
    v=ask([o],'A painted fantasy scene with one main character, a captive fighter. Answer in short lines. 1: count the main character\'s arms, hands and legs; is any extra, missing or joined wrongly? 2: is there blood, a Christian cross, a church, a bell, a child, a young animal, letters, bare breasts or bare private parts? Name it and where. 3: does the character look like an adult? Last line: OK, or WRONG and the plain fault.'); os.remove(o); return n,v.strip()
with X(5) as e:
    for n,v in e.map(go,open(sys.argv[1]).read().split()): print('##',n,'\n'+v,flush=True)
