"""E-0809: stills.py ID ...: a banner at .5 1 1.6 2.4 s, the four bands below each other -> raw/stills/<id>.png, by the game's rules without a browser (a second a place): pieces by check_rows.py, plate and words by plates.json.
--today: the accepted banners of these kinds instead (raw/stills/today-<kind>.png), to compare with."""
import json, os, sys, numpy as np; from PIL import Image, ImageDraw, ImageFont
import check_rows as C, moves as V
here = V.here; BAR = '/mnt/work/airaider/airaider-data/place-banners/stage-moon.webp'; FONT = here + '/../../v6/apps/game/fonts/merriweather/Merriweather[opsz,wdth,wght].ttf'; PL = V.PLATES; _bg = []
def font(z):
    f = ImageFont.truetype(FONT, z)
    f.set_variation_by_axes([min(144, max(18, z)) if a['name'] == b'Optical Size' else 900 if a['name'] == b'Weight' else 100 for a in f.get_variation_axes()]); return f
def frame(row, now, kind, says, path, ims):
    if not _bg: _bg.append(Image.open(BAR).convert('RGBA').resize((1600, 900)))
    c = _bg[0].copy(); top = Image.new('RGBA', c.size)
    def lay(im, x, y):
        sh = Image.new('RGBA', im.size, (20, 10, 6, 0)); sh.putalpha(im.getchannel('A').point(lambda v: int(v * .36)))
        for q, dx, dy in ((sh, 6, 8), (im, 0, 0)): t = Image.new('RGBA', c.size); t.paste(q, (round(x - im.width / 2 + dx), round(y - im.height / 2 + dy))); top.alpha_composite(t)
    for p in row['pieces']:
        q = C.place(p, now, lambda n: ims.setdefault(n, C.picture(n, path)).size)
        if not q: continue
        n, x, y, w, h, t, al = q; im = ims[n].resize((max(1, round(w)), max(1, round(h))), Image.BILINEAR)
        if p.get('isTurnedRound'): im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if t: im = im.rotate(-np.degrees(t), expand=True, resample=Image.BICUBIC)
        if al < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * al)))
        lay(im, x, y)
    P = PL['place/' + kind]; im = Image.open(f"{V.UI}titles/{P['picture']}.webp").convert('RGBA'); im = im.resize((P['wide'], round(im.height * P['wide'] / im.width)), Image.LANCZOS); y = min(285, 388 - im.height / 2); lay(im, 800, y)
    k = P['calm']; room = P['wide'] * k['wide'] * .96; high = (k['low'] - k['top']) * im.height * .94; z = 64; f = font(z)
    while z > 24 and (f.getlength(says) > room or z * .98 > high): z -= 1; f = font(z)
    ImageDraw.Draw(top).text((800, y + ((k['top'] + k['low']) / 2 - .5) * im.height + z * .26), says, font=f, fill=P['ink'], anchor='ms'); a = np.asarray(top).copy(); a[:92] = 0; c.alpha_composite(Image.fromarray(a)); return c.crop((200, 88, 1400, 400)), z
def sheet(row, kind, says, path, out):
    ims = {}; s = Image.new('RGB', (1200, 1272))
    for i, t in enumerate((.5, 1, 1.6, 2.4)): f, z = frame(row, t, kind, says, path, ims); s.paste(f.convert('RGB'), (0, i * 320))
    s.save(out); return z
if __name__ == '__main__':
    os.makedirs(here + '/raw/stills', exist_ok=True); import rows; by = {r['id']: r for r in C.rows()[0]}; A = sys.argv[1:]
    if A[:1] == ['--today']:
        Q = json.load(open(V.UI + 'titles.json'))
        for k in A[1:]: sheet(Q['place/' + k], k, k.replace('-', ' ').title(), lambda n: f'{V.UI}titles/{n}.webp', f'{here}/raw/stills/today-{k}.png')
    else:
        R = rows.all_rows()
        for i in A or [k[6:] for k in R]: print(i, 'words', sheet(R['place/' + i], by[i]['kind'], by[i]['name'], lambda n: f'{V.CUT}{n}.webp', f'{here}/raw/stills/{i}.png'))
