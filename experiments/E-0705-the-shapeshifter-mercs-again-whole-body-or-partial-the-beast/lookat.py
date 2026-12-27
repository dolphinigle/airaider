"""Haiku looks at new splashes: python3 -B lookat.py ID..   answers in raw/look/ID.txt"""
import sys,os,json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(H+'/raw/look',exist_ok=True); A={r['id']:r['artConcept'] for r in json.load(open(H+'/art-concepts.json'))}
def go(k):
    f=f'{H}/raw/pics/{k}.png'
    if not os.path.exists(f): return k,'NO IMAGE'
    r=ask([f],f'This game splash was ordered as: "{A[k]}" Look at the big scene and answer in six short lines. 1. How many main figures, what is each, and where? 2. Name each ordered animal part or beast and say: there and plain to see, or missing. 3. Which ordered thing is missing or different? 4. Anything broken: a third arm or leg, extra hands or paws, a part cut off, a limb that joins wrongly? Count the arms and legs of each figure. 5. The four small portraits: all fully human, with four different faces? 6. Any text, or nudity below the waist?')
    open(f'{H}/raw/look/{k}.txt','w').write(r); return k,r
with X(4) as ex:
    for k,r in ex.map(go,sys.argv[1:]): print('##',k,'\n',r,flush=True)
