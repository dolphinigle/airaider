"""The Gate as the stage where unknowns are opened: two guards at the sides, two cloaked strangers and a covered cage (E-0650's cut-outs) in the clear middle; and the same with one uncovered (celebrate).  -> raw/shown/rooms/gate-T3-{waiting,open}.jpg"""
import numpy as np, place as P; from PIL import Image, ImageDraw, ImageFilter
A = next(P.H.parent.glob('E-0650-*'))/'mock/art'; O = [('orc-man--polearm-1', 0), ('easterner-woman--single-weapon-2', 0)]
def put(im, f, x, y, h, flip=False):
    W, H = im.size; f = f.crop(f.getbbox()); s = h*H/f.height; f = f.resize((round(f.width*s), round(f.height*s)), Image.LANCZOS); f = f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f; X, Y = x*W, y*H
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); r = f.width*.4; ImageDraw.Draw(sh).ellipse([X-r, Y-r*.14, X+r, Y+r*.14], fill=(0, 0, 0, 95)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4))); im.alpha_composite(f, (max(0, round(X-f.width/2)), max(0, round(Y-f.height))))
art = lambda n: Image.open(A/n).convert('RGBA')
for name in ('waiting', 'open'):
    im = Image.open(P.RAW/'pics/rooms/gate-T3-W.png').convert('RGBA')
    put(im, P.frame(*O[0]), .20, .76, .45); put(im, P.frame(*O[1]), .81, .76, .45, True)
    put(im, art('f-cloak-athletics.webp'), .355, .85, .45)
    if name == 'waiting': put(im, art('cloak-4.webp'), .50, .86, .45)
    else: put(im, art('cloak-fly-4.webp'), .53, .47, .36); put(im, P.frame('wolfkin-woman--dual-wield-1', 7), .50, .86, .46)
    put(im, art('f-cage-melee.webp'), .65, .86, .46); im.convert('RGB').save(P.RAW/f'shown/rooms/gate-T3-{name}.jpg', quality=90); print(name)
