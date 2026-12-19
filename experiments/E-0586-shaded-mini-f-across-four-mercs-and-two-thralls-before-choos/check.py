"""Verify the demo cuts and measure idle silhouette overlap without a vision call."""
from pathlib import Path
from PIL import Image, ImageSequence
import numpy as np, hashlib,json
hashes=set()
for unit in ['01','03','04','05','06','07']:
    path=Path('raw/cuts')/(unit+'F')
    c=json.loads((path/'report.json').read_text())['checks']
    assert c['cells_found']==14 and not c.get('canvas_clip')
    ims={}
    for name in c['frames']:
        f=path/('u-'+name+'.webp')
        hashes.add(hashlib.sha256(f.read_bytes()).hexdigest())
        ims[name]=np.asarray(Image.open(f).getchannel('A'))>80
        assert ims[name].sum()>1000
    a,b=ims['idle'],ims['idle-b']
    print(unit, c['frames_pass'], round(100*(a&b).sum()/(a|b).sum(),1), (path/'uncropped.json').exists())
print(len(hashes),'distinct')
assert len(hashes)==84
im=Image.open('raw/boards/motion.gif')
print(im.size,im.n_frames,sum(f.info.get('duration',0) for f in ImageSequence.Iterator(im)))
