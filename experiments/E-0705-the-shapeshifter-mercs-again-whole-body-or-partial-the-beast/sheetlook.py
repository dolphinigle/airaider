"""Haiku looks at sprite sheets: python3 -B sheetlook.py ID..   (ids without "sheet-"); two reads of each, answers in raw/look/sheet-ID.txt"""
import sys,os,json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); L={r['id']:r for r in json.load(open(H+'/sheet-lines.json'))}
def go(k):
    f=f'{H}/raw/pics/sheet-{k}.png'
    if not os.path.exists(f): return k,'NO IMAGE'
    im=Image.open(f).convert('RGB'); h=im.height; c=round(h*.665); A,B=(f'{H}/raw/in/{k}-{n}.png' for n in ('top','low')); im.crop((0,0,im.width,c)).save(A); im.crop((0,c-4,im.width,h)).save(B)
    a=ask([A],'These are ten small game figures of one person, two rows of five, numbered 1 to 5 and 6 to 10. The person must be in fully human (or orc or elf) form in all ten, the same clothes in all but picture 5. For each number, one short line: what the person does, and is there ANY beast part on the person (fur, muzzle, claws, tail, wings, horns, animal ears)? Then: any picture where a figure is cut off or has an extra arm or leg? Orc tusks and pointed ears are normal.')
    b=ask([B],f'These are four game figures in a row: 11 and 12 walking, 13 a wind-up, 14 an attack. Ordered: {L["sheet-"+k]["concept"]} Answer in short lines. 11, 12: fully human or orc or elf, no beast part? 13: is he or she clearly in the middle of changing, clothes or chains bursting? 14: is it the finished beast as ordered, reaching to the right? Anything cut off at an edge, extra limbs, or missing?')
    r=a+'\n--\n'+b; open(f'{H}/raw/look/sheet-{k}.txt','w').write(r); return k,r
if __name__=='__main__':
    with X(3) as ex:
        for k,r in ex.map(go,sys.argv[1:]): print('##',k,'\n',r,flush=True)
