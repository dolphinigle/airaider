"""Puts a drawn set on the "Sprite poses" page as its first tab: whole sheets, splash, concepts.  SET=pose7 python3 -B page/set.py; prints the files to publish into <SET>/files.json"""
import base64, html, io, json, os, sys
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, H); import table as T
W = '/mnt/work/airaider-splash/pages/' + os.environ['SET']; PUB = T.W + '/pub'; TAG = os.environ.get('TAG', 'm'); ID = 'set' if TAG == 'm' else 'set' + TAG; e = html.escape; q = lambda s: s.replace('/', '--')
L2 = os.environ['SET'] not in ('pose6', 'pose7'); TS = [('Talk', 'talk', 264), ('Surprised', 'surprised', 225)]; N = [[('Idle', 'idle', 216), ('Sad', 'sad', 216), ('Leisure', 'leisure', 230), ('Rest', 'rest', 330), TS[L2]], [('Angry', 'angry', 215), TS[not L2], ('Celebrate', 'celebrate', 220), ('Work', 'work', 596)], [('Walk', 'walk', 500), ('Blow', 'blow', 762)]]
PEOPLE = {'catkin': 'Catkin', 'dragonkin': 'Dragonkin', 'easterner': 'Eastern', 'elf': 'Elf', 'northerner': 'Northern', 'orc': 'Orc', 'southerner': 'Southern', 'westerner': 'Western', 'wolfkin': 'Wolfkin'}
def pics(s):
    if not os.path.exists(f'{W}/out/{q(s)}.png'): return None
    a = f'{TAG}/{T.J(W + "/units.json").index(s):02}.webp'; im = Image.open(f'{W}/out/{q(s)}.png').convert('RGB'); im.save(f'{PUB}/{a}', quality=84, method=5)
    m = Image.open(f'{W}/raw/inputs/{q(s)}.png').convert('RGB'); m.thumbnail((300, 340)); b = io.BytesIO(); m.save(b, 'WEBP', quality=68, method=6); fl = []
    if os.environ.get('FLIP'):
        import flip
        for n, i, j in (('w', 8, 9), ('b', 12, 13)): o = a.replace('.webp', n + '.webp'); fl.append((o, flip.pair(W, q(s), i, j, f'{PUB}/{o}')))
    return a, im.size, 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), m.size, fl
def sec(s, p):
    r = T.get(s)[0]; c = K[s]; w = T.job(r); w = w if 'at the' in w else w.split(':')[0].capitalize(); t, g = s.split('/')[0].rsplit('-', 1)
    rows = ''.join(f'<div class="cr" style="grid-template-columns:{" ".join(f"{z}fr" for _, _, z in R)}">' + ''.join(f'<div><b>{n}</b> {e(c[k])}</div>' for n, k, _ in R) + '</div>' for R in N)
    fl = '<div class="fl">' + ''.join(f'<figure><img src="{o}" width="{z[0]}" height="{z[1]}" alt="{t2}, both pictures in turn"><figcaption>{t2}, both pictures in turn</figcaption></figure>' for (o, z), t2 in zip(p[4], ('Work', 'Blow'))) + '</div>' if p[4] else ''
    return f'<section><div class="hd"><img src="{p[2]}" width="{p[3][0]}" height="{p[3][1]}" alt="Splash of {e(r["name"])}" loading="lazy"><div><h2>{e(r["name"])}<small>{PEOPLE[t]} {g}, {"mercenary" if r["kind"] == "merc" else "thrall"}. Work: {e(w)}</small></h2><p class="n">{e(r["twist"])}</p></div></div><img class="sheet" src="{p[0]}" width="{p[1][0]}" height="{p[1][1]}" alt="Fourteen sprites of {e(r["name"])}" loading="lazy">{rows}{fl}</section>'
if __name__ == '__main__':
    os.makedirs(PUB + '/' + TAG, exist_ok=True); U = T.J(W + '/units.json'); K = {f"{t}/{x['id']}": x['concept'] for t in {s.split('/')[0] for s in U} for x in T.J(f'{H}/table/{t}.json')}
    with PP(3) as ex: G = dict(zip(U, ex.map(pics, U)))
    miss = [s for s in U if not G[s]]; U = [s for s in U if G[s]]; ts = list(dict.fromkeys(s.split('/')[0] for s in U)); nm = lambda t: f'{PEOPLE[t.rsplit("-", 1)[0]]} {"men" if t.endswith("-man") else "women"}'
    h = '<style>.fl{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-end;margin:14px 0 40px}.fl figure{margin:0}.fl img{height:240px;width:auto;max-width:100%}.fl figcaption{font-size:.85em;opacity:.8}.hd{display:flex;gap:16px;align-items:flex-end;margin:0 0 10px}.hd img{width:150px;height:auto;border-radius:6px;flex:none}.cr{display:grid;gap:10px;margin:8px 0;font-size:.9em}.jump{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 20px}@media(max-width:700px){.cr{grid-template-columns:1fr 1fr!important}.hd img{width:96px}}</style>'
    intro = os.environ.get('INTRO') or f'{len(U)} random characters from the finished table: two mercenaries and two thralls of each race and gender.'; jump = len(U) > 20
    h += f'<p class="n">{intro} Under each sheet are the concepts it was drawn from, in the order of the pictures.' + (f' {len(miss)} more were refused by the image filter: {e(", ".join(T.get(s)[0]["name"] for s in miss))}.' if miss else '') + '</p>' + ('<p class="jump">' + ''.join(f'<a href="#z-{t}">{nm(t)}</a>' for t in ts) + '</p>' if jump else '')
    h += ''.join(f'<h2 id="z-{t}" style="margin-top:44px">{nm(t)}</h2>' + ''.join(sec(s, G[s]) for s in U if s.startswith(t + '/')) for t in ts) if jump else ''.join(sec(s, G[s]) for s in U)
    f = PUB + '/index.html'; d = open(f).read(); assert f'data-t="{ID}"' not in d, 'run page17.py first'
    d = d.replace('<main>', f'<main><div id="{ID}">{h}</div>', 1).replace('<div id="tab">', '<div id="tab" hidden>', 1).replace('<div id="set">', '<div id="set" hidden>' if ID != 'set' else '<div id="set">', 1).replace('data-t="tab" aria-pressed="true"', 'data-t="tab" aria-pressed="false"', 1).replace('data-t="set" aria-pressed="true"', 'data-t="set" aria-pressed="false"', 1).replace('<nav>', f'<nav><button data-t="{ID}" aria-pressed="true">{os.environ.get("NAME") or str(len(U)) + " samples"}</button>', 1)
    open(f, 'w').write(d); F = [{'as': 'index.html', 'path': f}] + [{'as': x, 'path': f'{PUB}/{x}'} for s in U for x in (G[s][0], *(o for o, _ in G[s][4]))]; json.dump(F, open(W + '/files.json', 'w')); print(len(U), 'shown', miss, len(d) // 1024, 'KB page', sum(os.path.getsize(x['path']) for x in F) // 1024, 'KB in all')
