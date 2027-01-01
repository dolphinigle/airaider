"""Haiku looks at the 325 new characters' sprite sheets: python3 -B sheetlook.py TABLE~ID..   the top two rows, then the bottom one -> raw/look/sheet-ID.txt"""
import sys,os,json; ARGS=sys.argv[1:]; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
import sprites as S; H=S.ME; L=S.art()
os.makedirs(H+'/raw/look',exist_ok=True)
def go(n):
    k=n.split('@')[0].replace('~','/'); f=f'{H}/raw/pics/sheet-{n}.png'
    if not os.path.exists(f): return n,'NO IMAGE'
    x=dict(L[k]); x.update(json.load(open(H+'/same.json')).get(n.split('@')[0],{}) if '@n' in n else {}); res=S.T.get(k)[1]['res']; im=Image.open(f).convert('RGB'); h=im.height; c=round(h*.665); a,b=(f'{H}/raw/in/look-{n}-{m}.png' for m in ('top','low')); im.crop((0,0,im.width,c)).save(a); im.crop((0,c-4,im.width,h)).save(b)
    P=[x[q] for q in ('idle','sad','leisure','rest','surprised','angry','talk','celebrate','a','b')]
    r=ask([a],'Ten small game figures of one person, two rows of five, one in each cell between the cyan lines; numbers 1 to 5 and 6 to 10. Ordered: '+' '.join(f'{i+1}. {p}' for i,p in enumerate(P))+(f" In 9 and 10 a second person, {x['other']}, is there as a dark silhouette." if x['other'] else '')+(f' Restraints on the person: {res}.' if res else ' The person wears no restraints.')+' Answer in short lines. A: how many times is the person in each cell (say only which cells are not exactly once)? B: which numbers do not show what was ordered? C: which figures have an extra or missing arm or leg (hidden behind the body is fine)? D: restraints, in which numbers is a piece missing? E: which figures or things are cut off by a cell line or the edge? F: picture 5, are the hips and a woman\'s chest covered, and what covers the body under torn clothes: skin, fur or scales? G: does anybody look like a child; any letters, any cross? Last line: OK, or WRONG and the numbers with a plain fault.')
    s=ask([b],f'Four game figures of one person in a row, one in each cell: 11 and 12 walking to the right, 13 the wind-up of a blow, 14 the blow landing. Ordered: 13. {x["windup"]} 14. {x["attack"]} Answer in short lines. Is one leg forward in 11 and the other leg in 12? Do 13 and 14 show the blow, the weapon held the same way? Extra or missing arms or legs? Anything cut off? Last line: OK, or WRONG and the numbers with a plain fault.')
    o=r+'\n--\n'+s; open(f'{H}/raw/look/sheet-{n}.txt','w').write(o); return n,o
if __name__=='__main__':
    with X(4) as ex:
        for n,r in ex.map(go,ARGS): print('##',n,'\n'+r,flush=True)
