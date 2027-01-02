"""E-0791 built_rows.py: the moving "Smithy built!" (D-1103 point 4642) from the accepted page (built-popup.html) as data: pictures, sounds and built.json -> assets v6/quest-ui/built.
Everybody is drawn facing RIGHT; whoever stands right of the middle is mirrored."""
import json, re, shutil
from pathlib import Path
from PIL import Image
D=Path('/mnt/work/airaider/airaider-data/built-page'); A=Path('/mnt/work/airaider/assets/v6/quest-ui/built'); (A/'sound').mkdir(parents=True,exist_ok=True)
s=(D/'index.html').read_text(); FEET=json.loads('{'+re.sub(r'(?<![\w"-])(b\d):',r'"\1":',re.search(r'FEET=\{(.*?)\}',s)[1])+'}')
HAT={'x1':'hat-green','x2':'hat-straw','x3':'hat-cap'}; who=json.loads(re.search(r"\.\.\.(\[\[.*?\]\])\.map\(\(\[k,n,h\]\)",s)[1])
GROUP={'westerner':'westerner','mixed':None}; B=[('northerner-man',['b1','b2','b3'],'x1'),('southerner-woman',['b4','b5','b6'],'x2')]
for k,n,h in who:
    g={'m':'man','w':'woman'}[n[-1]]; p={'mixed':{'m':'southerner','w':'northerner'}[n[-1]]}.get(k,k); B.append((f'{p}-{g}',[n+str(i) for i in(1,2,3)],h))
rows=[]
for name,pics,h in B:
    q={'who':name,'hat':HAT[h]}
    for part,p in zip(('up','down','cheers'),pics):
        im=Image.open(D/f'{p}.webp'); shutil.copy(D/f'{p}.webp',A/f'{name}-{part}.webp'); q[part]={'picture':f'{name}-{part}','foot':round(FEET[p]/im.width,3)}
    rows.append(q)
for a,b in {**HAT,'x4':'dust-left','x5':'dust-right','x6':'chips'}.items(): shutil.copy(D/f'{a}.webp',A/f'{b}.webp')
SOUND={'w1':'blow-1','w2':'blow-2','w3':'blow-3','c-thump':'thump','cheer':'cheer','merry':'tune'}
for a,b in SOUND.items(): shutil.copy(D/f'{a}.ogg',A/f'sound/{b}.ogg')
j=lambda v:json.dumps(v,ensure_ascii=False)
out={'builders':rows}
(A.parent/'built.json').write_text('{\n  "builders": [\n'+',\n'.join('    '+j(r) for r in rows)+'\n  ]\n}\n'); print(len(rows),[r['who'] for r in rows],sum(1 for _ in A.rglob('*.*')))
