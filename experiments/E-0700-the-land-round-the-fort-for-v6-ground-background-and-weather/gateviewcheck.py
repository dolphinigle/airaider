"""python3 gateviewcheck.py <still.png> <land> <season> <tier> [camera]   the Gate view built from the game's files and lands.json alone (a land in layers), against the page's still"""
import sys, json, numpy as np; from PIL import Image
A = '/mnt/work/airaider/assets/v6/'; still, land, season, tier, cam = *sys.argv[1:5], float((sys.argv[5:] or [0])[0]); J = json.load(open(A+'land/lands.json')); G = J['gate_view']; W, H = G['screen']; line = G['floor_ends'][tier]
C = Image.new('RGBA', (W, H)); S = J['lands'][land]['seasons'][season]
for n in ('far', 'middle', 'close', 'front'):
    if n not in S: continue
    i = Image.open(A+'land/'+S[n]).convert('RGBA'); z = G['size'][n]; k = i.width/2332/z   # picture pixels a screen unit
    x0 = W/2+z*(J['left']-W/2-cam*G['camera_share'][n]); y0 = line+z*(J['front_top']-G['land_line'])
    C.alpha_composite(i.transform((W, H), Image.AFFINE, (k, 0, -x0*k, 0, k, -y0*k), Image.BICUBIC))
g = Image.open(A+f'fort/rooms/gate-t{tier}.webp').convert('RGBA').resize((G['gate_width'], H)); L = Image.new('RGBA', (W, H)); L.paste(g, (round((W-G['gate_width'])/2-cam), 0)); land_a = np.asarray(C)[..., 3] > 250; hole = np.asarray(L)[..., 3] < 10; C.alpha_composite(L)
a = np.asarray(C.convert('L'), float); b = np.asarray(Image.open(still).convert('L').resize((W, H)), float); m = land_a & hole
def off(dx, dy): r = np.roll(a, (dy, dx), (0, 1)); return np.corrcoef(r[m], b[m])[0, 1]
R = {(dx, dy): off(dx, dy) for dx in range(-6, 7, 2) for dy in range(-6, 7, 2)}; best = max(R, key=R.get); print(land, season, 'tier', tier, 'cam', cam, 'best at', best, round(R[best], 3), '; as written', round(R[0, 0], 3))
