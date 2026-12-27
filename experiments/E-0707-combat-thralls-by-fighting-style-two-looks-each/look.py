"""Haiku looks at new splashes: python3 -B lookat.py ID..   answers in raw/look/ID.txt"""
import sys,os,json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(H+'/raw/look',exist_ok=True); A={r['id']:r['artConcept'] for r in json.load(open(H+'/art-concepts.json'))}
def go(k):
    f=f'{H}/raw/pics/{k}.png'
    if not os.path.exists(f): return k,'NO IMAGE'
    p=open(f'{H}/prompts/{k}.txt').read().split('\n')[1]
    r=ask([f],f'This game splash was ordered as: "{p}" Look closely and answer in six short lines. 1. Is the main figure the ordered person (race, hair, build, clothes)? What differs? 2. Is he or she doing the ordered thing, in the ordered place? What is missing or different? 3. Restraints: name each ordered piece and say there or missing. 4. Trace every hand and every foot back to its shoulder or hip: how many arms and legs has the main figure? Anything broken, cut off or joined wrongly? 5. The four small portraits: the same person, four different faces? 6. Any text, or nudity below the waist? Does anybody in the picture, tiny figures included, look like a child? Any cross or other religious sign?')
    open(f'{H}/raw/look/{k}.txt','w').write(r); return k,r
with X(5) as ex:
    for k,r in ex.map(go,sys.argv[1:]): print('##',k,'\n',r,flush=True)
