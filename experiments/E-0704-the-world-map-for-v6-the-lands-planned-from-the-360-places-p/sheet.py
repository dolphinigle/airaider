"""The painter's plan from raw/plan/: sheet.py -> plan.png, 1672 x 941: colours, land borders, sized city circles, landmark words."""
import json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from areas import MARKS, HOMES, LANDS
w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); OW, OH = 1672, 941; K = OW / 160
COL = dict(plains='#d9dc8c', forest='#4f9a4c', jungle='#17603f', riverlands='#9fd672', savanna='#d2b441', hills='#b08a58', mountains='#9a9a9a', waterside='#ecdcae', marsh='#75854a', taiga='#5b8a86', tundra='#ffffff', desert='#f09a4a', volcanic='#7c2a22')
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
if __name__ == '__main__':
    big = lambda a: np.array(Image.fromarray(a.astype('uint8')).resize((OW, OH), Image.NEAREST)); area = big(z['area'] + 1).astype(int) - 1; lakes = big(z['lakes']); edge = big(z['edge'])
    im = np.zeros((OH, OW, 3), 'uint8'); im[:] = rgb('#2c5a8c')
    for i, l in enumerate(w['lands']): im[area == i] = rgb(COL[l['biome']])
    im[lakes > 0] = rgb('#8cc6ee')
    b = np.zeros((OH, OW), bool); b[:, 1:] |= area[:, 1:] != area[:, :-1]; b[1:] |= area[1:] != area[:-1]; im[nd.binary_dilation(b)] = (40, 30, 24)
    im = Image.fromarray(im); d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
    for r in w['rivers']: d.line([(x * K, y * K) for x, y in r], fill=rgb('#3d8fd0'), width=5, joint='curve')
    boxes = []
    for p in MARKS: x, y = w['spots'][str(p)]; r = 3.3; d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill='#fff6d8', outline='black', width=3)
    for o, h in w['homes'].items():
        x, y, r = h['at']; d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill='#e02020', outline='white', width=3)
    def put(x, y, t, f, fill, back=None):
        ws = t.split(); lines = [t]
        if len(t) > 14: m = min(range(1, len(ws)), key=lambda i: abs(len(' '.join(ws[:i])) - len(t) / 2)) if len(ws) > 1 else 1; lines = [' '.join(ws[:m]), ' '.join(ws[m:])]
        tw = max(d.textlength(s, font=f) for s in lines); lh = f.size + 1; hgt = lh * len(lines)
        for dy in (0, 6, -6, 14, -14, 26, -26):
            bx = (min(max(x - tw / 2, 3), OW - tw - 3), y - hgt / 2 + dy, 0, 0); bx = (bx[0], bx[1], bx[0] + tw, bx[1] + hgt)
            if not any(bx[0] < c[2] + 2 and c[0] < bx[2] + 2 and bx[1] < c[3] and c[1] < bx[3] for c in boxes): break
        boxes.append(bx)
        for i, s in enumerate(lines): d.text((bx[0] + (tw - d.textlength(s, font=f)) / 2, bx[1] + i * lh), s, font=f, fill=fill, stroke_width=2, stroke_fill=back or 'white')
    for o, h in w['homes'].items(): x, y, r = h['at']; put(x * K, y * K, dict(tribes='LODGE VILLAGE', jarldom='NORDIC TOWN', woods='TREE CITY', kingdom='CASTLE CITY', throne='LAVA FORTRESS', empire='JAPANESE CASTLE CITY', horde='WAR CAMP', isles='HARBOUR CITY', bazaar='OASIS CITY')[o], F(12), '#a00000')
    for p, (t, _) in MARKS.items(): x, y = w['spots'][str(p)]; put(x * K, y * K, t, F(12), 'black')
    im.save('raw/plan/plan.png'); print('labels', len(boxes))
    # the kingdoms' borders, drawn by the game over the painting: a band in each kingdom's colour and a dark line, smoothed
    import re; fs = open('../../v5/src/engine/data/factions.ts').read(); keys = list(HOMES); C = {k: re.search(r"main: '(#\w+)", fs[fs.index(f"id: '{k}'"):])[1] for k in keys}
    W2, H2 = 1920, 1080; own = np.full(z['area'].shape, -1)
    for i, l in enumerate(LANDS): own[z['area'] == i] = keys.index(l['owner'])
    ground = z['area'] >= 0; ix = nd.distance_transform_edt(own < 0, return_indices=True)[1]; full = own[ix[0], ix[1]]
    up = lambda m: nd.gaussian_filter(nd.zoom(m.astype(float), 3, order=1), 6); st = np.stack([up(full == i) for i in range(9)]); o2 = st.argmax(0); g2 = nd.gaussian_filter(nd.zoom(ground.astype(float), 3, order=1), 2) > .5
    line = np.zeros((H2, W2), bool); line[:, 1:] |= o2[:, 1:] != o2[:, :-1]; line[1:] |= o2[1:] != o2[:-1]; dist = nd.distance_transform_edt(~line); out = np.zeros((H2, W2, 4), 'uint8')
    for i, k in enumerate(keys): m = (o2 == i) & g2 & (dist < 15); out[m] = rgb(C[k]) + (0,); out[m, 3] = (225 - dist[m] * 8).astype('uint8')
    ln = g2 & (dist < 2.6); out[ln] = (255, 246, 216, 255); Image.fromarray(out).save('raw/plan/borders.png')
    Image.alpha_composite(im.resize((W2, H2)).convert('RGBA'), Image.fromarray(out)).convert('RGB').save('raw/plan/plan-borders.png')
    A = [w['spots'][str(p)] for p in MARKS] + [h['at'][:2] for h in w['homes'].values()]; n = list(MARKS) + list(w['homes']); print('closer than 6.5:', [(MARKS.get(n[i], n[i])[0] if n[i] in MARKS else n[i], MARKS[n[j]][0] if n[j] in MARKS else n[j], round(float(np.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1])), 1)) for i in range(len(A)) for j in range(i) if np.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1]) < 6.5])
    comp = {k: nd.label(own == i)[1] for i, k in enumerate(keys)}; print('pieces', comp, 'cells', {k: int((own == i).sum()) for i, k in enumerate(keys)})
