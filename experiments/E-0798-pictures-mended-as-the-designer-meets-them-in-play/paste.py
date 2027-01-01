#!/usr/bin/env python3
"""E-0798: lays the mended part of a splash over the sheet it comes from, and nothing else of it. paste.py <group>/<who> <mended picture>
The sheet before goes to replaced/E-0798; then v6/tools/media/cut_people.py <who> cuts the pictures of the game anew."""
import os, shutil, sys
import numpy as np
from PIL import Image, ImageFilter
SPLASH = '/mnt/work/airaider/airaider-splash-v6'
who, mended = sys.argv[1:]
cut = Image.open(f'/mnt/work/airaider/media/people/{who}/splash.webp').convert('RGB')
new = Image.open(mended).convert('RGB').resize(cut.size, Image.LANCZOS)
grey = [np.array(p.convert('L').filter(ImageFilter.GaussianBlur(3))).astype(float) for p in (cut, new)]
far = Image.fromarray((255 * (np.abs(grey[0] - grey[1]) > 14)).astype('uint8'))
mask = far.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(7))
print('changed', round(float((np.array(mask) > 128).mean()) * 100, 1), '% of the splash, in', mask.point(lambda v: 255 * (v > 128)).getbbox())
back = f'{SPLASH}/replaced/E-0798/{who.replace("/", "--")}'; os.makedirs(back, exist_ok=True)
for folder, kind in [('pics', 'png'), ('pics', 'webp'), ('keyed', 'webp')]:
    path = f'{SPLASH}/{folder}/{who}.{kind}'
    if not os.path.exists(path): continue
    sheet = Image.open(path); sheet.load(); old = f'{back}/{folder}.{kind}'
    if not os.path.exists(old): shutil.copy2(path, old)
    there = sheet.convert('RGB').crop((0, 0, *cut.size)); off = np.abs(np.array(there).astype(int) - np.array(cut).astype(int)).mean()
    assert off < 4, f'{path}: the splash does not lie at its upper left ({off:.1f})'
    sheet.paste(Image.composite(new, there, mask).convert(sheet.mode), (0, 0))
    # Never into the file itself: some are shared with another folder.
    sheet.save(path + '.new', format=kind, **({'quality': 95, 'method': 6, 'exact': True} if kind == 'webp' else {})); os.replace(path + '.new', path); print(path)
