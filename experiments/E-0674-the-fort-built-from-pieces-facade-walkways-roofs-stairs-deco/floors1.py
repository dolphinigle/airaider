"""Round 24: tier 1's walkways as deep and as clear as tier 2's (the designer: "looks too slim ... i cant even see it").
python3 floors1.py plan | snow (after floor1b is drawn) | cut [w]"""
import sys, os, json, numpy as np; from PIL import Image
import bulk as B; H = B.H; O = H+'/raw/page/k'; SRC = H+'/raw/kit/slim'; ROW = [(196, 20+k*150) for k in range(3)]+[(116, 480+k*150) for k in range(3)]; N = ['deck-a', 'deck-c', 'deck-e', 'curb-a', 'curb-c', 'curb-e']; EDGE = {'deck': (37, 49), 'curb': (27, 68)}   # where the walking surface ends: before, now (tier 2's own)
def src(n):
    os.makedirs(SRC, exist_ok=True); f = f'{SRC}/{n}.png'
    if not os.path.exists(f): Image.open(f'{O}/{n}.webp').convert('RGBA').save(f)
    return Image.open(f)
def plan():
    im = Image.new('RGB', (1672, 941), B.M)
    for n, (x, y) in zip(N, ROW):
        s = src(n); a, b = EDGE[n[:4]]; w, h = s.size; top = np.asarray(s.crop((0, 0, w, a)).resize((w, b), Image.LANCZOS)).astype(float).copy(); m = np.median(top[10:, :, :3].mean(-1)); top[..., :3] = np.clip(top[..., :3]*max(1, 168/m), 0, 250); c = Image.new('RGBA', (w, h)); c.paste(Image.fromarray(top.astype('uint8'), 'RGBA'), (0, 0)); c.paste(s.crop((0, a, w, h)).resize((w, h-b), Image.LANCZOS), (0, b)); im.paste(c, (x, y), c)
    im.save(H+'/raw/plan/floor1b.png')
    open(H+'/prompts/floor1b.txt', 'w').write('The attached picture is a rough plan of six level walkway strips of a small log fort, for a side-view game. Paint all six cleanly in the same places, with the same size, outline and straight level ends. Each strip is seen a little from above: its upper part is the walking floor, its lower part is the front side turned towards us. The front edge of the floor runs dead level at the height where the plan has it, and is marked by one bright lit rim. Strips one to three: the walking floor is made of long, light honey-brown planks, broad, clean and sunlit, clearly lighter than everything below it; the front side is one golden-brown log beam. Strips four to six: the walking floor is made of broad, flat, light sandy flagstones, clearly lighter than everything below; the front side is a low row of brown fieldstones. Strips one and four are plain; two and five are a little worn, with a few small cracks; three and six have a little moss and a few tiny plants along the lower edge.\n\nEverything else is one flat, even magenta, #FF00FF, right up to the outline. No shadow or glow lies on the magenta, and nothing is pink or purple.\n\nStyle: Richly detailed Japanese mobile RPG anime art in vibrant colour, smooth digital colouring, sharp controlled linework, hard-edged cel shadows, highly polished. No people. No text, letters or numbers anywhere.'); open(H+'/raw/queue-fl.txt', 'w').write('floor1b floor1b\n')
def snow():
    f = B.sheet('deck1w2', [('deck-a', 196, 60), ('curb-a', 116, 300), ('deck-c', 196, 540), ('curb-c', 116, 760)]); B.cold('deck1w2', f, 'level strips of the walkways', more=': only a thin, light cover of snow on the floors, a good part of the floor showing through; every strip is the same from end to end'); open(H+'/raw/queue-fl.txt', 'w').write('deck1w2 deck1w2\n')
def cut(w=''):
    import pieces3 as Q; K = {}; L = Image.LANCZOS
    if w:
        im = Q.load('deck1w2')
        for n, x, y in (('deck-a', 196, 60), ('curb-a', 116, 300)):
            s = Image.open(f'{O}/{n}.webp').convert('RGBA'); c = im.crop((x, y-14, x+s.width, y+s.height+12)); u = Image.new('RGBA', c.size); u.paste(s, (0, 14)); u.alpha_composite(c); Q.save(u, n+'w', 0, 51, K); Q.save(u, n[:5]+'bw', 0, 51, K)
    else:
        im = Q.load('floor1b')
        for n, (x, y) in zip(N, ROW):
            s = src(n); c = im.crop((x, y-10, x+s.width, y+s.height+10)); a = np.asarray(c)[..., 3] > 128; r = np.flatnonzero(a.mean(1) > .9); c = c.crop((0, int(r[0]), s.width, int(r[-1])+1)).resize(s.size, L); e = np.asarray(c).copy(); e[..., 3] = np.where(e[..., 3] > 60, 255, e[..., 3]); c = Image.fromarray(e, 'RGBA'); print(n, 'rows', r[0], r[-1])
            for t in [n]+([n[:5]+'d'] if n[-1] == 'c' else [])+([n[:5]+'b'] if n[-1] == 'a' else []): Q.save(c, t, 0, 37, K)
    for n, q, x in (('edge-deck', 'deck-a', 185), ('edge-curb', 'curb-a', 208)): c = Q.ends(n, q+w, x, K); Q.save(c, n+w, x, 51 if w else 37, K)
    f = H+'/raw/kit/kit3.json'; J = json.load(open(f)); J.update(K); json.dump(J, open(f, 'w')); print(list(K))
if __name__ == '__main__': {'plan': plan, 'snow': snow, 'cut': cut}[sys.argv[1]](*sys.argv[2:])
