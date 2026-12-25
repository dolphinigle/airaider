"""Cuts the top strip off each tall drawing (3072x2048 -> 3072x1728): a log or beamed room draws its roof beams there whatever the words say, and no room shows a ceiling. No resizing.  python3 trim.py"""
from PIL import Image; import pathlib
for f in sorted(pathlib.Path('raw/pics/tall').glob('*.png')):
    im = Image.open(f).convert('RGB'); im.crop((0, im.height-1728, im.width, im.height)).save(f'raw/pics/{f.name}')
