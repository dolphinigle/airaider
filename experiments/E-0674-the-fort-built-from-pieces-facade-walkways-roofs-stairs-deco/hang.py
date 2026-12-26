"""Where a roof's timber foot ends and what hangs below it (page units, 0 = the top of the room): python3 hang.py"""
import json, os, numpy as np; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(H+'/raw/kit/crowns.json')); K = json.load(open(H+'/raw/kit/kit3.json'))
def name(i, g): t = i[:3] if i[0] == 't' else ''; j = i[len(t):]; return t+{'c': 'crown', 'l': 'slope', 'v': 'vale'}[j[0]]+f"-{g['n']}"+('b' if i[-1] == 'b' else '')
def beam(n, g):   # the last row under the foot that is still whole from wall to wall
    a = np.asarray(Image.open(f'{H}/raw/page/k/{n}.webp').convert('RGBA'))[..., 3] > 128; w, h, ax, ay = K[n]; z = a.shape[1]/w; x0, x1 = round((ax+60)*z), round((ax+g['n']*1440-60)*z); r = [a[min(a.shape[0]-1, round((ay+y)*z)), x0:x1].mean() if (ay+y)*z < a.shape[0] else 0 for y in range(30, 330, 4)]; return r, z
if __name__ == '__main__':
    for i, g in T.items():
        n = name(i, g); r, z = beam(n, g); f = lambda t: 30+4*next((k for k, v in enumerate(r) if v < t), len(r)); print(f'{n:13} whole to {f(.985)}, 95% to {f(.95)}, 80% to {f(.8)}, half to {f(.5)}, ends {f(.01)}   ', ' '.join(f'{v:.2f}' for v in r[8:44:3]))
