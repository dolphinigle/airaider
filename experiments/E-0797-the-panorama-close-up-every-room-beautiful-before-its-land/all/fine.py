"""python3 fine.py cut|put LAND-SEASON...: the near ground painted again where a season's blurred old picture had blobs that the artist took for leaves as large as a person (Forest, Hills, Volcanic, Marsh, Wasteland, Plains in autumn; slabs in Marsh's winter).
cut: each m- piece without its blobs (a median over them; the path, the ground's line and the colours stay) and beside it the accepted summer piece, which shows how small things are -> <land-season>-fine/, lines for drawlist.sh in fine-todo.txt. put: the drawings take the places of the old ones (raw/old)."""
import sys,os,numpy as np; from PIL import Image; from scipy.ndimage import median_filter as M; import join
D='/mnt/work/airaider/airaider-data/panorama-all/'
LEAF=' Small fallen leaves, %s, lie strewn in it, thin here and thicker there: each leaf is a speck, no wider than a hundredth of the picture\'s width, never a large leaf, never a star or a flower shape one could count from afar.'
W={'forest-autumn':'an old deep broadleaf forest in autumn: fine short forest grass and moss, dull green and brown'+'.'+LEAF%'golden, orange and russet, so many that the ground is coloured by them',
'hills-autumn':'a country of green hills in autumn: fine short turf, dull olive green with straw-coloured blades.'+LEAF%'a few golden and russet ones',
'plains-autumn':'wide farm country in autumn: fine short meadow grass, dull olive and gold.'+LEAF%'a few golden and russet ones',
'volcanic-autumn':'a burned land of black rock in autumn: black ash and broken dark lava stone, laid close like rough paving. In some cracks grows a low, thin creeper, ankle-high, with tiny dark red leaves; no leaf is larger than a coin. It is sparse: single thin threads of it along a few cracks, and bare rock shows everywhere between them; no red patch, no red earth, no stain.',
'marsh-autumn':'an eerie marsh in autumn: wet moss and fine short marsh grass, dark olive and brown.'+LEAF%'brown and dull ochre ones'+' Here and there stands a small group of tiny pale mushrooms, ankle-high.',
'marsh-winter':'an eerie marsh in a cold winter without snow: withered, flat, fine marsh grass and dull moss, straw brown and grey-olive; only the tips of the blades and the front edge carry a thin rim of white frost. No slabs and no layers of stone in it.',
'wasteland-autumn':'a dead land of old battlefields: bare grey ash and cracked, dusty earth with small stones, a few thin dead stalks. Nothing red, no leaves, no living plant.'}
def text(n): return f"""Two pictures of our own side-on fantasy game's landscape are attached. The first is a small piece of it, enlarged so much that it is only a blur: the ground at the foot of a fort, seen straight from the side, with the earth cut open below it. It gives the layout and the colours. The second is the same place in summer, finished: it shows how sharp the picture is and how small and fine everything on the ground is. Its season is not wanted.

Paint the first picture as a sharp full-size final. Keep its layout exactly: the ground begins at the same height all along, the cut edge of the earth runs at the same height, every broad patch of colour in its place, the same even daylight. A worn footpath, where there is one, stays exactly where it is, with its width. The flat magenta stays flat magenta, with clean edges against it.

It is {W[n]}

The size of things: the picture shows a place only 4.9 metres wide and 2.4 metres high. Blades of grass are thin as threads, tufts only ankle-high, a twentieth of the picture's height; stones are few and low. It is seen from very near, behind and under rooms full of people, so it must be calm: soft broad patches of colour with little contrast. Nothing stands taller than in the first picture. Add nothing else."""
def cut(N):
    T=[]
    for n in N:
        o=D+n+'-fine/'; l=n.split('-')[0]; [os.makedirs(o+d,exist_ok=True) for d in('ask','prompts','raw/pics','raw/logs')]
        for i in range(11):
            a=join.pic(f'{D}{n}/ask/m-{i}'); b=join.pic(f'{D}{l}-summer/raw/pics/m-{i}')
            if not a or not b: continue
            im=Image.open(a).convert('RGB'); q=np.asarray(im.resize((222,111),Image.BOX)); mag=(np.minimum(q[...,0],q[...,2]).astype(int)-q[...,1]>110); c=np.stack([M(q[...,k],size=(11,23)) for k in range(3)],2); big=np.asarray(Image.fromarray(c).resize(im.size,Image.BICUBIC),np.float32); m=np.asarray(Image.fromarray((mag*255).astype('uint8')).resize(im.size,Image.BICUBIC),np.float32)[...,None]/255; full=np.asarray(im,np.float32)
            gone=(np.minimum(c[...,0],c[...,2]).astype(int)-c[...,1]>70)&~mag; g=np.asarray(Image.fromarray((gone*255).astype('uint8')).resize(im.size,Image.BICUBIC),np.float32)[...,None]/255; big=big*(1-g)+full*g
            top=np.array([(~mag[:,x]).argmax() for x in range(mag.shape[1])],np.float32); line=M(top,size=101,mode='nearest')+3; up=(np.arange(mag.shape[0])[:,None]<line[None]); u=np.asarray(Image.fromarray((up*255).astype('uint8')).resize(im.size,Image.BICUBIC),np.float32)[...,None]/255; big=big*(1-u)+full*u   # what stands on the ground (a tree's foot) keeps its shape
            if n.startswith('volcanic'): v=big.mean(2,keepdims=True); big=v+(big-v)*.4*(1-u)+(big-v)*u   # its red was a stain
            # (above:)  # at the ground's line the median reaches into the magenta: there the old picture stays
            Image.fromarray((big*(1-m)+np.array([255,0,255],np.float32)*m).clip(0,255).astype('uint8')).save(o+f'ask/m-{i}.png'); Image.open(b).convert('RGB').resize((1774,887)).save(o+f'ask/m-{i}-summer.png'); open(o+f'prompts/m-{i}.txt','w').write(text(n)); T.append(f'{n}-fine m-{i} m-{i}-summer')
    open(D+'fine-todo.txt','a').write('\n'.join(T)+'\n'); print(len(T),'pictures')
def put(N):
    for n in N:
        k=0; os.makedirs(D+n+'/raw/old',exist_ok=True)
        for i in range(11):
            f=f'{D}{n}-fine/raw/pics/m-{i}.png'; was=join.pic(f'{D}{n}/raw/pics/m-{i}')
            if not os.path.exists(f): continue
            if was: os.replace(was,f'{D}{n}/raw/old/giant-'+os.path.basename(was))
            os.link(f,f'{D}{n}/raw/pics/m-{i}.png'); k+=1; a=join.pic(f'{D}{n}/ask/m-{i}'); os.path.exists(f'{D}{n}-fine/m-{i}-blobs.webp') or Image.open(a).convert('RGB').save(f'{D}{n}-fine/m-{i}-blobs.webp',quality=92); os.remove(a); Image.open(f'{D}{n}-fine/ask/m-{i}.png').save(f'{D}{n}/ask/m-{i}.png')   # join.py holds a drawing to the broad colours of its guide: the one without blobs
        print(n,k,'put')
if __name__=='__main__': (cut if sys.argv[1]=='cut' else put)(sys.argv[2:])
