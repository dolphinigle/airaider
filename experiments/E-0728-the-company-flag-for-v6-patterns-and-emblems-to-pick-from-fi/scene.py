"""python3 scene.py <page folder>   the page's two pictures: the tier 1 fort without flags in the Hills, and a stretch of the Mountains for the big flag; from the game's files (v6/land) and fortbare.mjs"""
import sys, json, numpy as np; from PIL import Image
O = sys.argv[1]; A = '/mnt/work/airaider/assets/v6/land/'; J = json.load(open(A+'lands.json')); L = Image.LANCZOS
def land(n, s, k, W=1672, H=941):   # k pixels a unit, the fort's view at rest
    Y = np.linspace(0, 1, H*k)[:, None]; c = np.array([[70, 150, 224], [150, 203, 240], [232, 240, 236]], float); t = np.clip(Y/.55, 0, 1); sky = np.where(t < .5, c[0]+(c[1]-c[0])*t*2, c[1]+(c[2]-c[1])*(t*2-1)); C = Image.fromarray(np.repeat(sky[:, None], W*k, 1).astype('uint8')).convert('RGBA')
    for l in ('far', 'middle', 'close', 'front'):
        S = J['lands'][n]['seasons'][s]
        if l in S: i = Image.open(A+S[l]).convert('RGBA'); i = i.resize((2332*k, round(i.height*2332*k/i.width)), L); C.alpha_composite(i.crop((325*k, 47*k, min(i.width, (325+W)*k), i.height)), (0, 0))
    return C
C = land('hills', 'summer', 2); a = np.asarray(Image.open('raw/fort/fort-t1.png').convert('RGB')).astype(float); key = np.clip((np.minimum(a[..., 0], a[..., 2])-a[..., 1]-60)/150, 0, 1); al = 1-key; rgb = np.where(al[..., None] > .02, (a-key[..., None]*np.array([255, 0, 255]))/np.maximum(al[..., None], .02), 0)
F = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al*255]).astype('uint8'), 'RGBA').resize((3344, 1882)); C.alpha_composite(F); X0, Y0, X1, Y1 = 200, 380, 2960, 1590; C.crop((X0, Y0, X1, Y1)).convert('RGB').resize(((X1-X0)*3//4, (Y1-Y0)*3//4), L).save(O+'/img/fort.webp', quality=88, method=6)
json.dump({'size': [X1-X0, Y1-Y0], 'flags': [[k, x-X0, y-Y0, w] for k, x, y, w in json.load(open('raw/fort/fort-t1.json'))]}, open('raw/fort/places.json', 'w')); print(open('raw/fort/places.json').read())
M = land('mountains', 'summer', 2); M.crop((300, 100, 2100, 1500)).convert('RGB').resize((1350, 1050), L).save(O+'/img/hill.webp', quality=86, method=6)
