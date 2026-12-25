"""Pictures for the reading page: raw/pics -> raw/page/<room>-T<n><take>.jpg.  python3 show.py"""
from PIL import Image; import pathlib
pathlib.Path('raw/page').mkdir(exist_ok=True)
for f in sorted(pathlib.Path('raw/pics').glob('t*-T*.png')): Image.open(f).resize((2560, 1440), Image.LANCZOS).save(f'raw/page/{f.stem}.jpg', quality=86)
