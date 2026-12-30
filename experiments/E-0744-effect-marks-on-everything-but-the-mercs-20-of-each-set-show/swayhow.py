"""The pictures of "How it is done" on the Swaying tab, from the real pieces: raw/sway-how.json"""
from sway import *; import re
F, M = json.load(open(H + '/raw/sway-flag.json')), json.load(open(H + '/raw/sway-merc.json')); im = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGBA'); CH = lambda w, h, s=12: Image.fromarray(np.where(((np.add.outer(np.arange(h) // s, np.arange(w) // s)) % 2)[..., None], 232, 206).astype(np.uint8).repeat(3, 2)).convert('RGBA')
def out(i, w=640): z = min(1, w / i.width); i = i.convert('RGB').resize((round(i.width * z), round(i.height * z)), Image.LANCZOS); f = io.BytesIO(); i.save(f, 'WEBP', quality=88); return dict(src='data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode(), w=i.width, h=i.height)
def lay(d, parts, base=None):
    W, HH = d['size']; b = CH(W, HH) if base is None else base.copy()
    for p in parts: x = im(p['src']); b.alpha_composite(x, (max(0, p['box'][0]), max(0, p['box'][1])), (max(0, -p['box'][0]), max(0, -p['box'][1])))
    return b
def rim(d, p, b, c='#00ffff', w=3):
    a = np.zeros(d['size'][::-1], bool); x = np.asarray(im(p['src']))[..., 3] > 110; X0, Y0 = p['box'][:2]; ys, xs = np.nonzero(x); ys, xs = ys + Y0, xs + X0; k = (ys >= 0) & (xs >= 0) & (ys < a.shape[0]) & (xs < a.shape[1]); a[ys[k], xs[k]] = 1; e = nd.binary_dilation(a, iterations=w) & ~a; o = np.asarray(b).copy(); o[e] = [int(c[i:i + 2], 16) for i in (1, 3, 5)] + [255]; return Image.fromarray(o)
def held(d, p, b, bend):      # w as colour: blue is held, orange moves most
    v = np.asarray(im(p['w']))[..., 0] / 255.; a = np.asarray(im(p['src']))[..., 3] / 255. * .82; v = np.clip(v / max(.01, v[a > .4].max()), 0, 1); c = np.dstack([40 + 215 * v, 90 + 60 * v, 230 * (1 - v) + 20, a * 255]).astype(np.uint8); return lay(d, [dict(src=url(c, fmt='PNG'), box=p['box'])], b)
crop = (60, 30, 660, 400); st = im(F['still']); s = [out(st.crop(crop))]; b = st
for p in F['parts']: b = rim(F, p, b)
s.append(out(b.crop(crop))); s.append(out(lay(F, F['parts']).crop(crop))); s.append(out(im(F['plate']).crop(crop))); s.append(out(held(F, F['parts'][0], st, 0).crop(crop)))
d = next(x for x in M if x['id'].startswith('orc-woman')); p = d['parts'][0]; W, HH = d['size']; g = Image.new('RGBA', (W, HH), '#8d7a72'); st = g.copy(); st.alpha_composite(im(d['still'])); m = [out(st, 460)]; b = st.copy(); q = ImageDraw.Draw(b); q.line([tuple(c) for c in p['curve']], fill='#ff00d4', width=5); [q.ellipse((c[0] - 7, c[1] - 7, c[0] + 7, c[1] + 7), fill='#fff', outline='#ff00d4', width=3) for c in (p['curve'][0], p['curve'][len(p['curve']) // 2], p['curve'][-1])]; m.append(out(b, 460)); m.append(out(rim(d, p, st), 460)); cb = CH(W, HH); cb.alpha_composite(im(d['plate'])); pc = lay(d, [p]); m += [out(pc, 460), out(cb, 460), out(held(d, p, st, 1), 460)]
json.dump(dict(flag=s, tail=m), open(H + '/raw/sway-how.json', 'w')); print(os.path.getsize(H + '/raw/sway-how.json') // 1000, 'KB'); [Image.open(io.BytesIO(base64.b64decode(x['src'].split(',', 1)[1]))).save(f'{Q}how-{n}{i}.png') for n, L in (('f', s), ('t', m)) for i, x in enumerate(L)]
