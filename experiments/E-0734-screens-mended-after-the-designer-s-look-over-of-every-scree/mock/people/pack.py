"""One screen for mercs, thralls and captives -> mock/play/ (people.html, people.css, people.js, people-data.js, people-art.js). python3 mock/people/pack.py [code]
The Roster's (E-0715) forty-eight people and the captive list's (E-0723) sixteen, with those pages' pictures."""
import base64, glob, io, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/play/'; os.makedirs(O, exist_ok=True); open(O + '.gitignore', 'w').write('*\n')
R, C = X('0715') + 'raw/page/', X('0723') + 'raw/play/'
css = open(X('0715') + 'mock/play/style.css').read() + open(X('0723') + 'mock/play/captives.css').read()
open(O + 'people.css', 'w').write(css.replace('url(i/bar.webp)', 'var(--bar)').replace('url(i/ground.webp)', 'var(--ground)') + open('mock/people/people.css').read())
for f in ('people.html', 'people.js'): shutil.copy('mock/people/' + f, O + f)
if 'code' in sys.argv: sys.exit()
J = lambda f: (lambda s: json.loads(s[s.index('{'):s.rindex('}') + 1]))(open(f).read()); D, E = J(R + 'data.js'), J(C + 'data.js'); A, Z = J(C + 'art.js'), {}
u64 = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
A = {('fc' + k[1:] if re.fullmatch(r'f\d+', k) else k): v for k, v in A.items()}
for f in glob.glob(R + 'i/*.webp'):
    k = os.path.basename(f)[:-5]
    if k[:2] == 'pt' or re.fullmatch(r's\d+', k): continue
    if k not in A: A[k] = u64(open(f, 'rb').read())
def sm(im): im = im.convert('RGB').resize((600, 800), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'webp', quality=76, method=5); return u64(b.getvalue())
for u in D['U']: Z[f"f{u['i']}"] = sm(Image.open(f"{R}i/s{u['i']}.webp")); u['k'] = 'thrall' if u.pop('t') else 'merc'; u['f'] = f"f{u['i']}"
z = J(C + 'splash.js')
for u in E['U']: Z[f"fc{u['i']}"] = sm(Image.open(io.BytesIO(base64.b64decode(z[str(u['i'])].split(',')[1])))); u['k'] = 'captive'; u['f'] = f"fc{u['i']}"; u['i'] += 100; u['at'] = [[v, 0] for v in u['at']]; u['sk'] = [[a, s, 1, 0, 0] for a, s in u['sk']]; u['lv'] = 1
W = json.load(open(X('0670') + 'where.json'))
for n, k in {'jobs': 'Menus and layers / Jobs'}.items(): im = Image.open(f'{X("0670")}raw/cut/{W[k]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((96, 96), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'webp', quality=84); A[n] = u64(b.getvalue())
D['TR'] = {**E['TR'], **D['TR']}; D['U'] += E['U']
open(O + 'people-data.js', 'w').write('window.D=' + json.dumps(D, ensure_ascii=False)); open(O + 'people-art.js', 'w').write('window.A=' + json.dumps(A, indent=0) + ';window.Z=' + json.dumps(Z, indent=0)); shutil.copy(R + 'mw.woff2', O)
miss = [k for u in D['U'] for t in u['tr'] for k in [D['TR'].get(t[1])] if k not in A]; print(len(D['U']), 'people', len(A), 'pictures', 'missing', miss, os.path.getsize(O + 'people-art.js') // 1024, 'KB; most skills', max(len(u['sk']) for u in D['U']), 'away', [u['n'] for u in D['U'] if u.get('away')])
