"""Round 3: the painted selector of raw/pics/pick.png as a drawer at the left edge, the board dark but for the picked note, the cards that cannot go dark -> raw/pics/drawer.png"""
import os, numpy as np; from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W = (1672, 941); F = lambda i: np.asarray(i).astype(float)
A = F(Image.open('../../docs/img/concept-art/screens/quest-1-selection.jpg').convert('RGB').resize(W, Image.LANCZOS)); B = F(Image.open('raw/pics/pick.png').convert('RGB').resize(W, Image.LANCZOS)); DARK = .34
def soft(box, r, blur): m = Image.new('L', W, 0); ImageDraw.Draw(m).rounded_rectangle(box, r, fill=255); return (F(m.filter(ImageFilter.GaussianBlur(blur))) / 255)[..., None]
n = soft((1354, 62, 1665, 297), 16, 5); n[:, :1346] = 0; o = A * DARK * (1 - n) + B * n # the picked note with its glow, from the painting
x0, x1, y0, y1 = 504, 1045, 56, 927; P = B[y0:y1, x0:x1].copy(); L = P.mean(2)
# the twelve cards: the paper gaps round them are light and even
def edge(v, i, s): # from a gap inwards, the first line that is no longer paper
    while v[i] > 168: i += s
    return i
k = 1672 / 2048; cards = []
for j in range(3):
    for i in range(4):
        cx, cy, w, h = (635 + i * 156 + 73) * k - x0, (167 + j * 296 + 142) * k - y0, 73 * k, 142 * k; c = L[int(cy - h * .8):int(cy + h * .8)].mean(0); r = L[:, int(cx - w * .7):int(cx + w * .7)].mean(1)
        S = lambda v, a: a - 5 + int(np.argmax(v[a - 5:a + 6])); xs = [edge(c, S(c, round(cx - w - 4)), 1), edge(c, S(c, round(cx + w + 4)), -1), edge(r, S(r, round(cy - h - 5)), 1), edge(r, S(r, round(cy + h + 5)), -1)]; cards.append(xs)
print([(b - a, d - c) for a, b, c, d in cards], [c[0] for c in cards[:4]], [c[2] for c in cards[::4]])
for q in (8, 9, 10, 11): cards[q][2:] = 567, 771 # the painter made these without a foot
for q in (3, 8, 9, 10, 11): # Rusk, Bram, Nia, Odo, Runa
    a, b, c, d = cards[q]; m = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(m).rounded_rectangle((a - 1, c - 1, b + 1, d + 1), 7, fill=255); m = (F(m.filter(ImageFilter.GaussianBlur(.8))) / 255)[..., None]; g = P.mean(2, keepdims=True); P = P * (1 - m) + (P * .6 + g * .4) * .46 * m
s = soft((-40, y0 - 2, x1 - x0 + 8, y1 + 6), 12, 14); o = o * (1 - s * .8); o[y0:y1, :x1 - x0] = P
# its paper has a thin dark rim at the top, right and bottom, as the battle items' panel
im = Image.fromarray(o.clip(0, 255).astype('uint8')); S = 4; r = Image.new('RGBA', (im.width * S, im.height * S)); d = ImageDraw.Draw(r); d.rounded_rectangle((-60 * S, (y0 - 3) * S, (x1 - x0 + 3) * S, (y1 + 3) * S), 9 * S, outline='#2a1a0e', width=6 * S); d.rounded_rectangle((-60 * S, (y0 - 2) * S, (x1 - x0 + 2) * S, (y1 + 2) * S), 8 * S, outline='#6b4a2a', width=3 * S); im.paste(r.resize(im.size, Image.LANCZOS), (0, 0), r.resize(im.size, Image.LANCZOS)); im.save('raw/pics/drawer.png')
