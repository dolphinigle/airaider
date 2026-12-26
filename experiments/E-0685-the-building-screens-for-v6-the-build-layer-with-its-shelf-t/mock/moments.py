"""Eight moments of each animation on one sheet (raw/moments/<id>.png), and how far the first and the last are from the real fort"""
import numpy as np, pathlib; from PIL import Image; R = pathlib.Path(__file__).resolve().parent.parent / 'raw'
for k in ('roof', 'move', 'build', 'dig'):
    F = [Image.open(R / f'moments/{k}-{i}.png').convert('RGB').crop((0, 0, 1920, 1080)) for i in range(1, 9)]; s = Image.new('RGB', (4 * 640, 2 * 360)); [s.paste(f.resize((636, 356)), (i % 4 * 640, i // 4 * 360)) for i, f in enumerate(F)]; s.save(R / f'moments/{k}.png')
    for i, n in ((0, 'a'), (7, 'b')): d = np.abs(np.asarray(F[i]).astype(float) - np.asarray(Image.open(R / f'stretch/{k}-{n}.png').convert('RGB'))); print(k, n, 'off by %.2f' % d.mean(), 'worst spot %d' % np.asarray(Image.fromarray(d.mean(2).astype('u1')).resize((96, 54), Image.BOX)).max())
