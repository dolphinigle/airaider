"""Check that changing output resolution preserves the size of the painted hall on screen."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy.signal import correlate2d

def reduced(filename):
    return np.asarray(Image.open(filename).convert("L").resize((320,180),Image.BILINEAR),dtype=float)

a,b=map(reduced, sys.argv[1:])
scores=[]
# Distinct hall detail below the HUD and clear of the jobs card; allow small parallax drift.
for x,y in [(130,54),(178,69),(232,88),(92,131),(205,133),(270,135),(42,97)]:
    patch=a[y:y+22,x:x+23]
    patch=patch-patch.mean()
    search=b[y-10:y+32,x-10:x+33]
    ones=np.ones_like(patch)
    local_energy=correlate2d(search**2,ones,mode="valid")-correlate2d(search,ones,mode="valid")**2 / patch.size
    corr=correlate2d(search,patch,mode="valid")/np.maximum(1,np.sqrt(np.maximum(0,local_energy))*np.linalg.norm(patch))
    scores.append(round(float(corr.max()),2))
print("Local texture correlations:",scores)
if sum(s>.7 for s in scores)<4:
    raise SystemExit("Hall framing differs between the HD and 720p screenshots")
