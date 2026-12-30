"""The demo's pictures: what one read marked, drawn on the sprite. shot(u, cell, way, read) -> PIL picture"""
from measure import *; from PIL import Image, ImageDraw, ImageFont
TT = next(p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',) if os.path.exists(p))
BODY = ('head', 'mouth', 'neck', 'chest', 'waist', 'shoulderL', 'shoulderR', 'footL', 'footR')
def shot(u, c, w, n=1, tall=620):
    fr = load(u)[0]; im = fr[c]['im']; f = read.build(u, f'-{w}{n}', fr)['frames'][c]; z = tall / im.height; m = 46; b = Image.new('RGB', (round(im.width * z) + 2 * m, tall + 2 * m), '#8d8a84'); i2 = im.resize((round(im.width * z), tall), Image.LANCZOS); b.paste(i2, (m, m), i2); d = ImageDraw.Draw(b); xy = lambda p: (m + p[0] * z, m + p[1] * z); fo = ImageFont.truetype(TT, 17)
    def dot(p, col, t='', r=7): x, y = xy(p); d.ellipse((x - r, y - r, x + r, y + r), fill=col, outline='black', width=2); t and d.text((min(x + r + 4, b.width - 8 - d.textlength(t, font=fo)), y - 10), t, font=fo, fill='white', stroke_width=3, stroke_fill='black')
    for e in f['effects']: x, y = xy(e['at']); W, HH = e['w'] * z / 2, e['h'] * z / 2; d.rectangle((x - W, y - HH, x + W, y + HH), outline='#ff4fd8', width=4); d.text((max(4, x - W + 5), max(2, y - HH + 3)), e['kind'], font=fo, fill='#ffd0f5', stroke_width=3, stroke_fill='black')
    for p in BODY:
        if p in f['points']: dot(f['points'][p], '#ffd84a', '', 6)
    for p, t in (('handL', 'hand L'), ('handR', 'hand R')):
        if p in f['points']: dot(f['points'][p], '#ff9d2e', t)
    for i in f['items']:
        e = i.get(F.END.get(i.get('shape'))); g = i.get('grip')
        if e and g: d.line((*xy(g), *xy(e)), fill='#35d6ff', width=5)
        if e: dot(e, '#35d6ff', 'end of the ' + ('first' if i['slot'] == 'main' else 'second') + ' thing')
    if f.get('contact'): dot(f['contact']['at'], '#ff3b3b', 'hits here: ' + f['contact']['flies'], 9)
    return b
