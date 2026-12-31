"""The homes for the game: raw/pics/<home>.png -> assets v6/homes/<home>.webp (quality 95, full size) and homes.json.   python3 export.py [folder instead of the assets]
homes.json: for each home its name and file; for all: where the person stands (feet and height of a person of 190 cm, % of the picture's height; the middle of the width), and the two cuts of the Mail Room."""
import json, os, sys, numpy as np, make as M; from PIL import Image
out = sys.argv[1] if len(sys.argv) > 1 else os.path.realpath(M.H+'/../../../assets/v6')+'/homes'; os.makedirs(out, exist_ok=True); H = {}; left = []
for r in M.rows():
    i = M.slug(r['home']); p = f'{M.H}/raw/pics/{i}.png'
    if not os.path.exists(p): left.append(i); continue
    im = Image.open(p).convert('RGB'); assert abs(im.width/im.height-2) < .02, (i, im.size); q = f'{out}/{i}.webp'; im.save(q, 'WEBP', quality=95, method=6); b = Image.open(q).convert('RGB'); assert b.size == im.size
    e = np.mean((np.asarray(im, float)-np.asarray(b, float))**2); d = 10*np.log10(255**2/max(e, 1e-9)); assert d > 32, (i, d); H[i] = dict(name=r['home'], file=i+'.webp', width=im.width, height=im.height)
json.dump(dict(person=dict(x=50, feet=M.FEET, height=M.TALL, of='a person of 190 cm, % of the picture'), cuts=dict(openLetter='the full width, 565:250, down to the bottom edge', smallLetter='174:178, in the middle, from 12% of the height to the bottom edge'), homes=H), open(out+'/homes.json', 'w'), indent=1, ensure_ascii=False); print(len(H), 'homes in', out, '; not drawn yet:', *(left or ['none']))
