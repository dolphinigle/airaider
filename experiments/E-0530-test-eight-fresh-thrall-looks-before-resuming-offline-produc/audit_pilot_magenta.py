"""Count retained-key pixels and probe the frozen keyer without writing any image."""

import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

run = Path(sys.argv[1])
sys.path.insert(0, str(run / 'runtime/v5/server/unitart'))
import magenta_key as key

roles = 'attack celebrate hurt idle idle-b leisure rest rest-b serious walk walk-b windup work work-b'.split()
root = run / 'work/thrall'
output = Path(sys.argv[2])
target = root / 'catkin-woman/thrall-cooking-5'

def pixels(path):
    with Image.open(path) as image:
        return np.asarray(image.convert('RGBA'))

def components(mask):
    labels, _ = ndimage.label(mask, np.ones((3, 3)))
    return sorted([int(n) for n in np.bincount(labels.ravel())[1:]], reverse=True)

def counts(im):
    opaque = im[...,3] >= 250
    mag = key.magleft(im)
    strong = opaque & mag
    hsv = opaque & key.is_mag(im[..., :3])
    return {'magleft': int(mag.sum()), 'opaque_magleft': int(strong.sum()),
            'opaque_hue': int(hsv.sum()), 'hue_components': components(hsv)[:6]}

exports = []
for look in sorted(root.glob('*/*')):
    for role in roles:
        path = look / f'u-{role}.webp'
        if path.is_file():
            exports.append({'id': str(look.relative_to(root)), 'role': role, **counts(pixels(path))})
print('looks, exports', len(set(r['id'] for r in exports)), len(exports), flush=True)
print('magleft nonzero', [r for r in exports if r['magleft']], flush=True)
print('hue top', sorted(exports,key=lambda row:row['opaque_hue'],reverse=True)[:8], flush=True)

sheet = pixels(target/'sheet.png')[...,:3]
report = json.loads((target/'sprite-cut-report.json').read_text())
x0,y0,x1,y1 = report['checks']['frames']['leisure']['cell']
rgba, info, _ = key.key(sheet)
region = rgba[y0:y1,x0:x1]
skipped = [s for s in info['skipped'] if x0 <= s['bbox'][0] < x1 and y0 <= s['bbox'][1] < y1]
ext = {**counts(region), 'skipped_native_leisure': skipped}
print('native',ext, flush=True)

# Deliberate scratch-only probe: raise the global limit in memory and quantify collateral.
key.MAXPOCKET = 600
new, new_info, _ = key.key(sheet)
delta = (new != rgba).any(axis=2)
target_cell = np.zeros(delta.shape, dtype=bool)
target_cell[y0:y1, x0:x1] = True
ext['raise_limit_probe'] = {'changed_total':int(delta.sum()),'outside_target_cell':int((delta & ~target_cell).sum()),
                            'target_after':counts(new[y0:y1,x0:x1]),
                            'now_accepted_native_leisure':[s for s in new_info['regions'] if x0 <= s['bbox'][0] < x1 and y0 <= s['bbox'][1] < y1]}
print('cap probe',ext['raise_limit_probe'],flush=True)
output.write_text(json.dumps({'exports':exports,'target':ext},indent=2)+'\n')
