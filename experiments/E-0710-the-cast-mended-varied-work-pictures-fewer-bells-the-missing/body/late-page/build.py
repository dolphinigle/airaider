import json,os,sys,html
from PIL import Image
E='/mnt/work/airaider/5/experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing'
OUT=os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT+'/img',exist_ok=True)
L={r['id']:r for r in json.load(open(E+'/body/men-left-to-redraw.json'))}
ids=open(E+'/body/demo20.txt').read().split()
held={'catkin-man/crafting-5','dragonkin-man/athletics-4','dragonkin-man/thrall-crafting-4','dragonkin-man/thrall-mining-2','orc-man/crafting-3','southerner-man/thrall-cooking-1','southerner-man/thrall-spirit-4','westerner-man/thrall-nature-2'}
rows=[]
for n,i in enumerate(ids,1):
    k=i.replace('/','~'); r=L[i]; new=f"{E}/raw/pics/late-{k}.png"
    for src,tag in ((r['splash'],'old'),(new,'new')):
        if os.path.exists(src): Image.open(src).convert('RGB').save(f"{OUT}/img/{tag}-{k}.webp",quality=86)
    rows.append(dict(n=n,id=i,k=k,name=r['name'],body=r['body'],had=r['now']=='in the text',held=i in held,new=os.path.exists(new)))
json.dump(rows,open(OUT+'/rows.json','w'))
print(sum(r['new'] for r in rows),'new of',len(rows))
