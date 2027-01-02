"""python3 patch.py LAND-SEASON: what was mended by hand in a joined land, laid on again after every join (join.py calls it): panorama-all/<land-season>/patch/patch.json
  look: values put over the land's look;  tint: {layer: [r,g,b]} a colour balance baked into the greens of that layer's pictures;  stone: {layer: [r,g,b]} a colour balance for the whole of that layer's pictures, light kept from burning out;  swap: [{at:[x,y] of the old piece, with:[{f,at,size,row}]}] a standing thing in other pieces (pictures in patch/)."""
import json,os,shutil,sys,numpy as np; from PIL import Image
DATA='/mnt/work/airaider/airaider-data/panorama-all/'
def go(n):
    Q=DATA+n+'/patch/'; O=DATA+n+'/out/'
    if not os.path.exists(Q+'patch.json'): return
    T=json.load(open(Q+'patch.json')); J=json.load(open(O+'near.json'))
    if J.get('patched'): return n+': patched already'
    J['look'].update(T.get('look',{})); done=set()
    for l in J['layers']:
        t=T.get('tint',{}).get(l['name'])
        for p in(l.get('pieces') or []) if t else []:
            if p['f'] in done or p['f'].startswith('land/'): continue
            done.add(p['f']); a=np.asarray(Image.open(O+p['f']).convert('RGBA'),np.float32).copy(); g=np.clip((a[...,1]-np.maximum(a[...,0],a[...,2])+4)/24,0,1)[...,None]; a[...,:3]*=1+(np.array(t,np.float32)-1)*g;   # only what is green: rock, snow and water keep their colour
            Image.fromarray(a.clip(0,255).round().astype('uint8'),'RGBA').save(O+p['f'],quality=90,method=4)
        t=T.get('stone',{}).get(l['name'])   # a season's stone that was painted darker or bluer than the accepted summer's (only the plants may change, point 3480)
        for f in sorted({p['f'] for p in l['pieces'] if not p['f'].startswith('land/')}) if t else []:
            a=np.asarray(Image.open(O+f).convert('RGBA'),np.float32).copy(); c=a[...,:3]/255; g=np.array(t,np.float32); a[...,:3]=255*c*g/(1+c*(g-1)); Image.fromarray(a.clip(0,255).round().astype('uint8'),'RGBA').save(O+f,quality=90,method=4)
        if l['name']=='standing':
            for w in T.get('swap',[]):
                i=[k for k,p in enumerate(l['pieces']) if abs(p['at'][0]-w['at'][0])+abs(p['at'][1]-w['at'][1])<3]; assert len(i)==1,(n,w['at'],i); l['pieces'].pop(i[0])
                for p in w['with']: shutil.copy(Q+p['f'],O+p['f']); l['pieces'].append(p)
            l['pieces'].sort(key=lambda p:p.get('row',0))
    J['patched']=True; json.dump(J,open(O+'near.json','w')); return f"{n}: patched, {len(done)} tinted, {len(T.get('swap',[]))} swapped"
if __name__=='__main__': print(go(sys.argv[1]))
