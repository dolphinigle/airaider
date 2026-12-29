"""The 72 accepted envoys into the assets repo (v6/envoys: full size, WebP 95, and envoys.json: who each is and where he stands on the Embassy's 1156 x 804 slot), and one sheet a faction for concept-art.md. python3 save.py"""
import os,json,re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import people, envoys as V   # envoys.py also rewrites the page
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.realpath(HERE+'/../../../assets')+'/v6/envoys'; DOC=HERE+'/../../docs/img/concept-art/factions'
os.makedirs(OUT,exist_ok=True); D={}; J=[]
for k,name,bg,ink in V.F:
    for s in V.G:
        for j,e in enumerate(people.P[k][s],1):
            i=e['pic'] or f'envoy-{k}-{s}{j}'; n=f'{k}-{s}{j}'; h,y,x=(float(v) for v in re.findall(r':(-?[\d.]+)%',V.place(i)))
            D[n]=dict(faction=k,sex=s,type=e['type'],concept=e['two'],body=e['body'],who=e['who'],height=h,top=y,right=x); J.append((f'{V.RAW}/pics/{i}.png',f'{OUT}/{n}.webp'))
def one(a):
    im=Image.open(a[0]).convert('RGBA'); assert im.size==(1024,1536),a; im.putalpha(im.getchannel('A').point(lambda v:max(0,round((v-60)*255/195)))); im.save(a[1],quality=95,method=4,exact=False)
with ThreadPoolExecutor(3) as t: list(t.map(one,J))
json.dump(dict(slot=[1156,804],note='height, top, right: percent of the slot (height and top of its height, right of its width; right is negative: off the edge)',envoys=D),open(OUT+'/envoys.json','w'),indent=1,ensure_ascii=False)
for k,name,bg,ink in V.F:
    W=Image.new('RGB',(8*300,450),bg)
    for n,(s,j) in enumerate((s,j) for s in V.G for j in range(1,5)):
        im=Image.open(f'{OUT}/{k}-{s}{j}.webp'); im.thumbnail((300,450)); W.paste(im,(n*300+(300-im.width)//2,0),im)
    W.save(f'{DOC}/envoys-{name.lower().replace(" ","-")}.jpg',quality=88)
print(len(D))
