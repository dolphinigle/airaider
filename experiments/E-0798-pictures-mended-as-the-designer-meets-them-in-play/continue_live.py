"""E-0798: the last game beside "Continue" from the game's own parts (point 4466): flag as flag.gdshader puts it together, three faces, words in Grenze, on the blank pieces B and C. continue_live.py b|c -> raw/pics/live-<k>.png (the detail) and live-<k>-screen.png (1920 x 1080)"""
import sys, glob, json, numpy as np; from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
V = '/mnt/work/airaider/assets/v6/flag/'; G = '/mnt/work/airaider/airaider-data/title-fonts/fonts/grenze.ttf'; T = json.load(open(V + 'flags.json')); COL = {c['name']: c['hex'] for c in T['colours']}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def font(size, w=800): f = ImageFont.truetype(G, size); f.set_variation_by_axes([w]); return f
def flag(wide, hanging, pattern, emblem, cloth, second, ink):
    """flag.gdshader, still"""
    s = 3; W = wide * s; tall = 1.5 if hanging else 2 / 3; H = int(W * tall); R = .1
    w, h = int(W / .8), int(H / .8); x, y = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h); ax, ay = (x - R) / .8, (y - R) / .8
    loose = ay if hanging else ax; wave = np.sin(loose * 7 - 1.2) * .035 * loose
    if hanging: ax = ax + wave
    else: ay = ay + wave * 1.6
    fold = np.cos(loose * 7 - 1.2) * loose; tail = .19 * (1 - np.abs(ax - .5) * 2) if hanging else 0; mid = (.5, .42) if hanging else (.5, .5)
    out = (ax < 0) | (ay < 0) | (ax > 1) | (ay > 1 - tail)
    def read(im, u, v): a = np.asarray(im).astype(float) / 255; return a[np.clip((v * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((u * a.shape[1]).astype(int), 0, a.shape[1] - 1)]
    p = read(Image.open(f"{V}patterns/{pattern}-{'hanging' if hanging else 'flying'}.webp").convert('RGBA'), ax, ay)[..., 3:]; seen = rgb(COL[cloth]) * (1 - p) + rgb(COL[second]) * p
    e = Image.open(f'{V}emblems/{emblem}.webp').convert('RGBA'); ew = e.width / e.height; box = (.72, .74) if hanging else (.66, .74); high = min(box[0] / ew, box[1] * tall)
    u, v = (ax - mid[0]) / (high * ew) + .5, (ay - mid[1]) * tall / high + .5; on = (u > 0) & (v > 0) & (u < 1) & (v < 1); q = read(e, u, v); K = rgb('#2b1712')
    a = (q[..., 3] * on)[..., None]; seen = seen * (1 - a) + np.maximum(q[..., :3] * rgb(COL[ink]), K) * a; seen = seen * (1 + .22 * fold)[..., None]
    edge = np.minimum(np.minimum(ax, 1 - ax), np.minimum(ay, 1 - tail - ay) * tall); seen[edge < .022] = K
    im = np.dstack([np.clip(seen, 0, 1), ~out * 1.]); return Image.fromarray((im * 255).astype('u1')).resize((w // s, h // s), Image.LANCZOS)
def printed(face, ground, strength=.35):
    """A face as if printed on that paper: a little fewer tones, warmer, with the paper's grain."""
    f = np.asarray(face.convert('RGB')).astype(float) / 255; a = np.asarray(face.getchannel('A')).astype(float)[..., None] / 255; g = np.asarray(ground.convert('RGB')).astype(float) / 255
    grey = f.mean(2, keepdims=True); f = grey + (f - grey) * .86; grain = g / np.maximum(g.mean((0, 1)), .01); warm = f * np.array([1, .965, .88]) * (1 + (grain - 1) * strength); return Image.fromarray((np.clip(warm * a + g * (1 - a), 0, 1) * 255).astype('u1'))
def inked(q, px=3):
    """A dark woodcut line round a cut-out head, as round the flag."""
    a = q.getchannel('A'); a = a.point(lambda v: 255 if v > 110 else 0); big = a.filter(ImageFilter.MaxFilter(2 * px + 1)).filter(ImageFilter.GaussianBlur(.8)); out = Image.new('RGBA', q.size, '#2b1712'); out.putalpha(big); out.alpha_composite(q); return out
def words(im, text, box, size, ink, w=800):
    d = ImageDraw.Draw(im); f = font(size, w)
    while d.textlength(text, font=f) > box[2] - box[0]: size -= 1; f = font(size, w)
    d.text(((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), text, font=f, fill=ink, anchor='mm')
def face(look, n=1): return Image.open(f'/mnt/work/airaider/media/people/{look}/face-{n}.webp').convert('RGBA')
PEOPLE = ['elf-woman/bow-2', 'northerner-man/leadership-1', 'catkin-woman/cooking-3']; FLAG = ('sun-rays', 'lark', 'Blue', 'Gold', 'White'); INK = '#2a1a12'
def c():
    im = Image.open('raw/pics/continue-c-blank.png').convert('RGB'); W, H = im.size; P = lambda *b: tuple(round(v * (W if i % 2 == 0 else H) / 100) for i, v in enumerate(b))
    f = flag(255, False, *FLAG); cx, cy = P(78, 15.6); im.paste(f, (cx - f.width // 2, cy - f.height // 2), f)
    words(im, 'The Wayfarers', P(63.5, 29.5, 92.5, 38.5), 80, INK)
    for b, who in zip(((60.7, 40, 71.1, 61.2), (72.8, 40, 83.3, 61.2), (85.1, 40, 95.3, 61.2)), PEOPLE):
        x0, y0, x1, y1 = P(*b); w, h = x1 - x0, y1 - y0; q = face(who); s = h * .95 / q.height; q = q.resize((round(q.width * s), round(q.height * s)), Image.LANCZOS); q = inked(q.crop(((q.width - w) // 2, q.height - h, (q.width - w) // 2 + w, q.height))); im.paste(printed(q, im.crop((x0, y0, x1, y1))), (x0, y0))
    words(im, 'Week 14', P(65, 62.5, 88, 71), 66, '#f9e9c6'); return im
def b():
    im = Image.open('raw/pics/continue-b-rod.png').convert('RGB'); W, H = im.size; P = lambda *b: tuple(round(v * (W if i % 2 == 0 else H) / 100) for i, v in enumerate(b)); under = im.copy()
    top = round(H * .195)
    for x, who in zip((32, 42.5, 53), PEOPLE):
        q = face(who); s = 212 / q.width; q = q.resize((212, round(q.height * s)), Image.LANCZOS); at = (round(W * x / 100) - 106, top - round(q.height * .80)); q = inked(q); cut = q.crop((0, max(0, -at[1]), q.width, top - at[1])); at = (at[0], max(0, at[1])); im.paste(printed(cut, under.crop((*at, at[0] + cut.width, at[1] + cut.height))), at)
    f = flag(305, True, *FLAG); cx, ty = P(78.5, 27.5); im.paste(f, (cx - f.width // 2, ty - round(f.height * .1)), f)
    r = np.asarray(Image.open('raw/pics/continue-b-ribbon.png').convert('RGB').resize((W, H))).astype(float); pink = np.minimum(r[..., 0], r[..., 2]) - r[..., 1]; a = np.clip(1 - (pink - 40) / 110, 0, 1); r[pink > 25] = np.minimum(r[pink > 25], (70, 40, 32)); im.paste(Image.fromarray(r.astype('u1')), (0, 0), Image.fromarray((a * 255).astype('u1')))
    words(im, 'The Wayfarers', P(63.5, 46.5, 91, 56), 84, INK); words(im, 'Week', P(72, 58.6, 82, 63.6), 50, '#fff3d6'); words(im, '14', P(72, 63, 82, 70.5), 78, '#fff3d6'); return im
if __name__ == '__main__':
    for k in sys.argv[1:]:
        im = {'b': b, 'c': c}[k](); im.save(f'raw/pics/live-{k}.png')
        t = Image.open('raw/pics/title-mended.png').convert('RGB').resize((1920, 1080), Image.LANCZOS); x0, y0 = int(.64 * 1920), int(.20 * 1080); s = im.resize((1920 - x0, int(.36 * 1080)), Image.LANCZOS)
        m = Image.new('L', s.size, 0); ImageDraw.Draw(m).rectangle([s.width * (.57 if k == 'c' else .2), 8, s.width, s.height * .745], fill=255); 
        if k == 'b': ImageDraw.Draw(m).rectangle([0, s.height * .2, s.width * .575, s.height], fill=0)
        t.paste(s, (x0, y0), m.filter(ImageFilter.GaussianBlur(4)))
        for text, bx, size, ink in (('Continue', (1375, 320, 1605, 430), 72, '#f7e7c6'), ('New company', (1467, 496, 1789, 596), 50, INK), ('Load', (1507, 632, 1789, 730), 50, INK), ('Options', (1501, 764, 1789, 866), 50, INK), ('Quit', (1540, 904, 1789, 1010), 50, INK)): words(t, text, bx, size, ink)
        t.save(f'raw/pics/live-{k}-screen.png')
