"""The envoys' sprites and flags into the assets repo: v6/envoys/sprites/<id>.webp (the fourteen pictures on one transparent sheet), sprites.json (each picture's box, the feet, and where work B stands so that it lies on work A: align.py), v6/envoys/flags/<faction>.webp"""
import json,os; from PIL import Image
import quest
A='/mnt/work/airaider/assets/v6/envoys'; os.makedirs(A+'/sprites',exist_ok=True); os.makedirs(A+'/flags',exist_ok=True)
D=json.load(open(quest.RAW+'/sprites/frames.json')); L=json.load(open(quest.RAW+'/sprites/align.json')); O={}
for k in quest.NAMES:
    b=Image.open(f'{quest.RAW}/pics/banner-{k}.png').convert('RGBA'); b.save(f'{A}/flags/{k}.webp',quality=95,exact=True)
    for i in quest.ids(k):
        B,w,h=quest.atlas(i,D); im=Image.new('RGBA',(w,h)); [im.paste(Image.open(f'{quest.RAW}/sprites/{i}-{p}.png'),tuple(B[p][:2])) for p in B]; im.save(f'{A}/sprites/{i}.webp',quality=95)
        z,fa,fb,dy,*_=L[i]; O[i]=dict(size=[w,h],frames={p:dict(zip('xywh',v[:4]),feet=v[4]) for p,v in B.items()},work_b=dict(scale=z,feet=round(fb/z),down=dy))   # work B: draw it at this scale, its feet on work A's, this many pixels lower
        O[i]['frames']['work-a']['feet']=fa
json.dump(dict(note='Every sheet faces right; mirror it to face left. feet = x of the feet inside the picture, y = its bottom.',envoys=O),open(A+'/sprites.json','w'),indent=1); print(len(O),'envoys,',len(quest.NAMES),'flags')
