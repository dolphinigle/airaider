"""Lays the real finished rooms back into a painting, which softened them; the fort has not moved: python3 rooms.py desert-2:tall-t4 ... -> raw/pics/<id>r.png. Everything outside the rooms stays the painter's."""
import sys, os, json, re, numpy as np; from PIL import Image, ImageFilter; H = os.path.dirname(os.path.abspath(__file__))
for a in sys.argv[1:]:
    n, b = a.split(':'); im, bb = (Image.open(f'{H}/raw/{p}.png').convert('RGB').resize((1672, 941), Image.LANCZOS) for p in (f'pics/{n}', f'bare/{b}')); A, B = np.asarray(im, float), np.asarray(bb, float)
    room = np.zeros((941, 1672), bool)
    for x, y, w, h in json.load(open(f'{H}/raw/bare/{re.sub("-winter", "", b)}.json')): room[round(y)+3:round(y+h)-3, round(x)+3:round(x+w)-3] = 1
    sky = (B[..., 0] > 150) & (B[..., 2] > 150) & (B[..., 1] < .55*np.minimum(B[..., 0], B[..., 2])); sky = np.asarray(Image.fromarray(sky.astype('uint8')*255).filter(ImageFilter.MaxFilter(5))) > 0   # windows and openings stay the painter's land
    m = np.asarray(Image.fromarray(((room & ~sky)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)), float)[..., None]/255
    t = np.clip(np.median(A[room & ~sky], 0)/np.maximum(np.median(B[room & ~sky], 0), 1), .85, 1.15)   # the painter's light on the rooms, kept within 15%
    Image.fromarray(np.clip(A*(1-m)+B*t*m, 0, 255).astype('uint8')).save(f'{H}/raw/pics/{n}r.png'); print(n, 'rooms laid back', f'{(m>0).mean():.1%} of the picture', 'light', t.round(2))
