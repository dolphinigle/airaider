"""merge3.py: the merc's comment (front-3, raid-2) goes back onto the pictures it was made from, only the changed place -> raw/pics/<id>m.png"""
from PIL import Image, ImageFilter, ImageDraw
for n, on, box in (('front-3', 'front-2m', (424, 634, 1224, 941)), ('raid-2', 'raid-1m', (424, 287, 1224, 941))):
    a = Image.open(f'raw/pics/{on}.png').convert('RGB'); b = Image.open(f'raw/pics/{n}.png').convert('RGB'); m = Image.new('L', a.size, 0); ImageDraw.Draw(m).rectangle(box, fill=255)
    a.paste(b, (0, 0), m.filter(ImageFilter.GaussianBlur(2))); a.save(f'raw/pics/{n}m.png'); a.crop((400, 270, 1240, 941)).resize((1680, 1342)).save(f'raw/pics/{n}m-mid.png')
