"""page21.py: the six of point 4627, the chosen take large, the others small -> airaider-data/six-decorations-page"""
from PIL import Image
D='/mnt/work/airaider/airaider-data/six-decorations-page/'
R=[('lion-shield',2,'Lion Shield','A real fighter'),('fire-arrows',3,'Fire Arrows','Battle items'),('spinning-wheel',2,'Spinning Wheel','More production'),('flower-ladder',1,'Flower Ladder','Production Tiles'),('mug-tree',1,'Mug Tree','More recruits'),('old-book-stand',3,'Old Book Stand','Learning a skill')]; H=''
for i,b,n,g in R:
    def put(t):
        q=Image.open(f"raw/all/{i}{'' if t==1 else f'~{t}'}.webp").convert('RGBA'); q.save(f'{D}{i}-{t}.webp',quality=95); return q.size
    w,h=put(b); o=[t for t in (1,2,3) if t!=b]; O=''.join('<img src="%s-%d.webp" width="%d" height="%d" alt="%s, another take">'%(i,t,*put(t),n) for t in o)
    H+=f'<article><img class="b" src="{i}-{b}.webp" width="{w}" height="{h}" alt="{n}"><h2>{n}</h2><p>Goal: {g}</p><div class="o">{O}</div></article>'
open(D+'index.html','w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Six new decorations</title><style>
*{box-sizing:border-box}body{margin:0;background:#6f5a49;color:#fff6e4;font:18px/1.45 Georgia,serif}main{max-width:1360px;margin:auto;padding:24px 16px 56px}h1{font-size:32px;line-height:1.2;margin:0 0 6px}h1+p{max-width:66ch;margin:0 0 30px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:44px 24px}article{text-align:center}.b{height:400px;width:auto;max-width:100%;object-fit:contain}h2{font-size:24px;margin:12px 0 0}article p{margin:0 0 12px}.o{display:flex;justify-content:center;gap:22px}.o img{height:130px;width:auto}
</style></head><body><main><h1>Six new decorations</h1><p>The large one is the take I'd use. The small ones are the other two takes.</p><div class="g">'''+H+'</div></main></body></html>')
