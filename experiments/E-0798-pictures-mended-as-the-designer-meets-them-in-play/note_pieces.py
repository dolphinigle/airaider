"""note_pieces.py: notice C (points 4466, 4484) for the game: the blank card as a patch of the title painting -> assets v6/start/note.webp and note.json (places on a page of 1920 x 1080)."""
import json, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage
X0, Y0, W, H = 1228, 216, 692, 388; at = (1600, 206, 1920, 520)
t = Image.open('raw/pics/title-final.png').convert('RGB').resize((3840, 2160), Image.LANCZOS); c = Image.open('raw/pics/continue-c-blank.png').convert('RGB').resize((W * 2, H * 2), Image.LANCZOS)
m = Image.new('L', c.size, 0); ImageDraw.Draw(m).rectangle([c.width * .57, 16, c.width, c.height * .745], fill=255); was = np.asarray(t.crop((X0 * 2, Y0 * 2, X0 * 2 + c.width, Y0 * 2 + c.height))).astype(float); new = np.asarray(c).astype(float); box = np.asarray(m) > 0
# only what really changed: the card, its frames and ribbon; the red board round it stays the painting's own, so there is no seam
d = ndimage.gaussian_filter(np.abs(new - was).max(2), 4) > 34; l, n = ndimage.label(ndimage.binary_closing(d & box, iterations=10)); z = np.bincount(l.ravel()); z[0] = 0; d = ndimage.binary_dilation(ndimage.binary_fill_holes(l == z.argmax()), iterations=5) & box
t.paste(c, (X0 * 2, Y0 * 2), Image.fromarray((ndimage.gaussian_filter(d.astype(float), 3) * 255).astype('u1')))
A = '/mnt/work/airaider/assets/v6/start/'; t.crop([v * 2 for v in at]).save(A + 'note.webp', quality=95, method=6)
R = lambda a, b, c, d: [round(X0 + W * a / 100, 1), round(Y0 + H * b / 100, 1), round(W * (c - a) / 100, 1), round(H * (d - b) / 100, 1)]
json.dump({'page': [1920, 1080], 'picture': [at[0], at[1], at[2] - at[0], at[3] - at[1]], 'flag': {'middle': R(78, 15.6, 78, 15.6)[:2], 'wide': round(255 * W / 1675, 1)}, 'name': {'box': R(63.5, 29.5, 92.5, 38.5), 'size': round(80 * W / 1675), 'ink': '#2a1a12'},
  'faces': [R(60.7, 40, 71.1, 61.2), R(72.8, 40, 83.3, 61.2), R(85.1, 40, 95.3, 61.2)], 'week': {'box': R(64, 62, 89, 71.5), 'size': round(86 * W / 1675), 'ink': '#f9e9c6'}}, open(A + 'note.json', 'w'), indent=1); print(open(A + 'note.json').read())
t.resize((1920, 1080), Image.LANCZOS).save('raw/pics/title-noted.png')
