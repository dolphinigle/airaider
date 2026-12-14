"""E-0528 part A: a re-key variant (not the game's code): Grok's flat background is not #FF00FF, so first move the colours near the
border's own background colour onto pure magenta, then the game's key (magenta_key.key_sheet). Writes <run>/splash-rekey.png.
  python3 rekey.py <run> ..."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
from magenta_key import key_sheet
from measure import measure

def border_bg(rgb):
    ring = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    return np.median(ring, 0)

def normalise(rgb):
    rgb = rgb.astype(float); kb = border_bg(rgb); M = np.array([255.0, 0, 255])
    d = np.sqrt(((rgb - kb) ** 2).sum(-1))
    w = np.clip(1 - (d - 25) / 90, 0, 1)[..., None]   # full shift within 25 of the bg, none beyond 115
    return np.clip(rgb + (M - kb) * w, 0, 255).astype(np.uint8), kb

for run in sys.argv[1:]:
    im = Image.open(os.path.join(run, 'splash.png.raw')).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    n, kb = normalise(np.asarray(im))
    rgba, info = key_sheet(n)
    out = os.path.join(run, 'splash-rekey.png'); Image.fromarray(rgba, 'RGBA').save(out)
    print(run.split('/')[-1], 'bg', [round(x) for x in kb], json.dumps(measure(out)))
