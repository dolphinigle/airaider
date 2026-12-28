"""Haiku looks at every new splash of the new bodies: python3 -B body_look.py [ids.json] -> body/look/<id>.txt, then the list of doubts"""
import os,sys,json,re; ARG=sys.argv[1:]; H0=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4')
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
F=json.load(open(H0+'/body/final.json'))['change']; MN=json.load(open(H0+'/mature20/rows/new.json')); d=json.load(open(H0+'/body/draw.json')); I=json.load(open(ARG[0])) if ARG else d['splash']; O=H0+'/body/look'; os.makedirs(O,exist_ok=True); nm=lambda i:i.replace('/','~'); os.makedirs(H0+'/raw/in',exist_ok=True)
def go(i):
    f=f'{H0}/raw/pics/{nm(i)}.png'; o=f'{O}/{nm(i)}.txt'
    if not os.path.exists(f) or os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f): return
    r=F[i]['row'] if i in F else MN.get(i,{}); im=Image.open(f).convert('RGB'); w,h=im.size; a=f'{H0}/raw/in/look-{nm(i)}.png'; im.crop((0,0,int(w*.745),h)).save(a); m='-woman/' in i
    q=f"A painted fantasy character{': '+r['name'] if r else ''}. Their gear: {r.get('kit','')}. Answer five short lines and nothing else.\nLIMBS: how many arms, hands and legs of the main figure are seen, and any that is extra, missing, broken or joined wrongly.\nGEAR: is the gear held or worn in a way that works? yes, or what is wrong.\n"+("SHAPE: the stomach (FLAT or ROUND), and the thighs (SLIM, FULL or HUGE).\nAGE: the age her face shows, as one number.\n" if m else "MUSCLE: one number from 1 (thin) over 3 (athletic) to 5 (huge bodybuilder).\nBELLY: one number from 0 (flat) to 5 (huge).\n")+"VERDICT: OK, or FAULT with the clearest drawing fault in a few words."
    try: v=ask([a],q).strip()
    except Exception as e: return print('FAILED',i,repr(e)[:80],flush=True)
    finally: os.path.exists(a) and os.remove(a)
    open(o,'w').write(v)
with X(6) as e: list(e.map(go,I))
n=0; G={'slender':(1,3,1),'lean':(1,3,1),'hunk':(3,5,1),'chubby':(1,3,None)}
for i in I:
    o=f'{O}/{nm(i)}.txt'
    if not os.path.exists(o) or not os.path.exists(f'{H0}/raw/pics/{nm(i)}.png'): continue
    v=open(o).read(); n+=1; b=F[i]['body'] if i in F else 'mature' if i in MN else 'bear'; w=[]; g=lambda k:(re.findall(k+r'\W*(.*)',v) or [''])[-1]
    if 'FAULT' in g('VERDICT'): w.append(g('VERDICT')[:160])
    if b in G:
        mu=re.findall(r'\d',g('MUSCLE')); be=re.findall(r'\d',g('BELLY')); lo,hi,bm=G[b]
        if mu and int(mu[0])>hi: w.append(f'muscle {mu[0]} for {b}')
        if b=='hunk' and mu and int(mu[0])<lo: w.append(f'muscle {mu[0]} for hunk')
        if be and (int(be[0])>bm if bm is not None else int(be[0])<3): w.append(f'belly {be[0]} for {b}')
    if b=='thick' and ('ROUND' in g('SHAPE') or 'SLIM' in g('SHAPE')): w.append(g('SHAPE')[:80])
    if b=='mature' and (re.findall(r'\d+',g('AGE')) or ['50'])[0]<'36': w.append('age '+g('AGE')[:20])
    if w: print(i,'|',b,'|',' ; '.join(w))
print('looked at',n)
