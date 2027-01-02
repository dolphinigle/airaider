"""python3 small.py LAND-SEASON: the finished land's working pictures (ask, raw) from PNG to WebP, a fifth of the size; only after near.json is there and with nothing left to draw"""
import sys,os,glob; from PIL import Image
D=f'/mnt/work/airaider/airaider-data/panorama-all/{sys.argv[1]}/'; assert os.path.exists(D+'out/near.json')
n=0
for p in glob.glob(D+'ask/*.png')+glob.glob(D+'raw/pics/*.png')+glob.glob(D+'raw/old/*.png')+glob.glob(D+'raw/bad/*.png'):
    w=p[:-4]+'.webp'; im=Image.open(p); im.save(w,quality=95,method=3); assert Image.open(w).size==im.size; os.remove(p); n+=1
print(sys.argv[1],n,'working pictures to WebP')
