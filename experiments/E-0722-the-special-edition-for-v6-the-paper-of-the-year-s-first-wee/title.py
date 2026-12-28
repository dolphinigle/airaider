"""The front's large picture from the drawing without words, its title set as type (the painter wrote 'Fals') -> raw/pics/front-2m.png"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter; import glob
a = Image.open('raw/pics/front-2m.png').convert('RGB'); m = Image.open('raw/pics/marshal.png').convert('RGB'); X0, Y0, X1, Y1 = 442, 372, 962, 625; w, h = X1 - X0, Y1 - Y0
r = w / m.width; m = m.resize((w, round(m.height * r)), Image.LANCZOS); t = round((m.height - h) * .55); m = m.crop((0, t, w, t + h)); K = 4; L = Image.new('RGBA', (w * K, h * K)); d = ImageDraw.Draw(L)
f = ImageFont.truetype(glob.glob('../E-0715-*')[0] + '/raw/ref/mw.ttf', 37 * K); f.set_variation_by_axes([900]); d.text((12 * K, 4 * K), 'The Hollow Marshal Falls', font=f, fill='white', stroke_width=3 * K, stroke_fill='#120c08'); print('title', d.textlength('The Hollow Marshal Falls', font=f) / K, 'of', w)
m.paste(L.resize((w, h), Image.LANCZOS), (0, 0), L.resize((w, h), Image.LANCZOS)); a.paste(m, (X0, Y0)); a.save('raw/pics/front-2m.png')
