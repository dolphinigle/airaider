"""raw/stretch/*.png -> mock/play/i/sq-*.webp and mock/play/stretch.js (where each piece lies). Prints how far the pieces put together are from the real picture."""
import json, os, pathlib, numpy as np; from PIL import Image, ImageFilter, ImageDraw
H = pathlib.Path(__file__).resolve().parent; R = H.parent / 'raw/stretch'; I = H / 'play/i'; J = json.load(open(R / 'out.json')); P = {}
L = lambda n: np.asarray(Image.open(R / f'{n}.png').convert('RGB')).astype(float)
def full(n): Image.open(R / f'{n}.png').convert('RGB').save(I / f'sq-{n}.webp', quality=88, method=4)
def piece(n, rgb, a):  # cut to what is there
    ys, xs = np.where(a > .02); x, y, X, Y = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1; Image.fromarray(np.dstack([rgb, a * 255])[y:Y, x:X].clip(0, 255).astype('u1'), 'RGBA').save(I / f'sq-{n}.webp', quality=90, alpha_quality=95, method=4); P[n] = [x, y, X - x, Y - y]; return rgb, a
def over(base, p): return base * (1 - p[1][..., None]) + p[0] * p[1][..., None]
def diff(a, b, grow=5):  # where two pictures differ, holes filled, soft edge
    m = Image.fromarray(((np.abs(a - b).max(2) > 14) * 255).astype('u1')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21 - 2 * (grow // 2))); o = Image.new('L', (m.width + 2, m.height + 2), 0); o.paste(m, (1, 1)); ImageDraw.floodfill(o, (0, 0), 128); f = np.asarray(o)[1:-1, 1:-1] != 128
    return np.asarray(Image.fromarray((f * 255).astype('u1')).filter(ImageFilter.GaussianBlur(1.5))) / 255
def cellcut(n, src, c): x, y, w, h = [round(v) for v in c]; a = np.zeros(src.shape[:2]); a[y:y + h, x:x + w] = 1; return piece(n, src, a)
say = lambda n, a, b: print(n, 'off by', round(float(np.abs(a - b).mean()), 2), 'of 255; worst spot', round(float(np.asarray(Image.fromarray(np.abs(a - b).mean(2).astype('u1')).resize((96, 54), Image.BOX)).max())))
for n in ('roof-a', 'roof-an', 'roof-b', 'move-a', 'move-n', 'move-b', 'build-a', 'build-b', 'dig-a', 'dig-b'): full(n)
an, bn = L('roof-an'), L('roof-bn'); roofs = {}
for k in ('old', 'new'):
    for i in range(len(J['roof'][{'old': 'gone', 'new': 'come'}[k]])):
        w, b = L(f'roof-{k}{i}-w'), L(f'roof-{k}{i}-k'); a = (1 - (w - b).mean(2) / 255).clip(0, 1); a[a < .02] = 0; F, N = (L('roof-a'), an) if k == 'old' else (L('roof-b'), bn); seen = np.asarray(Image.fromarray(((np.abs(F - N).max(2) > 5) * 255).astype('u1')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1))) / 255; a = a * seen  # not where a taller part of the fort hides it
        roofs[k + str(i)] = piece(f'roof-{k}{i}', np.where(a[..., None] > .01, b / np.maximum(a, .01)[..., None], 0), a)
room = piece('roof-room', bn, diff(an, bn)); say('roof before', over(over(an, roofs['old0']), roofs['old1']), L('roof-a')); say('roof room', over(an, room), bn); say('roof after', over(over(bn, roofs['new0']), roofs['new1']), L('roof-b'))
C = J['move']['cell']; cellcut('move-room', L('move-a'), C['1,1']); say('move after', over(L('move-n'), cellcut('move-room2', L('move-b'), C['2,2'])), L('move-b'))
say('build after', over(L('build-a'), cellcut('build-room', L('build-b'), J['build']['cell']['2,1'])), L('build-b'))
a, b = L('dig-a'), L('dig-b'); m = diff(a, b); say('dig after', over(a, piece('dig-room', b, m)), b)
x, y, w, h = J['dig']['cell']['3,-1']; q = Image.new('L', (1920, 1080), 0); ImageDraw.Draw(q).rounded_rectangle((x - 46, y - 44, x + w + 46, y + h + 44), 40, fill=255); piece('dig-hole', b, np.asarray(q.filter(ImageFilter.GaussianBlur(9))) / 255)
json.dump(P, open(R / 'pieces.json', 'w')); (H / 'play/stretch.js').write_text('window.SQ=' + json.dumps({'p': P, 'move': C, 'build': J['build']['cell'], 'dig': J['dig']['cell'], 'roof': J['roof']['cell']}) + ';\n'); print(P)
