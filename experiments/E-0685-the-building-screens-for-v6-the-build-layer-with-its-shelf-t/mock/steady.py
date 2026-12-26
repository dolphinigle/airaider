"""Does the view stay still from frame to frame? python3 mock/steady.py <id> <top|bottom|all>: size and shift (px) that lay each frame's calm part best on frame 1, and how alike they are then. --fix moves the frames back."""
import sys, pathlib, numpy as np; from PIL import Image, ImageFilter; H = pathlib.Path(__file__).resolve().parent; k, part = sys.argv[1], sys.argv[2]
P = [H / f'play/i/an-{k}-{i}.webp' for i in range(1, 7)]; I = [Image.open(p).convert('RGB') for p in P]; w, h = I[0].size; cut = {'top': slice(0, h // 2), 'bottom': slice(h * 3 // 5, h), 'all': slice(0, h)}[part]
def hp(im): g = im.convert('L').filter(ImageFilter.GaussianBlur(1.2)); a = np.asarray(g, float) - np.asarray(g.filter(ImageFilter.GaussianBlur(8)), float); return a[cut]
def put(im, s, dx=0, dy=0): return im.transform((w, h), Image.AFFINE, (1 / s, 0, w / 2 * (1 - 1 / s) - dx / s, 0, 1 / s, h / 2 * (1 - 1 / s) - dy / s), Image.BICUBIC)
A = hp(I[0]); win = np.outer(np.hanning(A.shape[0]), np.hanning(w)); FA = np.fft.rfft2(A * win)
for i, im in enumerate(I[1:], 2):
    best = (-1,)
    for s in np.arange(.94, 1.065, .01):
        B = hp(put(im, s)); r = np.fft.irfft2(FA * np.conj(np.fft.rfft2(B * win)), A.shape); y, x = np.unravel_index(r.argmax(), r.shape); y -= A.shape[0] * (y > A.shape[0] // 2); x -= w * (x > w // 2)
        C = np.roll(B, (y, x), (0, 1)); c = float(np.corrcoef(A[20:-20, 20:-20].ravel(), C[20:-20, 20:-20].ravel())[0, 1])
        if c > best[0]: best = (c, round(float(s), 2), int(x), int(y))
    print(k, i, 'alike %.2f size %.2f shift %d %d' % best)
    if '--fix' in sys.argv and best[0] > .3: I[i - 1] = put(im, *best[1:])
if '--fix' in sys.argv:
    for p, im in zip(P, I): im.crop((8, 8, w - 8, h - 8)).save(p, quality=92)
