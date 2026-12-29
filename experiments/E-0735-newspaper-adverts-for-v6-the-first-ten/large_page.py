"""large_page.py on KEY OUT.jpg: the accepted page with a new picture in the mill's place (its frame there is x 434 to 1220, y 281 to 816)
large_page.py pair KEY OUT.png: the accepted mill and the new picture side by side at the page's size, for the check"""
import sys
from PIL import Image, ImageOps
import large_measure as M
CREAM, SLOT = (250, 229, 195), (434, 281, 1220, 816)
def picture(k, w, h):
    im = Image.open(f'raw/large/{k}.webp').convert('RGBA'); f = 3; inner = ImageOps.fit(im.crop((f, f, im.width - f, im.height - f)), (w - 2, h - 2), Image.LANCZOS) # its own frame is drawn again after the cut to the page's shape
    out = Image.new('RGBA', (w, h), (0x3c, 0x1e, 0x08, 255)); out.paste(CREAM, (1, 1, w - 1, h - 1)); out.alpha_composite(inner, (1, 1)); return out.convert('RGB')
def on(k):
    p = Image.open(M.PAPER3).convert('RGB'); l, t, r, b = SLOT; p.paste(picture(k, r - l, b - t), (l, t)); return p
if __name__ == '__main__':
    what, k, out = sys.argv[1:]
    if what == 'on': on(k).save(out, quality=93)
    else:
        l, t, r, b = SLOT; w, h = r - l, b - t; s = Image.new('RGB', (2 * w + 30, h), CREAM); s.paste(Image.open(M.PAPER3).convert('RGB').crop(SLOT), (0, 0)); s.paste(picture(k, w, h), (w + 30, 0)); s.save(out)
