"""The end of the week on paper, drawn anew in the look of E-0667's Terror page: E-0636's made-up company, facts and comments (its sim.js, lines.js, talk() out of app.js), v6 paintings and faces, v5's pictures of goods and buildings at full size -> mock/play/week-{art,sim,lines,talk}.js; the screen itself is mock/play/week.html. Usage: week.py"""
import webp_open   # a finished picture may be WebP only
import base64, glob, io, json, os, re, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(os.path.dirname(H)); W = glob.glob(X + '/E-0636*/mock')[0]; O = H + '/play/'; S = '/mnt/work/airaider/airaider-splash-v6/'; FX = '/mnt/work/airaider-splash/pages/fx/'; F = H + '/../raw/faces/'; V = X + '/../v5/public/img/'; Q = X + '/../docs/img/concept-art/quest/'; PA = glob.glob(X + '/E-0662*/raw/play-art')[0] + '/'; os.makedirs(F, exist_ok=True); ART = {}
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
sq = lambda p, w, m='RGB': Image.open(p).convert(m).resize((w, w), Image.LANCZOS)
A = open(glob.glob(X + '/E-0663*/mock/art.py')[0]).read(); ns = {}; exec("import numpy as np\nfrom PIL import Image, ImageFilter\nS = %r\nO = %r\n" % (S, F) + A[A.index('def edge('):A.index('for p in P:\n')], ns)
cast = json.loads(subprocess.run(['node', '-e', f"global.window=undefined;const S=require('{W}/sim.js');process.stdout.write(JSON.stringify(S.CAST))"], capture_output=True, text=True, check=True).stdout); PT = json.load(open(FX + 'points.json')); used = set(); who = {}
al = {'elemental-magic': ('elemental', 'frost', 'fire')}; th = {'elemental-magic': 'magic', 'polearm': 'melee', 'weapon-and-shield': 'melee'}
for u in cast:
    i = u['id']
    if i in who: continue
    k = u['skill']; want = ['thrall-' + th.get(k, k)] if u['thrall'] else list(al.get(k, (k,))); L = [p for p in PT if p.startswith(u['race'] + '--') and p not in used and any(os.path.exists(f"{S}pics/{u['race']}/{p.split('--')[1]}.{e}") for e in ('webp', 'png'))]; pid = next((p for w in want for p in L if p.split('--')[1].rsplit('-', 1)[0] == w), None) or next(p for p in L if ('thrall' in p) == u['thrall'])
    used.add(pid); who[i] = pid; sk = pid.split('--')[1]; x = ns['edge'](u['race'], sk)
    if not os.path.exists(f'{F}{pid}-f2.webp'): ns['faces'](u['race'], sk, x, pid)
    for n, s in ((1, ''), (2, '-happy')): put(f'f-{i}{s}', sq(f'{F}{pid}-f{n}.webp', 280 if n == 2 else 200, 'RGBA'))
    b = json.load(open(f'{FX}cut/{pid}.json'))['frames']['celebrate']['box']; put('m-' + i, Image.open(f'{FX}cut/{pid}.png').convert('RGBA').crop(b))
for g in 'grain bread beer hides boots iron-ore iron-tools soap wood gruel rags lye'.split(): put('g-' + g, sq(f'{V}goods/{g}.png', 170, 'RGBA'))
for b in 'farm kitchen brewery hunterslodge tailor mine smithy alchemylab workyard atelier dormitory market infirmary workshop brokershall warehouse torturechamber pilloryhall watchtower bathhouse tavern disciplineyard captiveyard thrallmess'.split(): put('b-' + b, sq(f'{V}buildings/{b}-t3.jpg', 180))
for s in 'magic melee nature cooking alchemy survival tailoring mining smithing crafting artistry intimidation athletics leadership lore doctor roguery negotiation animal-handling spirit'.split(): put('s-' + s, sq(f'{V}skills/{s}.png', 100, 'RGBA'))
for k, f in {'crypt': 'crypt/crypt-4-fight-melee', 'woods': 'robbers-woods/robbers-woods-4-fight-melee', 'snow': 'snow-wastes/snow-wastes-6-fight-melee'}.items(): im = Image.open(f'{Q}{f}.jpg').convert('RGB'); w, h = im.size; put('q-' + k, im.crop((round(w * .1), round(h * .12), round(w * .9), round(h * .94))).resize((840, round(840 * h * .82 / (w * .8))), Image.LANCZOS), 88)
for k, f in dict(box='box-2', men='it-men').items(): put(k, Image.open(f'{PA}{f}.webp').convert('RGBA'))
# the accepted card, empty, in its nine colours (draw.py card-whole, card-half): k1 .. k5, and its top as a square frame for small faces: q1 .. q5
D = H + '/../raw/pics/dr-'
for n, stars in (('whole', (1, 2, 3, 4, 5)), ('half', (1.5, 2.5, 3.5, 4.5))):
    im = Image.open(f'{D}card-{n}.png').convert('RGB'); a = np.asarray(im).astype(int); L, _ = nd.label(nd.binary_opening(a.min(2) < 238, iterations=3)); o = sorted((x for x in nd.find_objects(L) if x[1].stop - x[1].start > 150), key=lambda x: x[1].start); assert len(o) == len(stars)
    for st, x in zip(stars, o):
        c = im.crop((x[1].start, x[0].start, x[1].stop, x[0].stop)); m = nd.binary_fill_holes(np.asarray(c).min(2) < 238); al = Image.fromarray((nd.gaussian_filter(nd.binary_erosion(m, iterations=2, border_value=0).astype(float), 1) * 255).astype('u1')); c.putalpha(al); c = c.resize((400, 648), Image.LANCZOS); k = f'{st:g}'.replace('.', '_'); put('k' + k, c, 90)
        f = Image.new('RGBA', (400, 400)); f.paste(c.crop((0, 0, 400, 358)), (0, 0)); f.paste(c.crop((0, 606, 400, 648)), (0, 358)); put('q' + k, f.resize((200, 200), Image.LANCZOS), 90)
im = Image.open(D + 'sheets.png'); a = np.asarray(im)[..., 3] > 100; L, _ = nd.label(a) # version A's handmade sheets
for n, x in enumerate(x for x in nd.find_objects(L) if x[0].stop - x[0].start > 200): put(f'sh{n}', im.crop((x[1].start - 3, x[0].start - 3, x[1].stop + 3, x[0].stop + 3)), 88)
# the woodcuts as three colour masks, as E-0667 mock/assets.py; the long low ones cut to their strip
for n in 'gold prestige mood mood2 ups skill held quest deals control captives short strip'.split():
    a = np.asarray(Image.open(f'{D}w-{n}.png').convert('L')).astype(float); s = np.clip((232 - a) / 190, 0, 1)
    if n in 'skill held deals control captives strip'.split(): r = np.where((s > .4).mean(1) > .004)[0]; s = s[max(0, r[0] - 12):r[-1] + 12]
    L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); R = np.random.RandomState(7); own = np.r_[0, R.randint(0, 3, m)]; N = np.stack([nd.gaussian_filter(R.randn(*[-(-v // 8) for v in s.shape]), 7) for _ in range(3)]); N = np.kron((N / N.std((1, 2), keepdims=True)).argmax(0), np.ones((8, 8), int))[:s.shape[0], :s.shape[1]]; q = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[q[0], q[1]]; w = np.where(np.r_[0, size][L] > 2500, N, own[L]); z = (1400, round(1400 * s.shape[0] / s.shape[1])); ART['z-' + n] = round(z[0] / z[1], 3)
    for c in range(3): i = Image.new('RGBA', z, 'black'); i.putalpha(Image.fromarray((s * (w == c) * 255).astype('u1')).resize(z, Image.LANCZOS)); put(f'd-{n}-{c + 1}', i, 60)
put('fort', Image.open(X + '/../docs/img/concept-art/hold/tiers/fort-T3.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS), 80)
open(O + 'week-art.js', 'w').write('window.ART = ' + json.dumps(ART, indent=0) + ';\n'); a = open(W + '/app.js').read(); t = a[a.index('function talk(r) {'):]; t = t[:t.index('\n}\n') + 3]
open(O + 'week-talk.js', 'w').write("// who says what about the week: E-0636 app.js\nlet G, seed = 7, talkOf = null; const said = {}, U = id => G.unit(id);\n" + t)
for n in ('sim', 'lines'): open(f'{O}week-{n}.js', 'w').write(open(f'{W}/{n}.js').read())
print(len(who), 'people', os.path.getsize(O + 'week-art.js') // 1000, 'KB')
