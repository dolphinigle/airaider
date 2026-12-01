"""E-0428 (point 838): where a cut stair flight's steps begin and end, so the game pins its bottom step to the lower walkway and its top
   tread to the upper one, and how many steps it has. The flights have no handrail (point 838), so the top of the solid shape is the top
   tread and each column's top edge traces the steps: every drop bigger than 1/80 of the height is one step.
   (Round 1's railed flights fooled every heuristic: the rail and its posts sit above the steps.)   python3 stairanchor.py <cut png>..."""
import sys, json
import numpy as np
from PIL import Image
def anchor(p):
    a = np.asarray(Image.open(p).convert('RGBA'))[..., 3] > 128; h, w = a.shape
    cols = [x for x in range(w) if a[:, x].any()]; topedge = np.array([np.where(a[:, x])[0].min() for x in cols])
    rows = np.where(a.any(1))[0]; top, bot = int(rows.min()), int(rows.max())
    steps = int((np.diff(topedge) < -max(3, h // 80)).sum()) + 1
    return {'top': round(top / h, 4), 'bot': round((bot + 1) / h, 4), 'w': w, 'h': h, 'steps': steps}
if __name__ == '__main__':
    print(json.dumps({p.split('/')[-1]: anchor(p) for p in sys.argv[1:]}))
