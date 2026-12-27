"""python3 lookdeep.py <front.webp> <deep.webp> ...   the land's own ground with the deep ground under it: the cheap look, and the join measured"""
import sys, numpy as np, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
def put(f, d): F = Image.open(f).convert('RGB').resize((1942, round(1942/Image.open(f).width*Image.open(f).height)), Image.LANCZOS); D = Image.open(d).convert('RGB').resize((1942, 809), Image.LANCZOS); y = round(852*1942/2332); B = Image.new('RGB', (1942, y+809)); B.paste(F, (0, 0)); B.paste(D, (0, y)); return B.crop((0, 620, 1942, y+809))
q = 'The ground of a side-on game, cut open: grass on top, earth and rock below it, 11 floors deep. Short answers. 1 Is there any horizontal line, change of style, size, sharpness or colour where a second picture was joined on? At what height in percent? 2 What does the ground show, top to bottom? 3 Is it calm enough to lie behind small rooms? 4 Any cave, tunnel, room, person, writing, or odd or too large thing? 5 Beauty, 1 to 10?'
if __name__ == '__main__':
    B = [put(sys.argv[1], d) for d in sys.argv[2:]]
    for d, b in zip(sys.argv[2:], B): a = np.asarray(b, float).mean(2); r = np.abs(np.diff(a, axis=0)).mean(1); print(d, 'row to row change near the join', [r[i-3:i+3].mean().round(1) for i in (60, 90, 110, 140, 190, 260, 400, 600)]); b.save(d.replace('.webp', '-look.jpg'), quality=90)
    with T(3) as x: [print('==', d, r[:1500], '\n') for d, r in zip(sys.argv[2:], x.map(lambda b: K.L.ask([b], q), B))]
