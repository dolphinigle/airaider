"""E-0676: the first set on the page. set1page.py webp  -> raw/round3/s/<id>.webp (only what is new); packs -> raw/round3/set1-<nn>.json, one an enemy: a JSON list, a place a line {q, n, c, p: [[kind, name, words, src] x 4]}; html() is the section, set1page.js its script (build6.py)"""
from pic import PIC
import base64, html, json, os, runpy, sys, set1, stage, yaml
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/round3/s'; EN = [(l['name'], l['enemy']) for l in json.load(open(H + '/locations.json'))]
CO = {l['name']: l['concept'] for l in json.load(open(H + '/locations.json'))}
def webp(i):
    f, o = PIC(f'{H}/raw/pics/{i}.png'), f'{O}/{i}.webp'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f): return 0
    im = Image.open(f).convert('RGBA'); im.thumbnail((1000, 1000)); b = stage.sky(*im.size).convert('RGBA') if '-r' in i else Image.new('RGBA', im.size, (214, 220, 218, 255)); b.alpha_composite(im); b.convert('RGB').save(o, quality=74); return 1
def packs():
    E = {}; 
    for q, o in set1.PK.items(): E.setdefault(dict(EN)[o['location']], []).append(q)
    for k, (e, Q) in enumerate(E.items(), 1):
        R = []
        for q in Q:
            L = set1.LOC[q]; d = yaml.safe_load(open(f'{H}/final/{L}.yaml')); A = runpy.run_path(f'{H}/art/{L}.py'); P = []
            for j, (i, n) in enumerate(set1.first(q).items()):
                w = (v if isinstance(v := A['R'][n], str) else v[0]) if j < 2 else ' '.join(f'{x}: {A["C"][x][0]}' for x in n.split(' + '))
                P.append([['Room', 'Boss room', 'Loot and prize', 'What bars the way'][j], n.replace(' + ', ' and '), w, 'data:image/webp;base64,' + base64.b64encode(open(f'{O}/{i}.webp', 'rb').read()).decode()])
            R.append(dict(q=q, n=d['location'], c=CO[d['location']], p=P))
        open(f'{H}/raw/round3/set1-{k:02}.json', 'w').write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + '\n]\n')
    json.dump(list(E), open(H + '/raw/round3/set1-enemies.json', 'w')); print(len(E), 'packs')
def section(): return '<section id="set1"><div class="w"><h2>The first pictures: four for every place</h2><p>All 360 places: a room, the boss room, two curios on one sheet and what bars the way. On a curio sheet the left is before and the right is after. The blue sky is only a stand-in: the game paints its own. Press a picture to enlarge it.</p><div class="pk s1"><label for="s-e">Enemy<select id="s-e">' + ''.join(f'<option value="{k:02}">{html.escape(e)}</option>' for k, e in enumerate(json.load(open(H + '/raw/round3/set1-enemies.json')), 1)) + '</select></label></div><div class="nx"><button type="button" id="s-p">Previous enemy</button><button type="button" id="s-n">Next enemy</button></div><div id="s-b" aria-live="polite"></div><div class="nx"><button type="button" id="s-m">Next enemy</button></div></div></section>'
CSS = '.nx{display:flex;gap:12px;margin:0 0 22px}.nx button{font:inherit;font-weight:700;min-height:44px;padding:8px 18px;border:1px solid var(--mute);border-radius:6px;background:none;color:inherit;cursor:pointer}.nx button:focus-visible{outline:3px solid var(--hot);outline-offset:2px}#s-b h3{font-size:28px;margin:34px 0 4px}#s-b .pair{align-items:start}'
if __name__ == '__main__':
    if sys.argv[1] == 'webp':
        os.makedirs(O, exist_ok=True)
        with ProcessPoolExecutor(3) as ex: print(sum(ex.map(webp, [i for i in set1.J() if set1.has(i)], chunksize=8)), 'made')
    elif sys.argv[1] == 'sample':   # sample SEED [ids to show as drawn again ..]: 24 of the whole table by chance -> sample2.json, the named ones -> sample3.json
        import random; N = {i: (q, n) for q in set1.PK for i, n in {**set1.first(q), **set1.rest(q)}.items()}; r = random.Random(int(sys.argv[2])); I = sorted(N); os.makedirs(O, exist_ok=True)
        def row(i):
            q, n = N[i]; L = set1.LOC[q]; A = runpy.run_path(f'{H}/art/{L}.py'); w = (v if isinstance(v := A['R'][n], str) else v[0]) if '-r' in i else ' '.join(f'{x}: {A["C"][x][0]}' for x in n.split(' + ')); webp(i)
            return [yaml.safe_load(open(f'{H}/final/{L}.yaml'))['location'], n.replace(' + ', ' and '), w, 'data:image/webp;base64,' + base64.b64encode(open(f'{O}/{i}.webp', 'rb').read()).decode()]
        P = r.sample([i for i in I if '-r' in i], 12) + r.sample([i for i in I if '-c' in i], 8) + r.sample([i for i in I if '-w' in i], 4); print(*P)
        json.dump([row(i) for i in P], open(H + '/raw/round3/sample2.json', 'w'), ensure_ascii=False); json.dump([row(i) for i in sorted(sys.argv[3:], key=lambda i: ('-r' not in i, '-w' in i))], open(H + '/raw/round3/sample3.json', 'w'), ensure_ascii=False)
    else: packs()
