"""Files the accepted woodcuts for the game: python3 file_woods.py -> assets v6/faction-woodcuts/<key>.webp (cut to the drawing, white ground: lay it on the paper with multiply) and middle.json (the open middle in parts of the picture: left, right, height from the top; and the ink of the name)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import frieze_on as fo
D = '/mnt/work/airaider/assets/v6/faction-woodcuts/'; os.makedirs(D, exist_ok=True); M = {}
for k in fo.INK:
    im, a, b, h = fo.cut(k); im.save(D + k + '.webp', quality=95, method=6); M[k] = dict(size=im.size, left=round(a, 3), right=round(b, 3), height=round(float(h), 3), ink=fo.INK[k])
json.dump(M, open(D + 'middle.json', 'w'), indent=1); print(M)
