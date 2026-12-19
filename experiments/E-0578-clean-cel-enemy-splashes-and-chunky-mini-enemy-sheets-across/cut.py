"""Use the game key and enemy cell masks at the returned pixel dimensions."""
import hashlib
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image

v5 = Path(__file__).resolve().parents[2]/'v5'
sys.path.insert(0,str(v5/'server/unitart'))
from magenta_key import key_sheet

spec = importlib.util.spec_from_file_location('foe',v5/'scripts/cut-foe-sheets.py')
foe = importlib.util.module_from_spec(spec)
spec.loader.exec_module(foe)
ua = foe.load_ua()
rows,cols = foe.V76_ROWS,foe.V76_COLS
seen = set()
for n in range(1,7):
    splash = Image.open(f'raw/pics/{n}.png')
    assert splash.width == splash.height and splash.convert('RGBA').getchannel('A').getextrema()==(255,255)
    source = Image.open(f'raw/sheets/{n}.png')
    rgba,info = key_sheet(np.asarray(source.convert("RGB")))
    foe.V76_ROWS = [tuple(round(v*source.height/1008) for v in band) for band in rows]
    foe.V76_COLS = [tuple(round(v*source.width/1280) for v in band) for band in cols]
    cells,_,lines,_,border,ln,al = foe.cells_v76(ua,rgba)
    dest=Path(f'raw/cuts/{n}')
    dest.mkdir(exist_ok=True,parents=True)
    print(n,source.size, 'lines',sum(l['drawn'] is not None for l in lines), 'of',len(lines), 'border',border,flush=True)
    assert len(cells)==10 and all(l['drawn'] is not None for l in lines)
    for j,(x,y,r,b) in enumerate(cells,1):
        crop=rgba[y:b,x:r].copy()
        fig=foe.figure_v76(ua,ln[y:b,x:r],al[y:b,x:r],(y>0,b<source.height,x>0,r<source.width),crop)
        edges=ua.edges(fig)
        if not ua.ok(edges): print('Check edges',n,j,edges)
        crop[~fig]=0
        im=Image.fromarray(crop)
        assert im.getbbox() and fig.sum()>1000
        im=im.crop(im.getbbox())
        seen.add(hashlib.sha256(im.tobytes()).hexdigest())
        im.save(dest/f'{j}.png')
assert len(seen)==60
print('Verified 60 distinct, nonempty frames')
