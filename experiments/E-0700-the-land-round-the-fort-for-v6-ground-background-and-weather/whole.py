"""The whole Taiga as one picture (round 19): python3 whole.py  -> raw/earth/whole-taiga.png, the liked layers put together on the full canvas (2332 x 977 units, 2172 x 910 px), and prompts/whole-taiga{1,2}.txt"""
import numpy as np, strips as S; from PIL import Image; O = '/mnt/work/airaider/airaider-splash/pages/fort-land/sky/'; h = 910; Y = np.linspace(0, 1, h)[:, None, None]; r = lambda y: round((y-S.Y0)*S.Z)
top, low = np.array([64, 140, 214.]), np.array([190, 222, 240.]); q = np.clip(Y*3, 0, 1); im = np.broadcast_to(top*(1-q)+low*q, (h, 2172, 3)).copy()
def lay(n):
    a = np.asarray(Image.open(O+f'tg-{n}.webp').convert('RGBA'), float); a = a[:h]; k = a.shape[0]; al = a[..., 3:]/255; im[:k] = im[:k]*(1-al)+a[..., :3]*al
m = np.asarray(Image.open(O+'tg-fold.webp').convert('RGBA'))[..., 3] > 128
lay('far'); w = r(283); im[w:] = (70, 120, 160); mir = im[:w][::-1]; lay('fold'); base = im.copy(); n = min(w, h-w); lake = np.zeros((h, 2172), bool); lake[w:w+n] = True; lake[:m.shape[0]] &= ~m[:h]; ref = base[:w][::-1][:n]; im[w:w+n] = np.where(lake[w:w+n, :, None], ref*.7+np.array([30, 80, 130])*.3, im[w:w+n]); lay('front')
Image.fromarray(im.clip(0, 255).astype('uint8')).save(f'{S.H}/raw/earth/whole-taiga.png')
T = """One finished picture of a taiga landscape: the world around the player's fort in a side-on fantasy game, before the fort is built. A wide view, 2.4 times as wide as high.

Image 1 gives the layout. Keep everything in its place and size: snowy mountains, the forest on the far shore, the lake, the meadow with birches and spruces, the narrow cart track with exactly its width, and the ground cut open below. Image 2 gives the look: its colours, light and style.

Paint it as one beautiful, unified landscape on a clear summer day. The far land is calm and soft in contrast; the meadow in front is the richest. Japanese mobile RPG anime background art, smooth digital colouring, clean lines, hard-edged cel shadows.

No fort, no buildings, nobody, no animals, no writing.
"""
[open(f'{S.H}/prompts/whole-taiga{v}.txt', 'w').write(T) for v in '12']; print(len(T.split()), 'words')
