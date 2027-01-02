"""join.py: the finished bars into the assets: v6/quest-ui/boss/<key>.webp (1400 wide), bars.json {key: {size, slot, name, ink}} (slot and name: left, top, right, bottom as shares of the picture)."""
import json, glob, os; from PIL import Image; from bars import BARS
A = '/mnt/work/airaider/assets/v6/quest-ui/boss/'; os.makedirs(A, exist_ok=True); all_ = {}
for f in sorted(glob.glob('raw/cut/part-*.json')): all_.update(json.load(open(f)))
assert set(all_) == set(BARS), set(BARS) ^ set(all_)
for k in BARS:
    im = Image.open(f'raw/cut/{k}.webp'); im.save(f'{A}{k}.webp', quality=95, method=6, exact=True); all_[k] = {'size': list(im.size), **all_[k]}
json.dump({k: all_[k] for k in BARS}, open(A + 'bars.json', 'w'), indent=1); print(len(all_), 'bars,', sum(os.path.getsize(f) for f in glob.glob(A + '*')) // 1024, 'KB')
