"""python3 scenecheck.py <painting> <still of the bare land, cam 0>   is the scene built from cut-outs still the painting? Mean difference by 40 rows and 200 columns (scene units); a patch over 45 behind the front means that something was lost there (the Marsh's reed belt, round 59). The still: LAND=<land> TG=1 node shots.mjs <page> <out> none:clear:0"""
import sys, numpy as np; from PIL import Image
S = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)[:925]; W = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((2332, 972), Image.LANCZOS)).astype(float)[47:972, 325:1997]; D = np.abs(S-W).mean(-1)
for y in range(80, 700, 40): v = [int(D[y:y+40, x:x+200].mean()) for x in range(0, 1672, 200)]; print(y, v, '  LOOK' if max(v) > 45 else '')
