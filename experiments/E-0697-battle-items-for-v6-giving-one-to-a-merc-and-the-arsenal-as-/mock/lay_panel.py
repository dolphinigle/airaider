"""Mira's stat boxes, which the painter left out: seat 2's own two laid into seat 3 -> raw/pics/panel-final.png"""
from PIL import Image, ImageDraw, ImageFilter
im = Image.open('raw/pics/panel.png').convert('RGB'); f = 1672 / 2048; o = im.copy()
for b, x in (((776, 833, 877, 889), 440), ((966, 833, 1049, 889), 556)):
    b = tuple(round(v * f) for v in b); c = o.crop(b); m = Image.new('L', c.size, 0); ImageDraw.Draw(m).rounded_rectangle((2, 2, c.width - 3, c.height - 3), 4, fill=255); im.paste(c, (x if x < 500 else x - 26, b[1]), m.filter(ImageFilter.GaussianBlur(1)))
im.save('raw/pics/panel-final.png'); im.crop((410, 505, 900, 750)).resize((1470, 735), 3).save('/home/irvan/.claude/jobs/e651984a/tmp/pan/final_seats.png')
