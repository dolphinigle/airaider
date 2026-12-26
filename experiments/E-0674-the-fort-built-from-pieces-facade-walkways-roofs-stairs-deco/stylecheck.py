"""One room in every style, big and as small as in the whole fort's view: python3 stylecheck.py <room> [folder]"""
import sys, glob, numpy as np, look as L; from PIL import Image, ImageDraw; import styles as T; from concurrent.futures import ThreadPoolExecutor
def num(im): im = im.convert('RGB').resize((160, 90), Image.LANCZOS); a = np.asarray(im).astype(float); h = np.asarray(im.convert('HSV')).astype(float); g = a.mean(-1); up = g[:45]; return f'wall light {np.median(up):.0f}, spread {g.std():.0f}, brown share {100*((h[..., 0] < 32) & (h[..., 1] > 60)).mean():.0f}%'
if __name__ == '__main__':
    r = sys.argv[1]; d = sys.argv[2] if len(sys.argv) > 2 else 'st'; F = {'now': f'{L.H}/raw/page/o/{r}.webp', **{s: f'{L.H}/raw/pics/{d}/{s}-{r}.png' for s in T.STYLES}}; I = {s: Image.open(f).convert('RGB') for s, f in F.items()}
    for s, im in I.items(): print(f'{s:8}', im.size, num(im))
    sh = Image.new('RGB', (3*520, 2*320), 'white'); sm = Image.new('RGB', (3*520, 2*320), 'white')
    for k, (s, im) in enumerate(I.items()):
        x, y = k % 3*520, k//3*320; t = im.resize((500, round(500*im.height/im.width)), Image.LANCZOS); sh.paste(t, (x, y)); ImageDraw.Draw(sh).text((x+4, y+290), f'{k+1} {s}', fill='black', font_size=24); q = im.resize((160, round(160*im.height/im.width)), Image.LANCZOS).resize(t.size, Image.BICUBIC); sm.paste(q, (x, y)); ImageDraw.Draw(sm).text((x+4, y+290), f'{k+1}', fill='black', font_size=24)
    Q = ['One room of a medieval fantasy game drawn in six styles, numbered. For each number, one line: is it in the style its name says (now, bold, woodcut, gouache, chunky, film), is it handsome, and is it cluttered or clear? Then rank all six by beauty.', 'The same room in six versions, each shown as small as it is when a whole building is in view, then enlarged. For each number: can you tell at once what the room is; is there a clear light-and-dark shape or a mush? Rank all six by how well they read small.']
    with ThreadPoolExecutor(2) as x: [print('=====\n' + a) for a in x.map(lambda j: L.ask([j[0]], j[1]), zip((sh, sm), Q))]
