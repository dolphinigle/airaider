#!/usr/bin/env python3
"""E-0463: cut the Embassy's three 2x2 tile sheets (raw/tiles-N.png) into public/img/tiles/embassy-<faction id or empty>.jpg at 325 px,
with E-0379's gutter finder (imported, not copied). Sheet 3's last two cells are second takes: to samples/ only. Prints each cell's box
and E-0379's check (no cut edge still a gutter line); writes samples/tiles-N-cuts.jpg overlays and samples/tiles-N.jpg."""
import glob, importlib.util, json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e0379', glob.glob(os.path.join(HERE, '..', 'E-0379-*', 'cut.py'))[0])
E = importlib.util.module_from_spec(spec); spec.loader.exec_module(E)
IMG, SAMPLES = os.path.join(HERE, '..', '..', 'v5', 'public', 'img', 'tiles'), os.path.join(HERE, 'samples')
SHEETS = {1: ['jarldom', 'kingdom', 'empire', 'isles'], 2: ['tribes', 'bazaar', 'woods', 'throne'], 3: ['horde', 'empty', 'horde#2', 'empty#2']}
os.makedirs(SAMPLES, exist_ok=True)
report = {}
for n, keys in SHEETS.items():
    png = os.path.join(HERE, 'raw', f'tiles-{n}.png')
    Image.open(png).convert('RGB').save(os.path.join(SAMPLES, f'tiles-{n}.jpg'), quality=85)
    outs = [os.path.join(SAMPLES, f'embassy-{k.replace("#", "-take")}.jpg') if '#' in k else os.path.join(IMG, f'embassy-{k}.jpg') for k in keys]
    report[f'tiles-{n}'] = E.cut_sheet(png, outs, 325, os.path.join(SAMPLES, f'tiles-{n}-cuts.jpg'))
print(json.dumps(report, indent=1, default=str)[:3000])
