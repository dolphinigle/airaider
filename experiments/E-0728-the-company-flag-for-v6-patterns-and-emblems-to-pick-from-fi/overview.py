"""python3 overview.py   three pictures for the docs, built from the assets' files and flags.json alone (so they prove that set): docs/img/flag/emblems.jpg, patterns.jpg, samples.jpg"""
import json, random, numpy as np; from PIL import Image, ImageDraw, ImageFont; A = '/mnt/work/airaider/assets/v6/flag/'; D = '../../docs/img/flag/'; J = json.load(open(A+'flags.json')); C = {c['name']: tuple(int(c['hex'][i:i+2], 16) for i in (1, 3, 5)) for c in J['colours']}; INK = np.array([43, 23, 18.]); L = Image.LANCZOS
EM = [e for k in J['emblems'] for e in k['list']]; PA = [e for k in J['patterns'] for e in k['list']]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', 13)
def emblem(f, col, box):
    i = Image.open(A+f'emblems/{f}.webp').convert('RGBA'); s = min(box[0]/i.width, box[1]/i.height); i = i.resize((round(i.width*s), round(i.height*s)), L); a = np.asarray(i).astype(float); a[..., :3] = np.maximum(a[..., :3]*np.array(C[col])/255, INK); return Image.fromarray(a.round().astype('uint8'), 'RGBA')
def flat(p, e, c1, c2, c3, z=100, w=240):
    S = J['cloth']['flying']; h = w*S['size'][1]//S['size'][0]; im = Image.new('RGBA', (w, h), C[c1]+(255,)); m = Image.open(A+f'patterns/{p}-flying.webp').getchannel('A').resize((w, h), L); im.paste(C[c2]+(255,), (0, 0), m)
    if e: b = S['emblem_box']; g = emblem(e, c3, (w*b[0]*z/100, h*b[1]*z/100)); im.alpha_composite(g, ((w-g.width)//2, (h-g.height)//2))
    ImageDraw.Draw(im).rectangle((0, 0, w-1, h-1), outline=tuple(int(v) for v in INK), width=3); return im
def sheet(T, cols, w, h, out):
    im = Image.new('RGB', (cols*(w+14)+14, -(-len(T)//cols)*(h+34)+14), (243, 232, 205)); d = ImageDraw.Draw(im)
    for n, (t, name) in enumerate(T): x, y = 14+n % cols*(w+14), 14+n//cols*(h+34); im.paste(t.convert('RGB'), (x, y)); d.text((x, y+h+3), name, font=F, fill=(43, 29, 20))
    im.save(D+out, quality=88); print(out, im.size)
def tile(f): i = Image.new('RGBA', (132, 116), (91, 115, 151, 255)); g = emblem(f, 'White', (112, 100)); i.alpha_composite(g, ((132-g.width)//2, (116-g.height)//2)); return i
sheet([(tile(e['file']), e['name']) for e in EM], 10, 132, 116, 'emblems.jpg'); sheet([(flat(p['file'], None, 'Blue', 'Gold', 'White', w=132), p['name'][:19]) for p in PA], 10, 132, 88, 'patterns.jpg')
random.seed(4); lum = lambda n: np.dot(C[n], (.3, .59, .11)); X = J['die']; T = [(flat('sun-rays', 'lark', 'Blue', 'Gold', 'White', 100), 'The start')]
while len(T) < 10:
    a, b, c = random.sample(list(C), 3)
    if abs(lum(a)-lum(b)) < X['cloth_difference'] or abs(lum(c)-lum(a)) < X['emblem_against_cloth'] or abs(lum(c)-lum(b)) < X['emblem_against_second']: continue
    p, e, z = random.choice(PA), random.choice(EM), random.choice([50, 80, 100, 115, 125]); T.append((flat(p['file'], e['file'], a, b, c, z), f"{e['name']}, {z}%"))
sheet(T, 5, 240, 160, 'samples.jpg')
