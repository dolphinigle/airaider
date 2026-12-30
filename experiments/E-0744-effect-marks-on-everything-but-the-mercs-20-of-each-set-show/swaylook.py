"""The look for what hangs loose: one picture at a time, then a close-up of each thing. curve of five points down its middle, how thick it is at three places, before or behind the body.
  python3 -B swaylook.py ID..  (none: the demo's) -> loose.json in the job's folder; the answers stay in raw/a"""
from sway import *; from swaytail import idle, X, re; from art_vision import read_haiku; Z = 3
ASK = """A game character, standing still. The game makes a few things on it sway in the wind. Imagine a light breeze: which things would clearly swing by themselves while the body stands still? A thing counts when all of this is true: it is light; it is held at one end or along one edge; most of it hangs free, with air round it or loosely in front of or behind the body; and it is big enough to notice, at least a seventh of the figure's height. For example a tail, a cape, a long ponytail, a loincloth, a veil, a long feather, but anything that fits counts. What is worn on the body moves with the body and does not count: a coat and its lining, a skirt or robe, sleeves, a mane or fur lying on the shoulders. What is heavy hangs still: metal, chains, pouches. Be choosy: name only what a player would expect to see moving, the biggest first, usually one or two, at most three, and [] when there is none.
The grid counts percent of the picture, from the left and from the top. For each thing: "name"; "curve": five points down the MIDDLE of it, following its bends, the first where it leaves the body, the last at its very tip; "side": "behind" when the body covers its beginning, else "front".
Answer with only JSON: {"loose": [{"name": "tail", "curve": [[x, y], [x, y], [x, y], [x, y], [x, y]], "side": "behind"}]}"""
NEAR = """A close-up of a game character. Look only at the %s: it leaves the body near x %d, y %d and its tip is near x %d, y %d. The grid counts percent of this picture, from the left and from the top.
Give "curve": seven points down the exact middle of it, following every bend, the first where it leaves the body, the last at its very tip; "outline": ten to sixteen points round its outer edge, in order, holding all of it that can be seen, from where it leaves the body to its tip, and nothing else.
Answer with only JSON: {"curve": [[x, y], ...], "outline": [[x, y], ...]}"""
def gridded(S, b, f, w=1100):
    im = Image.new('RGB', S.size, '#a8a8a8'); im.paste(S, (0, 0), S); im = im.crop(b); z = min(w / im.width, w / im.height); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); d = ImageDraw.Draw(im, 'RGBA')
    for i in range(0, 100, 10):
        x, y = i * im.width / 100, i * im.height / 100; d.line((x, 0, x, im.height), fill=(255, 255, 255, 150)); d.line((0, y, im.width, y), fill=(255, 255, 255, 150))
        for t in ((x + 3, 2), (x + 3, im.height / 2 + 2)): d.text(t, str(i), fill='#c0009a')
        for t in ((2, y + 2), (im.width / 2 + 3, y + 2)): d.text(t, str(i), fill='#c0009a')
    im.save(f); return f
def js(f, q):
    for _ in range(3):
        try: return json.loads(re.search(r'\{.*\}', read_haiku([f], q, 'You read places on a grid exactly.'), re.S)[0])
        except Exception as e: err = e
    raise err
def loose(u, again=False):
    p = f'{H}/raw/a/loose2-{u}.json'
    if os.path.exists(p) and not again: return json.load(open(p))
    S = idle(u)[0]; W, HH = S.size; O = []
    for i, l in enumerate(js(gridded(S, (0, 0, W, HH), f'{Q}lk-{u}.png'), ASK)['loose'][:3]):
        try:
            c = np.array(l['curve'], float) / 100 * (W, HH); m = max(18, .18 * np.ptp(c, axis=0).max()); b = [max(0, int(c[:, 0].min() - m)), max(0, int(c[:, 1].min() - m)), min(W, int(c[:, 0].max() + m)), min(HH, int(c[:, 1].max() + m))]; w, h = b[2] - b[0], b[3] - b[1]; g = lambda p: ((p[0] - b[0]) / w * 100, (p[1] - b[1]) / h * 100)
            r = js(gridded(S, b, f'{Q}lk-{u}-{i}.png', 900), NEAR % (l['name'], *g(c[0]), *g(c[-1]))); O.append(dict(name=l['name'], side=l.get('side'), first=c.tolist(), curve=[[b[0] + x * w / 100, b[1] + y * h / 100] for x, y in r['curve']], outline=[[b[0] + x * w / 100, b[1] + y * h / 100] for x, y in r['outline']], box=b))
        except Exception as e: print('LOOSE', u, l, repr(e)[:100])
    json.dump(O, open(p, 'w')); return O
if __name__ == '__main__':
    U = sys.argv[1:] or json.load(open(Q + 'tails.json'))
    with X(8) as ex: R = dict(zip(U, ex.map(loose, U)))
    json.dump(R, open(Q + 'loose.json', 'w'))
    from swaytail import frame
    for u, L in R.items(): print(u, [(l['name'], l['side'], len(l['outline'])) for l in L])
