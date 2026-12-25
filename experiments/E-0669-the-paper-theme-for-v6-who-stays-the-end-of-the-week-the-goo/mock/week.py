"""The end of the week on paper, drawn anew in the look of E-0667's Terror page: E-0636's made-up company, facts and comments (its sim.js, lines.js, talk() out of app.js), v6 paintings and faces, v5's pictures of goods and buildings at full size -> mock/play/week-{art,sim,lines,talk}.js; the screen itself is mock/play/week.html. Usage: week.py"""
import base64, glob, io, json, os, re, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(os.path.dirname(H)); W = glob.glob(X + '/E-0636*/mock')[0]; O = H + '/play/'; S = '/mnt/work/airaider/airaider-splash-v6/'; FX = '/mnt/work/airaider-splash/pages/fx/'; F = H + '/../raw/faces/'; V = X + '/../v5/public/img/'; Q = X + '/../docs/img/concept-art/quest/'; E7 = glob.glob(X + '/E-0667*')[0]; PA = glob.glob(X + '/E-0662*/raw/play-art')[0] + '/'; os.makedirs(F, exist_ok=True); ART = {}
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=85, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
sq = lambda p, w, m='RGB': Image.open(p).convert(m).resize((w, w), Image.LANCZOS)
A = open(glob.glob(X + '/E-0663*/mock/art.py')[0]).read(); ns = {}; exec("import numpy as np\nfrom PIL import Image, ImageFilter\nS = %r\nO = %r\n" % (S, F) + A[A.index('def edge('):A.index('for p in P:\n')], ns)
cast = json.loads(subprocess.run(['node', '-e', f"global.window=undefined;const S=require('{W}/sim.js');process.stdout.write(JSON.stringify(S.CAST))"], capture_output=True, text=True, check=True).stdout); PT = json.load(open(FX + 'points.json')); used = set(); who = {}
al = {'elemental-magic': ('elemental', 'frost', 'fire')}; th = {'elemental-magic': 'magic', 'polearm': 'melee', 'weapon-and-shield': 'melee'}
for u in cast:
    i = u['id']
    if i in who: continue
    k = u['skill']; want = ['thrall-' + th.get(k, k)] if u['thrall'] else list(al.get(k, (k,))); L = [p for p in PT if p.startswith(u['race'] + '--') and p not in used and os.path.exists(f"{S}pics/{u['race']}/{p.split('--')[1]}.png")]; pid = next((p for w in want for p in L if p.split('--')[1].rsplit('-', 1)[0] == w), None) or next(p for p in L if ('thrall' in p) == u['thrall'])
    used.add(pid); who[i] = pid; sk = pid.split('--')[1]; x = ns['edge'](u['race'], sk)
    if not os.path.exists(f'{F}{pid}-f2.webp'): ns['faces'](u['race'], sk, x, pid)
    for n, s in ((1, ''), (2, '-happy')): put(f'f-{i}{s}', sq(f'{F}{pid}-f{n}.webp', 190, 'RGBA').convert('RGBA'))
    a = round(x * .09); put('c-' + i, Image.open(f"{S}pics/{u['race']}/{sk}.png").convert('RGB').crop((a, 0, x - a, 1030)).resize((460, round(460 * 1030 / (x - 2 * a))), Image.LANCZOS), 84)
    b = json.load(open(f'{FX}cut/{pid}.json'))['frames']['celebrate']['box']; put('m-' + i, Image.open(f'{FX}cut/{pid}.png').convert('RGBA').crop(b))
for g in 'grain bread beer hides boots iron-ore iron-tools soap wood gruel rags lye'.split(): put('g-' + g, sq(f'{V}goods/{g}.png', 170, 'RGBA'))
for b in 'farm kitchen brewery hunterslodge tailor mine smithy alchemylab workyard atelier dormitory market infirmary workshop brokershall warehouse torturechamber pilloryhall watchtower bathhouse tavern disciplineyard captiveyard thrallmess'.split(): put('b-' + b, sq(f'{V}buildings/{b}-t3.jpg', 180))
for s in 'magic melee nature cooking alchemy survival tailoring mining smithing crafting artistry intimidation athletics leadership lore doctor roguery negotiation animal-handling spirit'.split(): put('s-' + s, sq(f'{V}skills/{s}.png', 100, 'RGBA'))
for k, f in {'crypt': 'crypt/crypt-4-fight-melee', 'woods': 'robbers-woods/robbers-woods-4-fight-melee', 'snow': 'snow-wastes/snow-wastes-6-fight-melee'}.items(): im = Image.open(f'{Q}{f}.jpg').convert('RGB'); w, h = im.size; put('q-' + k, im.crop((0, round(h * .2), w, round(h * .92))).resize((1130, round(1130 * h * .72 / w)), Image.LANCZOS), 86)
for k, f in dict(box='box-2', men='it-men').items(): put(k, Image.open(f'{PA}{f}.webp').convert('RGBA'))
z = open(E7 + '/mock/play/art.js').read(); J = json.loads(z[z.index('{'):z.rindex('}') + 1]); ART['band'] = J['band']; ART.update({f'd-tavern-{c}': J[f'd-tavern-{c}'] for c in (1, 2, 3)})
for n in ('week', 'goods'): # the drawings as three colour masks, as E-0667 mock/assets.py
    a = np.asarray(Image.open(f'{H}/../raw/pics/dr-{n}.png').convert('L')).astype(float); s = np.clip((232 - a) / 190, 0, 1); L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); R = np.random.RandomState(7); own = np.r_[0, R.randint(0, 3, m)]; N = np.stack([nd.gaussian_filter(R.randn(*[-(-v // 8) for v in s.shape]), 7) for _ in range(3)]); N = np.kron((N / N.std((1, 2), keepdims=True)).argmax(0), np.ones((8, 8), int))[:s.shape[0], :s.shape[1]]; q = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[q[0], q[1]]; w = np.where(np.r_[0, size][L] > 2500, N, own[L])
    for c in range(3): sz = (1920, 1080) if n == 'week' else (1080, 1080); i = Image.new('RGBA', sz, 'black'); i.putalpha(Image.fromarray((s * (w == c) * 255).astype('u1')).resize(sz, Image.LANCZOS)); put(f'd-{n}-{c + 1}', i, 60)
put('fort', Image.open(X + '/../docs/img/concept-art/hold/tiers/fort-T3.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS), 80)
open(O + 'week-art.js', 'w').write('window.ART = ' + json.dumps(ART, indent=0) + ';\n'); a = open(W + '/app.js').read(); t = a[a.index('function talk(r) {'):]; t = t[:t.index('\n}\n') + 3]
open(O + 'week-talk.js', 'w').write("// who says what about the week: E-0636 app.js\nlet G, seed = 7, talkOf = null; const said = {}, U = id => G.unit(id);\n" + t)
for n in ('sim', 'lines'): open(f'{O}week-{n}.js', 'w').write(open(f'{W}/{n}.js').read())
print(len(who), 'people', os.path.getsize(O + 'week-art.js') // 1000, 'KB')
