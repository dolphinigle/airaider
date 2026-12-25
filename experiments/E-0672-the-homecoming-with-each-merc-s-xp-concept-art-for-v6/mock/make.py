"""The homecoming's merc cards on the accepted picture -> mock/home.html (a: the cards beside the squad, under the prizes; b: a card over each merc, no prizes yet)"""
import base64, io, os, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.realpath(H + '/../../..'); C = R + '/docs/img/concept-art/'
def uri(im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
q = Image.open(C + 'loot/quest-end.jpg').convert('RGB'); W, Hh = q.size; g = Image.open(C + 'hold/rooms/gate-T3.jpg').convert('RGB')
paper = re.search(r'--paper:(url\([^)]*\))', open([R + '/experiments/' + d for d in os.listdir(R + '/experiments') if d.startswith('E-0669')][0] + '/mock/play/unit.css').read())[1]
P = [('Maren', 'merc-uncommon', (.065, .515, .165), 'held'), ('Tamsin', 'merc-rare', (.225, .535, .315), ''), ('Hesk', 'merc-common-half', (.35, .55, .45), 'up')]
def card(p):
    n, s, (x, y, x2), st = p; w = int((x2 - x) * W); f = uri(q.crop((int(x * W), int(y * Hh), int(x * W) + w, int(y * Hh) + w)).resize((220, 220))); k = uri(Image.open(f'{C}merc/strips/{s}.webp').convert('RGBA'))
    lock = '<svg viewBox="0 0 24 24"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#3c2d1e" stroke-width="2.600"/><rect x="4.500" y="10.500" width="15" height="11" rx="2.200" fill="#b3261a" stroke="#3c2d1e" stroke-width="1.600"/><circle cx="12" cy="15.500" r="1.700" fill="#3c2d1e"/></svg>'
    face = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500" fill="#e6b05a" stroke="#2f2015" stroke-width="1.300"/><circle cx="8.500" cy="9.800" r="1.400" fill="#2f2015"/><circle cx="15.500" cy="9.800" r="1.400" fill="#2f2015"/><path d="M7.500 16.500q4.500-3 9 0" fill="none" stroke="#2f2015" stroke-width="1.800" stroke-linecap="round"/></svg>'
    r = {'held': f'<em class="no">{lock}{face}29 / 32</em>', 'up': '<em class="lv">Level 9</em>', '': '<em class="xp">+38</em>'}[st]
    return f'<div class="c {st}"><i class="s" style="background-image:url({k})"></i><span class="f"><img src="{f}"><b>{9 if st == "up" else 8}</b></span><div><p><strong>{n}</strong>{r}</p><div class="b"><u style="width:{dict(held=100, up=22).get(st, 64)}%"></u>{"" if st else "<u class=n style=left:46%;width:18%></u>"}</div></div></div>'
css = '''@font-face{font-family:Sp;src:url(spectral.woff2);font-weight:200 900}*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;overflow:hidden;position:relative;font:800 32px/1 Sp,Georgia,serif;color:#2f2015;font-variant-numeric:lining-nums}#bg{position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover}
.c{position:absolute;width:560px;height:104px;display:grid;grid-template-columns:20px 88px 1fr;gap:0 16px;align-items:center;padding:8px 20px 8px 0;background:PAPER;border:2px solid #6d5231;border-radius:10px;overflow:hidden;box-shadow:0 5px 16px #000a}.s{align-self:stretch;margin:-8px 0;background-size:20px auto;background-repeat:repeat-y}.f{position:relative;width:88px;height:88px;border:3px solid #6d5231;border-radius:11px;overflow:hidden}.f img{width:100%;height:100%;display:block}.f b{position:absolute;left:0;top:0;padding:1px 8px 4px;background:#1b110bf2;color:#fbf3df;font-size:24px;border-radius:0 0 9px 0}
p{display:flex;align-items:center;gap:8px;height:42px}strong{font-size:34px}em{font-style:normal;margin-left:auto;display:flex;align-items:center;gap:7px;font-size:32px}svg{width:34px;height:34px}.xp{color:#7a4a00}.no{color:#9a1c12}.lv{color:#fff8e2;background:#a5690c;border-radius:9px;padding:4px 16px 8px}.b{position:relative;height:20px;margin-top:7px;border-radius:10px;background:#3a2a1c33;box-shadow:0 0 0 2px #5b432b;overflow:hidden}.b u{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#e0a93c,#b5760f)}.b .n{background:linear-gradient(#ffe08a,#f0b832)}.held .b u{background:linear-gradient(#a8977c,#7d6a52)}.c.up{border-color:#d99a24;box-shadow:0 0 0 3px #f6cf6a,0 0 34px 8px #ffcf5a}'''.replace('PAPER', paper + ' center/cover')
page = lambda bg, pos: f'<!DOCTYPE html><meta charset="utf-8"><style>{css}</style><img id="bg" src="{uri(bg, 90)}">' + ''.join(card(p).replace('class="c', f'style="left:{x}px;top:{y}px" class="c', 1) for p, (x, y) in zip(P, pos))
open(H + '/a.html', 'w').write(page(q, [(930, 640), (930, 758), (930, 876)])); open(H + '/b.html', 'w').write(page(g, [(70, 330), (680, 330), (1290, 330)]))
# round 2: one screen, the cards in a row over the prizes, the squad evenly apart, the rightmost turned to the others -> c.html
from PIL import ImageDraw, ImageFilter, ImageEnhance, ImageOps
def cut(x, y, x2, y2, feather=14):
    im = q.crop((int(x * W), int(y * Hh), int(x2 * W), int(y2 * Hh))); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle((feather, feather, im.width - feather, im.height - feather), fill=255); return im, m.filter(ImageFilter.GaussianBlur(feather / 2))
c = ImageEnhance.Brightness(ImageOps.fit(g, (W, Hh))).enhance(.72)
def put(box, cx, dy=0, flip=False, f=14):
    im, m = cut(*box, f); im, m = (ImageOps.mirror(im), ImageOps.mirror(m)) if flip else (im, m); c.paste(im, (int(cx * W - im.width / 2), int((box[1] + dy) * Hh)), m)
put((.05, .51, .212, .955), .15, .015); put((.208, .505, .318, .945), .47, .02); put((.325, .54, .485, .955), .79, .015, True)
put((.09, .415, .25, .51), .15, .015, f=4)
for b in ((.262, .175, .422, .54), (.433, .16, .596, .56), (.608, .155, .793, .56)): put(b, (b[0] + b[2]) / 2 - .057, -.018, f=5)
btn, m = cut(.785, .868, .977, .962, 3); s = (int(btn.width * .62), int(btn.height * .62)); c.paste(btn.resize(s), (W - s[0] - 30, Hh - s[1] - 26), m.resize(s))
open(H + '/c.html', 'w').write(page(c, [(30, 28), (680, 28), (1330, 28)]))
