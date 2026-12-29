"""The page "One pass over all art": python3 build.py -> index.html, i/*.webp. Words here; points from E-0737 raw/data (read only)."""
import json, glob, html, os, re, base64
from PIL import Image
R = glob.glob('/mnt/work/airaider/airaider-data/experiments/E-0737-*/raw')[0]; U = 'westerner-man--thrall-smithing-2'
d = json.load(open(glob.glob('/mnt/work/airaider/airaider-data/experiments/E-0738-*/raw/data')[0] + f'/{U}.json')); im = Image.open(f'{R}/cut/{U}.png').convert('RGBA'); F = d['frames']; cut = json.load(open(f'{R}/cut/{U}.json'))
NAMES = [('crown', 'Top of the head'), ('head', 'Head'), ('mouth', 'Mouth'), ('neck', 'Neck'), ('chest', 'Chest'), ('shoulderL', 'Left shoulder'), ('shoulderR', 'Right shoulder'), ('handL', 'Left hand'), ('handR', 'Right hand'), ('waist', 'Waist'), ('footR', 'Right foot'), ('footL', 'Left foot'), ('ground', 'Ground')]
def pic(n):
    f = F[n]; w, h = f['size']; bx = cut['frames'][n] if 'frames' in cut else cut[n]; bx = bx.get('box', bx) if isinstance(bx, dict) else bx
    return f, w, h, bx
def show(n, cap, mode):
    f, w, h, _ = pic(n); src = glob.glob(f'{R}/cut/{U}.png'); x, y = f['at'][:2]; c = im.crop((round(x), round(y), round(x) + w, round(y) + h)); c.save(f'i/{n}.webp', quality=92)
    r = h / 46; s = ''; top = 0
    if mode == 'body':
        for i, (k, _) in enumerate(NAMES, 1):
            if k in f['points']: px, py = f['points'][k]; s += f'<circle cx="{px}" cy="{py}" r="{r}" class="b"/><text x="{px}" y="{py + r * .42}" font-size="{r * 1.25}">{i}</text>'
    else:
        for it in f['items']:
            s += ''.join(f'<circle cx="{a}" cy="{b}" r="{q}" class="g"/>' for a, b, q in it.get('glow', []))
            for k, l in (('grip', 'A'), ('base', 'B'), ('head', 'C'), ('tip', 'C'), ('strike', 'C')):
                if it.get(k): px, py = it[k]; s += f'<circle cx="{px}" cy="{py}" r="{r}" class="t"/><text x="{px}" y="{py + r * .42}" font-size="{r * 1.25}">{l}</text>'
        if f.get('contact'): q = f['contact']['at']; s += f'<circle cx="{q[0]}" cy="{q[1]}" r="{r*1.5}" class="w"/>'
        a = d['arcs'].get(next((k for k in d['arcs'] if k.startswith(n + ':')), ''), None)
        if a and a.get('via') and a.get('trail'): c = [2 * a['via'][q] - (a['from'][q] + a['to'][q]) / 2 for q in (0, 1)]; top = min(0, a['via'][1] - 12, a['from'][1] - 12); s = f'<path d="M{a["from"][0]} {a["from"][1]} Q{c[0]} {c[1]} {a["to"][0]} {a["to"][1]}" class="sw" stroke-width="{r*.7}"/>' + s
    return f'<figure><svg viewBox="{-r*2} {top - r*2} {w + r*8} {h - top + r*4}" role="img" aria-label="{cap}"><image href="i/{n}.webp" width="{w}" height="{h}"/>{s}</svg><figcaption>{cap}</figcaption></figure>'
print(U, d['flags'], {n: (F[n]['size'], F[n]['at']) for n in ('idle', 'work', 'work-b')}, str(cut)[:200])
figs = ''.join((show('idle', 'Standing: the body', 'body'), show('talk', 'Talking: the body', 'body'), show('work-b', 'Work, second picture: the tool', 'tool'), show('attack', 'Attack: the weapon', 'tool')))
T = json.load(open('words.json')); e = lambda t: html.escape(t, quote=False)
def tab(rows, heads): return '<div class="tw"><table><thead><tr>' + ''.join(f'<th>{h}</th>' for h in heads) + '</tr></thead><tbody>' + ''.join(f'<tr{" class=n" if r[-1] == "+" else ""}>' + ''.join(f'<td>{"<b>" + e(c) + "</b>" if i == 0 else e(c)}</td>' for i, c in enumerate(r[:len(heads)])) + '</tr>' for r in rows) + '</tbody></table></div>'
P = open('page.html').read().replace('{{SPLIT}}', open('split.html').read().replace('{{RESULT}}', open('split-result.html').read())).replace('{{IDEAS}}', open('demo.html').read().replace('{{DEMO}}', open('demo.json').read())).replace('{{WEAPONS_TAB}}', open('weapons.html').read().replace('{{WEAPONS}}', open('weapons.json').read()).replace('{{IMG}}', json.dumps({os.path.basename(f)[2:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob('i/w-*.webp'))})).replace('{{TYPES}}', open('types.json').read()))
def stage16():      # the weapon stage once more, for the 16 people: the same code under other names
    s = open('weapons.html').read(); s = '<h3>Attack</h3><div class="bar" id="tys"></div><div id="wst">' + s.split('<div id="wst">')[1].split('<h2>The 28')[0] + '<script>' + s.split('<script>')[1]; ppl = json.load(open('people16.json')); TN = [t['n'] for t in json.load(open('types.json'))]
    def r(a, b, n=1):
        nonlocal s; assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
    i = s.index('const WAYS = ['); j = s.index('let way =', i); s = s[:i] + 'const WAYS = ' + json.dumps([[p['k'], p['name'], TN.index(p['type']), 'Attack: ' + p['how'] + '.', p['style']] for p in ppl], ensure_ascii=False) + ';\n' + s[j:]
    U = {p['k']: {**{n: p['f'][n] for n in ('idle', 'windup', 'attack')}, 'shift': p['shift'], 'how': p['how'], 'leaves': p['leaves']} for p in ppl}; r('{{WEAPONS}}', json.dumps(U, separators=(',', ':'))); r('{{IMG}}', json.dumps({k: 'data:image/webp;base64,' + base64.b64encode(open(f'i/w-{k}.webp', 'rb').read()).decode() for k in ('room', 'foe-idle', 'foe-hurt')})); r('{{TYPES}}', open('types.json').read())
    r('src: IMG[s]', "src: IMG[s] || IMGP[s]"); r('function plan(k) { const u = U[k],', 'function plan(k0) { const k = way[4], u = U[k0],'); r('const k = way[0], { u', 'const k = way[4], { u'); r('window.weaponAt', 'window.weaponAt2'); r('window.weaponKeys', 'window.stage16 = q => { set(WAYS.find(w => w[0] === q)); window.stage16now = q }; window.weaponKeys2'); r("$('ways').append(b)", '0'); r(' hits.forEach(([at, H2, s, i]) => { const m = ms - at;'.strip(), "ms >= hits[0]?.[0] - 170 && once('sw', () => SFX.blow(way[0], T.n)); hits.forEach(([at, H2, s, i]) => { const m = ms - at;"); r("once('h' + i, () => { burstBits(", "once('h' + i, () => { SFX.land(way[0], T.n); burstBits(")
    for x in ('ways', 'wst', 'wc', 'tys', 'wslow', 'wpts', 'wsay'): s = re.sub(r'(id="|#|\')' + x + r"(?=[\"' ])", r'\g<1>' + x + '2', s)
    return s
P = P.replace('{{PEOPLE16}}', open('people16.html').read().replace('{{STAGE}}', stage16()).replace('{{PICS}}', json.dumps({os.path.basename(f)[2:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob('i/p-*.webp'))})).replace('{{SOUNDS}}', open('sounds16.json').read()).replace('{{PEOPLE}}', open('people16.json').read().replace('</', '<\\/')))
for k, v in dict(FIGS=figs, KEY=''.join(f'<li><i>{i}</i>{n}</li>' for i, (_, n) in enumerate(NAMES, 1)), SPRITES=tab(T['sprites'], ['What is read', 'What the game does with it', 'Read by']), POSES=e(T['poses']), WHO=tab(T['who'], ['Sprites', 'How many', 'State']), ART=tab(T['art'], ['Art', 'How many', 'What is read', 'State']), KINDS=tab(T['kinds'], ['Family', 'Kinds']), CODE=tab(T['code'], ['Effect', 'What it needs'])).items(): assert '{{' + k + '}}' in P, k; P = P.replace('{{' + k + '}}', v)
open('index.html', 'w').write(P)
