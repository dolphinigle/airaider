"""details.py crop|merge: small details redrawn and laid back (the way of E-0798 title_take5.py). Each: picture, its place (left top right bottom, fractions), the box that may change, the words."""
import sys, pathlib, numpy as np; from PIL import Image; from scipy import ndimage
H = pathlib.Path(__file__).resolve().parent; T = next(H.parent.glob('E-0798*')) / 'raw/pics/title-final.png'; LOGO = H / 'raw/final/logo-with-characters.png'
KEEP = 'Edit the attached picture. It is a detail, enlarged, of a coloured woodcut. Keep everything exactly where it is: the framing, every person, face, pose, tool, beam, wall, lamp, the thick dark woodcut lines and the colours. Change only this: %s Nothing else changes. No letters.\n'
FLAG = 'the blue %s with the white bird goes away, with its pole, cord or nails if it has any of its own. Where it was, what lies behind it simply goes on: %s, calm and plain, in the same hand.'
D = {
 'flag-tower': (T, (.60, 0, .80, .22), (.655, .005, .778, .145), FLAG % ('pennant on the tower', 'sky, mountain and the tower\'s own roof or battlement')),
 'flag-hall': (T, (.20, .26, .40, .48), (.258, .302, .332, .446), FLAG % ('hanging banner', 'the wall of boards or stones')),
 'flag-middle': (T, (.30, .51, .48, .72), (.360, .570, .418, .668), FLAG % ('small banner', 'the wall of boards or stones')),
 'flag-left': (T, (.05, .70, .24, .91), (.108, .750, .172, .866), FLAG % ('hanging banner', 'the wall of boards or stones')),
 'flag-right': (T, (.465, .70, .655, .91), (.528, .750, .590, .866), FLAG % ('hanging banner', 'the wall of boards or stones')),
 'shield': (T, (.27, .79, .45, 1), (.325, .848, .390, .966), 'the round blue shield loses the white bird painted on it. It stays the same round shield in the same hand, plain blue boards with its iron rim and iron boss.'),
 'elf': (H / 'raw/final/logo-with-characters-2.png', (0, .04, .34, .62), (.10, .11, .285, .40), 'the blonde elf woman with the longbow: her face and head. Now she looks like a man. Draw her face new, in the same place, at the same size and turned the same way: a beautiful grown elf woman, a cool, aloof beauty. A slender oval face with a narrow, delicate chin and smooth cheeks, large, long-lashed, half-lowered green eyes looking calmly past us, thin, elegant brows, a small, fine nose, full, closed rose lips: calm, she does not smile. A long, slim neck and slender, sloping shoulders. Long pointed ears without rings. Her long, flowing, pale golden hair stays, silky and smooth. Her pose, arms, bow, green clothes and cloak stay.'),
 'ear': (LOGO, (.42, .08, .60, .40), (.455, .135, .505, .195), 'the ear of the man with the red cloak. It is pointed; it becomes an ordinary small, round human ear in the same place, without any ring. His hair, face and everything else stay.')}
def box(im, f): W, h = im.size; return tuple(round(v * s) for v, s in zip(f, (W, h, W, h)))
if __name__ == '__main__':
    if sys.argv[1] == 'crop':
        for n, (p, f, _, w) in D.items():
            im = Image.open(p).convert('RGB'); c = im.crop(box(im, f)); k = 1400 / c.width; c.resize((1400, round(c.height * k)), Image.LANCZOS).save(H / f'raw/hand/{n}-was.png'); (H / f'prompts/{n}.txt').write_text(KEEP % w)
    else:
        out = {}
        for n, (p, f, g, _) in D.items():
            if not (H / f'raw/pics/{n}.png').exists(): print(n, 'not drawn'); continue
            im = out.setdefault(p, Image.open(p).convert('RGB')); b = box(im, f); w, h = b[2] - b[0], b[3] - b[1]; was = np.asarray(im.crop(b)).astype(float); new = np.asarray(Image.open(H / f'raw/pics/{n}.png').convert('RGB').resize((w, h), Image.LANCZOS)).astype(float)
            q = box(im, g); rest = np.ones((h, w), bool); rest[q[1] - b[1]:q[3] - b[1], q[0] - b[0]:q[2] - b[0]] = False
            best = min(((np.abs(ndimage.shift(new.mean(2), (y, x), order=1, mode='nearest') - was.mean(2))[rest].mean(), y, x) for y in np.arange(-4, 4.1, .5) for x in np.arange(-4, 4.1, .5))); new = ndimage.shift(new, (*best[1:], 0), order=1, mode='nearest')
            for c in range(3): new[..., c] = (new[..., c] - new[..., c][rest].mean()) * (was[..., c][rest].std() / new[..., c][rest].std()) + was[..., c][rest].mean()
            d = ndimage.gaussian_filter(np.abs(new - was).max(2), 1.5); m = ndimage.binary_dilation((d > 16) & ~rest, iterations=3); m = ndimage.gaussian_filter(m.astype(float), 1.3)[..., None]
            im.paste(Image.fromarray(np.clip(was * (1 - m) + new * m, 0, 255).astype('u1')), b[:2]); print(n, 'off by', [float(v) for v in best[1:]], 'rest differs %.1f' % best[0], 'changed %.0f%%' % (m.mean() * 100))
        for p, im in out.items(): im.save(H / 'raw/final' / ('title-noflags.png' if p == T else 'logo-with-characters-2.png'))
