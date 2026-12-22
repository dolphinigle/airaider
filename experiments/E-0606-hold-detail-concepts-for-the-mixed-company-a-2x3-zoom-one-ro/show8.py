# E-0606 detail 8: show a full-size layer picture (raw/pics/<id>.png, drawn on magenta) keyed by v5's live sprite key.
# Usage: python3 show8.py <id> [over]   writes raw/parts/<id>-keyed.png and samples/<id>.jpg (the keyed layer on a dark
# checker, so its cut edge shows); with `over`, also samples/<id>-over.jpg: the layer laid straight over the room image L3
# at the same 16:9 frame (for the room foreground and the facade, drawn in L3's own frame).
import sys, os, numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '../../v5/server/unitart'))
from magenta_key import key_sheet
pid = sys.argv[1]
rgb = np.array(Image.open(f'{here}/raw/pics/{pid}.png').convert('RGB'))
rgba, _ = key_sheet(rgb)
os.makedirs(f'{here}/raw/parts', exist_ok=True)
lay = Image.fromarray(rgba)
lay.save(f'{here}/raw/parts/{pid}-keyed.png')
h, w = rgb.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
chk = np.where(((yy // 32) + (xx // 32)) % 2 == 0, 40, 52).astype(np.uint8)
bg = Image.fromarray(np.dstack([chk + 4, chk, chk - 6]).astype(np.uint8)).convert('RGBA')
Image.alpha_composite(bg, lay).convert('RGB').save(f'{here}/samples/{pid}.jpg', quality=90)
if 'over' in sys.argv[2:]:
    room = Image.open(f'{here}/raw/pics/L3.png').convert('RGBA').resize((w, h), Image.LANCZOS)
    Image.alpha_composite(room, lay).convert('RGB').save(f'{here}/samples/{pid}-over.jpg', quality=90)
print(pid, w, h, 'opaque share', round(float((rgba[..., 3] > 128).mean()), 3))
