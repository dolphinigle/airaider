"""Haiku looks at sprite sheets of the run: python3 -B sheetlook.py TABLE~ID..  -> raw/look/sheet-ID.txt"""
import sys,os,json,glob; ARGS=sys.argv[1:]; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(H+'/raw/look',exist_ok=True)
def art(i):
    t,k=i.split('/'); f=glob.glob(f'{H}/../E-0646-*/table/{t}.json')[0]; x=[y['art'] for y in json.load(open(f)) if y['id']==k]
    if x: return x[0]
    import re; s=open(f"{H}/prompts/sheet-{i.replace('/','~')}.txt").read(); g=lambda n:re.search(rf'^{n}\. (?:[^.]*\. )?(.*)$',s,re.M).group(1); return dict(idle=g(1),sad=g(2),leisure=g(3),rest=g(4),surprised=g(5),angry=g(6),talk=g(7),celebrate=g(8),a=g(9),b=g(10),windup=g(13),attack=g(14),other='')
def go(n):
    f=f'{H}/raw/pics/sheet-{n}.png'
    if not os.path.exists(f): return n,'NO IMAGE'
    x=art(n.replace('~','/')); im=Image.open(f).convert('RGB'); h=im.height; c=round(h*.665); a,b=(f'{H}/raw/in/look-{n}-{m}.png' for m in ('top','low')); im.crop((0,0,im.width,c)).save(a); im.crop((0,c-4,im.width,h)).save(b)
    P=[x[q] for q in ('idle','sad','leisure','rest','surprised','angry','talk','celebrate','a','b')]
    r=ask([a],'Ten small game figures of one person, two rows of five, one in each cell between the cyan lines; numbers 1 to 5 and 6 to 10. Ordered: '+' '.join(f'{i+1}. {p}' for i,p in enumerate(P))+(f" In 9 and 10 a second person, {x['other']}, is there as a dark silhouette." if x.get('other') else '')+' Answer in short lines. A: which cells do not hold the person exactly once? B: which numbers do not show what was ordered? C: which figures have an extra or missing arm or leg? D: is anything cut off at a cell edge? E: any blood, church, Christian cross, bell, child, young animal, letters, bare breasts or bare private parts? Last line: OK, or WRONG and the numbers with a plain fault.')
    s=ask([b],f'Four game figures of one person in a row, one in each cell: 11 and 12 walking to the right, 13 the wind-up of a blow, 14 the blow landing. Ordered: 13. {x["windup"]} 14. {x["attack"]} Answer in short lines. Is one leg forward in 11 and the other leg in 12? Do 13 and 14 show the blow, the weapon held the same way? Extra or missing arms or legs? Anything cut off? Last line: OK, or WRONG and the numbers with a plain fault.')
    os.remove(a); os.remove(b); o=r+'\n--\n'+s; open(f'{H}/raw/look/sheet-{n}.txt','w').write(o); return n,o
if __name__=='__main__':
    with X(5) as ex:
        for n,r in ex.map(go,ARGS): print('##',n,'\n'+r,flush=True)
