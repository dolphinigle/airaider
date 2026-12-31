"""One question at a time, with controls: the stomach of the Thick women (beside accepted Thick, Curvy and Plump), the age of the Mature ones. -> body/ctl.json"""
import contextlib,io,json,os,re,sys
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
F=json.load(open('body/final.json'))['change']; N=json.load(open('mature20/rows/new.json')); J=[]
new=lambda i:next((p for p in(f"raw/pics/{i.replace('/','~')}.png",f'/mnt/work/airaider-splash-v6/pics/{i}.webp') if os.path.exists(p)),f"raw/pics/{i.replace('/','~')}.png")
T=[i for i in F if F[i]['body']=='thick' and os.path.exists(new(i))]
CT=[('OK-thick','orc-woman/fire-3'),('OK-thick','westerner-woman/mining-1'),('curvy','elf-woman/spirit-nature-2'),('curvy','westerner-woman/roguery-1'),('plump','orc-woman/melee-unorthodox-3'),('plump','catkin-woman/crafting-1'),('voluptuous','dragonkin-woman/artistry-4')]
for i in T: J.append(('thick',i,new(i),'t'))
for i in T[::4]: J.append(('OLD round',i,splash.__call__(i) if False else next((p for p in(f'raw/old-body/{i.replace("/","~")}.png',f'/mnt/work/airaider-splash-v6/pics/{i}.png',f'/mnt/work/airaider-splash-v6/pics/{i}.webp') if os.path.exists(p)),None),'t'))
for a,i in CT: J.append((a,i,splash(i),'t'))
for i in N: J.append(('mature',i,new(i),'a'))
for i in('orc-woman/polearm-1','southerner-woman/crafting-5'): J.append(('OK-mature',i,splash(i),'a'))
for i in('elf-woman/spirit-nature-2','westerner-woman/roguery-1'): J.append(('young',i,splash(i),'a'))
Q=dict(t='A painted fantasy woman. Look only at her midriff, clothed or bare. Rate how far her belly bulges: 0 flat, 1 slightly soft, 2 clearly rounded, 3 big round belly. One short line, then the number alone on the last line.',a='A painted fantasy woman. Look closely at her face and hair. What age does she look, and which signs of age do you see? One short line, then the age as one number alone on the last line.')
def go(z):
    n,(g,i,f,k)=z
    if not f: return g,i,None,'no picture'
    im=Image.open(f).convert('RGB'); w,h=im.size
    if w>.9*h: im=im.crop((0,0,int(w*.745),h))
    if k=='a': im=im   # the whole figure; her face is read best at full size
    o=f'{H}/raw/in/ctl{n}.png'; im.save(o)
    try: v=ask([o],Q[k]).strip()
    except Exception as e: v='FAILED'
    os.remove(o); m=re.findall(r'\d+',v.split('\n')[-1]); return g,i,int(m[-1]) if m else None,v.split('\n')[0][:150]
with X(7) as e: Z=list(e.map(go,enumerate(J)))
json.dump(Z,open('body/ctl.json','w'),indent=0)
for g in dict.fromkeys(z[0] for z in Z): L=[z for z in Z if z[0]==g]; print(g,sorted(z[2] if z[2] is not None else -1 for z in L))
print(); [print(*z) for z in Z if z[0]=='thick' and (z[2] or 0)>=2 or z[0]=='mature' and (z[2] or 0)<40]
